# 04 認証ページ（ログイン・会員登録）

## 概要

Supabase Auth（Email / Password）を使ったログインページと会員登録ページを実装する。

## 対象ルート

- `/login` → `app/(auth)/login/page.tsx`
- `/signup` → `app/(auth)/signup/page.tsx`

## Todo

### 共通

- [x] Route Group `app/(auth)/` を作成する（URL に影響しない）
- [x] ヘッダーコンポーネントにログイン状態を表示する
  - 未ログイン：「ログイン」ボタンを表示
  - ログイン済み：アカウントメニュー（ログアウトボタン含む）を表示

### ログインページ（`/login`）

- [x] `app/(auth)/login/page.tsx` を作成する
- [x] Email / Password のフォームを実装する
- [x] Server Action でログイン処理を実装する
  ```ts
  // app/(auth)/login/actions.ts
  'use server'
  import { createClient } from '@/lib/supabase/server'
  import { redirect } from 'next/navigation'

  export async function login(formData: FormData) {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    })
    if (error) return { error: error.message }
    redirect('/')
  }
  ```
- [x] ログイン成功後、`redirect` クエリパラメータの URL へ戻る（なければ `/` へ）
- [x] エラー時にフォーム上にエラーメッセージを表示する

### 会員登録ページ（`/signup`）

- [x] `app/(auth)/signup/page.tsx` を作成する
- [x] Email / Password のフォームを実装する
- [x] Server Action で会員登録処理を実装する
  ```ts
  // app/(auth)/signup/actions.ts
  'use server'
  import { createClient } from '@/lib/supabase/server'
  import { redirect } from 'next/navigation'

  export async function signup(formData: FormData) {
    const supabase = await createClient()
    const { error } = await supabase.auth.signUp({
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    })
    if (error) return { error: error.message }
    redirect('/')
  }
  ```
- [x] エラー時にフォーム上にエラーメッセージを表示する

### ログアウト

- [x] ログアウト用 Server Action を実装する
  ```ts
  'use server'
  import { createClient } from '@/lib/supabase/server'
  import { redirect } from 'next/navigation'

  export async function logout() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }
  ```

## 備考

- `redirect` クエリパラメータ例：`/login?redirect=/courses/xxx/yyy`
- ログイン・会員登録ページ自体は未ログインでもアクセス可能にする（proxy.ts の除外リストに含める）。
