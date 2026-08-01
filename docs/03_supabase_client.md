# 03 Supabase クライアント実装

## 概要

Server Component 用・Client Component 用・proxy 用の 3 種類の Supabase クライアントを `lib/supabase/` に実装する。

## Todo

- [x] `lib/supabase/client.ts` を作成する（Client Component 用）
  ```ts
  import { createBrowserClient } from '@supabase/ssr'

  export function createClient() {
    return createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    )
  }
  ```

- [x] `lib/supabase/server.ts` を作成する（Server Component / Server Action / Route Handler 用）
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
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              )
            } catch {
              // Server Component から呼ばれた場合は無視してよい
            }
          },
        },
      }
    )
  }
  ```

- [x] `lib/supabase/proxy.ts` を作成する（proxy 内セッション更新用）
  ```ts
  import { createServerClient } from '@supabase/ssr'
  import { NextResponse, type NextRequest } from 'next/server'

  export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({ request })
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() { return request.cookies.getAll() },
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
    // createServerClient と getClaims() の間にコードを挟まないこと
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
    return supabaseResponse
  }
  ```

- [x] `proxy.ts`（プロジェクトルート）を作成する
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

- [x] 動作確認：`npm run build` でエラーが出ないことを確認する

## 備考

- サーバークライアントはリクエストごとに新規作成すること（グローバル変数に入れない）。
- 認証チェックには `getClaims()` を使う（`getSession()` はサーバー側で信頼しない）。
- `supabaseResponse` をそのまま返すこと。新しい `NextResponse` を作る場合は cookies を必ずコピーする。
