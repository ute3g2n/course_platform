# 01 Supabase プロジェクト設定・環境変数

## 概要

Supabase プロジェクトの作成と、Next.js アプリとの接続に必要な初期設定を行う。

## Todo

- [x] Supabase でプロジェクトを新規作成する
- [x] `@supabase/supabase-js` と `@supabase/ssr` をインストールする
  ```bash
  npm install @supabase/supabase-js @supabase/ssr
  ```
- [x] `.env.local` を作成し、環境変数を設定する
  ```
  NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
  ```
- [x] `.env.local` が `.gitignore` に含まれていることを確認する（`.env*` で網羅済み）
- [x] Supabase Auth の Email / Password プロバイダーを有効化する
- [x] `supabase gen types` で型ファイルを生成し `database.types.ts` として保存する

## 備考

- `SUPABASE_SERVICE_ROLE_KEY` はサーバーサイド専用。クライアントには絶対に渡さない。
- 公開可能な値のみ `NEXT_PUBLIC_` プレフィックスを付ける。
