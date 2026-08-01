# 05 コース一覧ページ

## 概要

トップページ（`/`）にコースをカード形式で一覧表示する。認証不要で閲覧可能。

## 対象ルート

- `/` → `app/page.tsx`

## Todo

### データ取得

- [x] `lib/courses.ts` にコース一覧取得関数を実装する
  ```ts
  import { createClient } from '@/lib/supabase/server'

  export async function getCourses() {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('position')
    if (error) throw error
    return data
  }
  ```

### ページ実装

- [x] `app/page.tsx` を Server Component として実装する
- [x] `getCourses()` でコース一覧を取得して表示する
- [x] コースカードコンポーネント `components/CourseCard.tsx` を作成する
  - サムネイル画像（`next/image` を使用）
  - タイトル
  - 説明文（抜粋）
  - 動画本数（sections / videos の件数）
- [x] カードクリックで `/courses/[courseId]` へ遷移する（`<Link>` を使用）

### SEO・パフォーマンス

- [x] ページを静的生成（SSG）にする（デフォルト動作で OK、動的な処理を入れない）
- [x] コース画像に `alt` テキストを設定する
- [x] ページの `<title>` / `description` メタデータを設定する

## 備考

- 未ログインユーザーも閲覧可能。認証チェックは不要。
- コースが 0 件の場合の空状態 UI も表示する。
