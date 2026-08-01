# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # Start development server (Turbopack, outputs to .next/dev/)
npm run build    # Production build (Turbopack by default)
npm run start    # Start production server
npm run lint     # Run ESLint (note: next lint is removed in v16 — this runs eslint directly)
```

There is no test runner configured yet.

## Architecture

This is a **Next.js 16.2.0** App Router project with React 19.2, TypeScript (strict), and Tailwind CSS v4.

- `app/` — App Router root. All routing is file-based here. No `pages/` directory.
- `app/layout.tsx` — Root layout (Geist fonts, global metadata).
- `app/globals.css` — Tailwind v4 import + CSS custom properties for light/dark theming.
- Path alias `@/*` maps to the repo root.

## プロジェクト概要

YouTube の公開済み動画を使った **Udemy ライクなオンライン講座プラットフォーム**（MVP）。

### 技術スタック

| 項目 | 採用技術 |
|---|---|
| フロントエンド / BFF | Next.js（App Router） |
| データベース | Supabase（PostgreSQL） |
| 認証 | Supabase Auth（Email / Password） |
| 動画ホスティング | YouTube embed |
| 進捗管理 | localStorage |
| デプロイ | Vercel |

### ページ構成

```
/                              → コース一覧（トップページ）
/courses/[courseId]            → コース詳細（セクション・動画リスト）
/courses/[courseId]/[videoId]  → 動画視聴ページ
/login                         → ログインページ
/signup                        → 会員登録ページ
/admin                         → 管理画面（コース CRUD / セクション CRUD / 動画 CRUD）
/admin/courses/new
/admin/courses/[id]/edit
/admin/courses/[id]/sections
```

### アクセス制御ルール

| コンテンツ | 未ログイン | ログイン済み |
|---|---|---|
| コース一覧・詳細 | 閲覧可 | 閲覧可 |
| 各コース **1本目の動画**（position=0） | 視聴可 | 視聴可 |
| 各コース **2本目以降の動画** | `/login?redirect=<URL>` へリダイレクト | 視聴可 |
| `/admin` | アクセス不可 | アクセス可（MVP では全ログインユーザー） |

### データベース構造（Supabase）

コンテンツの階層：`courses → sections → videos`

- **`auth.users`**：Supabase Auth が自動管理（自前の `users` テーブルは不要）
- **`courses`**：`id, title, description, thumbnail_url, position, created_at`
- **`sections`**：`id, course_id, title, position, created_at`
- **`videos`**：`id, section_id, title, description, youtube_id, duration_sec, position, created_at`

### 進捗管理（localStorage）

```
key: "progress"
value: { [videoId: string]: boolean }
```

将来の課金機能追加時に `user_progress` テーブルへ移行予定。

### MVP スコープ外（将来対応）

- 課金・決済（Stripe）、進捗の DB 保存、コメント・Q&A

---

## Next.js 16 Breaking Changes (vs. your training data)

**Read `node_modules/next/dist/docs/` before writing code.** Key differences:

### APIs that are now async-only
`cookies()`, `headers()`, `draftMode()`, and `params`/`searchParams` in pages/layouts/routes must all be `await`ed. Synchronous access is removed.

```tsx
// Correct in v16
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
}
```

Run `npx next typegen` to generate `PageProps`, `LayoutProps`, and `RouteContext` helper types.

### `middleware` → `proxy`
The `middleware.ts` file and `middleware` export are deprecated. Use `proxy.ts` with a `proxy` export instead. The `edge` runtime is NOT supported in `proxy` (use Node.js). `skipMiddlewareUrlNormalize` → `skipProxyUrlNormalize`.

### Caching APIs (stabilized)
- `unstable_cacheLife` → `cacheLife`
- `unstable_cacheTag` → `cacheTag`
- New: `updateTag` (Server Actions only, read-your-writes semantics)
- New: `refresh()` from `next/cache` (refreshes client router from a Server Action)

### Configuration changes
- `experimental.dynamicIO` → top-level `cacheComponents: true`
- `experimental.turbopack` → top-level `turbopack: {}`
- `experimental_ppr` route segment config removed; use `cacheComponents` instead
- `serverRuntimeConfig` / `publicRuntimeConfig` removed; use `process.env` directly
- `next lint` CLI command removed; use `eslint` directly
- `next build` no longer runs linting

### `next/image` changes
- Local images with query strings require `images.localPatterns.search` config
- `images.minimumCacheTTL` default changed from 60s → 4h
- `images.qualities` default changed to `[75]` only
- `images.domains` deprecated → use `images.remotePatterns`
- `next/legacy/image` removed → use `next/image`

### Parallel routes
All parallel route slots (`@slot/`) require an explicit `default.js` file — builds fail without them.

### Other
- Turbopack is default for both `next dev` and `next build`
- `next dev` outputs to `.next/dev/` (not `.next/`)
- Scroll behavior: Next.js no longer overrides `scroll-behavior: smooth` during navigation by default. Add `data-scroll-behavior="smooth"` to `<html>` to restore previous behavior.
- AMP support fully removed
- `unstable_rootParams` removed

---

## Next.js ベストプラクティス

### Server Components / Client Components の使い分け

- **デフォルトは Server Component**。`use client` は必要な箇所だけに絞る。
- `use client` が必要なケース：`useState` / `useEffect` などの React フック、ブラウザ API（`localStorage` など）、イベントハンドラ。
- Client Component はツリーの**末端（葉）**に寄せ、上位は Server Component のまま保つ。
- Server Component から Client Component へ渡せるのは**シリアライズ可能な値のみ**（関数・クラスインスタンス不可）。

```tsx
// ✅ Server Component でデータ取得 → Client Component に渡す
// app/courses/[courseId]/page.tsx (Server Component)
export default async function CoursePage({ params }) {
  const { courseId } = await params
  const course = await getCourse(courseId) // DBアクセスはここで
  return <CourseDetail course={course} />   // Client Component へ渡す
}
```

### データフェッチ

- データフェッチは**Server Component 内で直接**行う（`useEffect` でのフェッチは避ける）。
- Supabase クライアントはサーバー側（Server Component / Route Handler / Server Action）で使う。
- 並列フェッチには `Promise.all` を使う。

```tsx
// ✅ 並列フェッチ
const [course, sections] = await Promise.all([
  getCourse(courseId),
  getSections(courseId),
])
```

### Server Actions（フォーム・データ変更）

- フォーム送信・DB 更新には **Server Actions**（`'use server'`）を使う。API Route は原則不要。
- Server Action 後は `revalidatePath` / `revalidateTag` でキャッシュを更新する。

```tsx
// app/admin/courses/actions.ts
'use server'
import { revalidatePath } from 'next/cache'

export async function createCourse(formData: FormData) {
  await supabase.from('courses').insert({ title: formData.get('title') })
  revalidatePath('/admin')
}
```

### キャッシュ戦略

- コース一覧・詳細は**静的生成（SSG）**を基本とし、更新時に `revalidatePath` / `revalidateTag` で再生成。
- 動的なユーザー固有データ（認証状態など）は `dynamic = 'force-dynamic'` または `cookies()` / `headers()` の使用で自動的に動的レンダリングになる。

### ルーティング・ナビゲーション

- ページ遷移には `<Link>` コンポーネントを使う（`<a>` タグは使わない）。
- プログラム的な遷移には `useRouter`（Client Component）または `redirect()`（Server Component / Server Action）を使う。
- 動画視聴ページのリダイレクトは Server Component 内で `redirect('/login?redirect=...')` を使う。

### ファイル構成の指針

- コロケーション：特定ページ専用のコンポーネントは `app/` 配下の対応ディレクトリに置く。
- 複数ページで使い回すコンポーネントは `components/` に置く。
- DB アクセス・ビジネスロジックは `lib/` に切り出す。
- Supabase クライアントのインスタンス化は `lib/supabase/` にまとめる（server 用・client 用を分離）。

```
app/
  (auth)/login/         # ログイン・会員登録（Route Group）
  (auth)/signup/
  admin/                # 管理画面
  courses/[courseId]/   # コース詳細・動画視聴
components/             # 共通コンポーネント
lib/
  supabase/
    server.ts           # Server Component / Server Action 用
    client.ts           # Client Component 用
  courses.ts            # コース関連のデータアクセス関数
```

### 型安全

- `npx next typegen` で `PageProps` / `LayoutProps` / `RouteContext` 型を生成・使用する。
- Supabase の型は `supabase gen types` で生成し、`database.types.ts` として管理する。

### セキュリティ

- Supabase の Row Level Security (RLS) を有効にし、DB アクセス権限をテーブル単位で制御する。
- 環境変数は `.env.local` に保存。`NEXT_PUBLIC_` プレフィックスはクライアントに公開される値のみに使う。
- `SUPABASE_SERVICE_ROLE_KEY` は絶対にクライアントサイドに渡さない。

---

## Supabase SSR クライアントの作成ルール

> 参照: https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs

### インストール

```bash
npm install @supabase/supabase-js @supabase/ssr
```

### 環境変数（`.env.local`）

```
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
```

### クライアントの種類と配置

2種類のクライアントを `lib/supabase/` に分けて作成する。

#### `lib/supabase/client.ts` — Client Component 用

```ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}
```

#### `lib/supabase/server.ts` — Server Component / Server Action / Route Handler 用

```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component から呼ばれた場合は無視してよい。
            // proxy.ts でセッションリフレッシュされていれば問題なし。
          }
        },
      },
    }
  )
}
```

#### `lib/supabase/proxy.ts` — proxy（旧 middleware）内のセッション更新用

```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  // Fluid compute 環境ではグローバル変数に入れず、必ずリクエストごとに新規作成すること
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // createServerClient と getClaims() の間にコードを挟まないこと。
  // セッションが壊れてユーザーがランダムにログアウトされる原因になる。
  const { data } = await supabase.auth.getClaims()
  const user = data?.claims

  if (
    !user &&
    !request.nextUrl.pathname.startsWith('/login') &&
    !request.nextUrl.pathname.startsWith('/auth')
  ) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // supabaseResponse をそのまま返すこと。
  // 新しい NextResponse を作る場合は必ず cookies を引き継ぐこと。
  return supabaseResponse
}
```

#### `proxy.ts`（プロジェクトルート）

```ts
import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

### 重要なルール

- **認証チェックには `supabase.auth.getClaims()` を使う。`getSession()` はサーバー側で信頼しない**（JWT 署名を毎回検証するのが `getClaims()`）。
- サーバークライアントは**リクエストごとに新規作成**する（グローバル変数に入れない）。
- `supabaseResponse` はそのまま返すこと。新しい `NextResponse` を作る場合は cookies を必ずコピーする（しないとセッションが壊れる）。
- Server Component は Cookie を直接書き込めないため、`proxy.ts` でトークンのリフレッシュを担う。
