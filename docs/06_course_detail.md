# 06 コース詳細ページ

## 概要

コース詳細ページ（`/courses/[courseId]`）にセクションと動画リストを表示する。認証不要で閲覧可能。

## 対象ルート

- `/courses/[courseId]` → `app/courses/[courseId]/page.tsx`

## Todo

### データ取得

- [x] `lib/courses.ts` にコース詳細・セクション・動画の取得関数を追加する
  ```ts
  export async function getCourseWithSectionsAndVideos(courseId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        sections (
          *,
          videos ( * )
        )
      `)
      .eq('id', courseId)
      .order('position', { foreignTable: 'sections' })
      .order('position', { foreignTable: 'sections.videos' })
      .single()
    if (error) throw error
    return data
  }
  ```

### ページ実装

- [x] `app/courses/[courseId]/page.tsx` を Server Component として実装する
  ```tsx
  export default async function CourseDetailPage({ params }: { params: Promise<{ courseId: string }> }) {
    const { courseId } = await params
    // ...
  }
  ```
- [x] コースのタイトル・説明文・サムネイルを表示する
- [x] セクションごとに動画リストを表示する（アコーディオンまたは展開表示）
- [x] 各動画行に動画タイトル・再生時間を表示する
- [x] 動画クリックで `/courses/[courseId]/[videoId]` へ遷移する（`<Link>` を使用）
- [x] 未ログインユーザーに対して 2 本目以降の動画に鍵アイコンを表示する

### 進捗表示

- [x] 視聴済み動画にチェックマークを表示する（localStorage からの取得は Client Component で行う）
- [x] `components/ProgressIndicator.tsx`（Client Component）を作成し、Server Component から呼び出す

### SEO・パフォーマンス

- [x] `generateMetadata` でページタイトルをコース名に設定する
- [x] `generateStaticParams` でビルド時に静的生成する
  ```ts
  export async function generateStaticParams() {
    const courses = await getCourses()
    return courses.map((c) => ({ courseId: c.id }))
  }
  ```

## 備考

- 未ログインユーザーも閲覧可能。コース詳細自体に認証チェックは不要。
- 存在しない `courseId` の場合は `notFound()` を返す。
