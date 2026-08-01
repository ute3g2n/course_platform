# 09 管理画面：コース CRUD

## 概要

管理画面（`/admin`）でコースの作成・編集・削除を行う。MVP ではログイン済みの全ユーザーが管理画面にアクセス可能。

## 対象ルート

- `/admin` → `app/admin/page.tsx`（コース一覧）
- `/admin/courses/new` → `app/admin/courses/new/page.tsx`
- `/admin/courses/[id]/edit` → `app/admin/courses/[id]/edit/page.tsx`

## Todo

### 認証ガード

- [ ] `app/admin/layout.tsx` で未ログインユーザーを `/login` へリダイレクトする
  ```ts
  import { createClient } from '@/lib/supabase/server'
  import { redirect } from 'next/navigation'

  export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data?.claims) redirect('/login')
    return <>{children}</>
  }
  ```

### コース一覧（`/admin`）

- [ ] `app/admin/page.tsx` を実装する
- [ ] コース一覧をテーブル形式で表示する（タイトル・動画本数・操作ボタン）
- [ ] 「新規作成」ボタンを配置する（`/admin/courses/new` へ遷移）
- [ ] 各行に「編集」ボタン（`/admin/courses/[id]/edit` へ遷移）を配置する
- [ ] 各行に「削除」ボタンを配置し、確認後に削除 Server Action を呼ぶ

### コース作成（`/admin/courses/new`）

- [ ] `app/admin/courses/new/page.tsx` を実装する
- [ ] タイトル・説明文・サムネイル URL の入力フォームを作成する
- [ ] `app/admin/courses/actions.ts` に `createCourse` Server Action を実装する
  ```ts
  'use server'
  import { createClient } from '@/lib/supabase/server'
  import { revalidatePath } from 'next/cache'
  import { redirect } from 'next/navigation'

  export async function createCourse(formData: FormData) {
    const supabase = await createClient()
    const { error } = await supabase.from('courses').insert({
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      thumbnail_url: formData.get('thumbnail_url') as string,
    })
    if (error) return { error: error.message }
    revalidatePath('/admin')
    revalidatePath('/')
    redirect('/admin')
  }
  ```
- [ ] バリデーション：タイトルは必須

### コース編集（`/admin/courses/[id]/edit`）

- [ ] `app/admin/courses/[id]/edit/page.tsx` を実装する
- [ ] 既存データをフォームに初期値としてセットする
- [ ] `updateCourse` Server Action を実装する（`revalidatePath` でキャッシュ更新）
- [ ] バリデーション：タイトルは必須

### コース削除

- [ ] `deleteCourse` Server Action を実装する
  ```ts
  export async function deleteCourse(id: string) {
    const supabase = await createClient()
    await supabase.from('courses').delete().eq('id', id)
    revalidatePath('/admin')
    revalidatePath('/')
  }
  ```
- [ ] 削除時は関連する sections・videos も cascade で削除される（DB 設定済み）

## 備考

- 管理画面はログイン必須。`app/admin/layout.tsx` で一括ガードする。
- 作成・編集・削除後は `revalidatePath` でコース一覧・トップページのキャッシュを更新する。
