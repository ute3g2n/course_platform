# 12 共通レイアウト・ヘッダー

## 概要

全ページ共通のヘッダーとレイアウトを実装する。ログイン状態に応じてヘッダーの表示を切り替える。

## Todo

### ルートレイアウト

- [x] `app/layout.tsx` に共通ヘッダーを組み込む
- [x] ヘッダーは Server Component として実装し、認証状態をサーバーで取得する
  ```tsx
  // app/layout.tsx
  import { createClient } from '@/lib/supabase/server'

  export default async function RootLayout({ children }) {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    const user = data?.claims ?? null
    return (
      <html lang="ja">
        <body>
          <Header user={user} />
          <main>{children}</main>
        </body>
      </html>
    )
  }
  ```

### ヘッダーコンポーネント

- [x] `components/Header.tsx` を作成する
- [x] ロゴ / サービス名をクリックで `/` へ遷移する
- [x] 未ログイン時：「ログイン」ボタンを表示する（`/login` へ遷移）
- [x] ログイン済み時：アカウントメニュー（メールアドレス表示・ログアウトボタン）を表示する
- [x] ログアウトボタンに `logout` Server Action を連携する

### ナビゲーション

- [x] ログイン済みユーザーにのみ「管理画面」へのリンクを表示する（任意）

## 備考

- ヘッダーの認証状態取得は Server Component で行い、`user` を props として渡す。
- ログアウト処理は Server Action で実装する（`04_auth_pages.md` 参照）。
