# 07 動画視聴ページ

## 概要

動画視聴ページ（`/courses/[courseId]/[videoId]`）に YouTube embed プレイヤーと動画情報を表示する。
アクセス制御により、2 本目以降の動画は未ログインユーザーをログインページへリダイレクトする。

## 対象ルート

- `/courses/[courseId]/[videoId]` → `app/courses/[courseId]/[videoId]/page.tsx`

## Todo

### アクセス制御

- [x] Server Component 内でアクセス制御を実装する
  - `position = 0`（コース内で最初）の動画は未ログインでも視聴可
  - それ以外は未ログインの場合 `redirect('/login?redirect=<現在のURL>')` する
  ```ts
  import { createClient } from '@/lib/supabase/server'
  import { redirect } from 'next/navigation'

  // videoのpositionが0でない場合は認証チェック
  if (video.position !== 0) {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data?.claims) {
      redirect(`/login?redirect=/courses/${courseId}/${videoId}`)
    }
  }
  ```

### データ取得

- [x] `lib/courses.ts` に動画・コース情報取得関数を追加する
  ```ts
  export async function getVideo(videoId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('videos')
      .select('*, sections(*, courses(*))')
      .eq('id', videoId)
      .single()
    if (error) throw error
    return data
  }
  ```

### ページ実装

- [x] `app/courses/[courseId]/[videoId]/page.tsx` を Server Component として実装する
- [x] YouTube embed プレイヤーを 16:9 で表示する
  ```tsx
  <iframe
    src={`https://www.youtube.com/embed/${video.youtube_id}`}
    className="aspect-video w-full"
    allowFullScreen
  />
  ```
- [x] 動画タイトル・説明文を表示する
- [x] 「視聴済みにする」ボタンを実装する（Client Component で localStorage に保存）
- [x] 前の動画 / 次の動画ナビゲーションを実装する
- [x] サイドバーまたは下部にコース内の動画リストを表示する
  - 未ログインユーザーには 2 本目以降に鍵アイコンを表示

### 視聴済みボタン

- [x] `components/MarkWatchedButton.tsx`（Client Component）を作成する
  ```ts
  // localStorage への保存
  const progress = JSON.parse(localStorage.getItem('progress') ?? '{}')
  progress[videoId] = true
  localStorage.setItem('progress', JSON.stringify(progress))
  ```

### SEO・パフォーマンス

- [x] `generateMetadata` でページタイトルを動画名に設定する
- [x] 存在しない `videoId` の場合は `notFound()` を返す

## 備考

- YouTube embed は `youtube_id`（例: `dQw4w9WgXcQ`）を使って `https://www.youtube.com/embed/{youtube_id}` で埋め込む。
- 進捗管理は localStorage で行う（将来 DB 移行予定）。
