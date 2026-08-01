# 11 管理画面：動画 CRUD

## 概要

管理画面でセクションに紐づく動画（YouTube URL）の追加・編集・削除・並び替えを行う。

## 対象ルート

- `/admin/courses/[id]/sections` のセクション内に動画管理 UI を組み込む（同一ページ）

## Todo

### 動画一覧表示

- [ ] セクション一覧ページ内の各セクション下に動画リストを展開表示する
- [ ] 各動画行に：タイトル・YouTube ID・再生時間・「編集」・「削除」ボタンを配置する
- [ ] 「動画追加」ボタンをセクションごとに配置する

### 動画追加

- [ ] `createVideo` Server Action を実装する
  ```ts
  'use server'
  import { createClient } from '@/lib/supabase/server'
  import { revalidatePath } from 'next/cache'

  export async function createVideo(sectionId: string, courseId: string, formData: FormData) {
    const supabase = await createClient()
    const { data: last } = await supabase
      .from('videos')
      .select('position')
      .eq('section_id', sectionId)
      .order('position', { ascending: false })
      .limit(1)
      .single()

    const nextPosition = (last?.position ?? -1) + 1

    const youtubeUrl = formData.get('youtube_url') as string
    // URL から videoId を抽出（例: https://www.youtube.com/watch?v=XXXXX）
    const youtubeId = extractYoutubeId(youtubeUrl)

    const { error } = await supabase.from('videos').insert({
      section_id: sectionId,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      youtube_id: youtubeId,
      duration_sec: Number(formData.get('duration_sec')) || null,
      position: nextPosition,
    })
    if (error) return { error: error.message }
    revalidatePath(`/admin/courses/${courseId}/sections`)
  }
  ```
- [ ] YouTube URL から `videoId` を抽出するユーティリティ関数 `extractYoutubeId` を実装する
  ```ts
  // lib/youtube.ts
  export function extractYoutubeId(url: string): string {
    const match = url.match(/(?:v=|youtu\.be\/)([^&\s]+)/)
    if (!match) throw new Error('Invalid YouTube URL')
    return match[1]
  }
  ```
- [ ] バリデーション：タイトル・YouTube URL は必須

### 動画編集

- [ ] `updateVideo` Server Action を実装する（タイトル・説明文・YouTube URL・再生時間の変更）
- [ ] インライン編集フォームを作成する

### 動画削除

- [ ] `deleteVideo` Server Action を実装する
  ```ts
  export async function deleteVideo(id: string, courseId: string) {
    const supabase = await createClient()
    await supabase.from('videos').delete().eq('id', id)
    revalidatePath(`/admin/courses/${courseId}/sections`)
  }
  ```

### 並び替え（任意・MVP）

- [ ] `position` を更新する `updateVideoPosition` Server Action を実装する（↑↓ボタン方式）

## 備考

- `youtube_id` は YouTube の動画 ID（例: `dQw4w9WgXcQ`）を直接保存する。
- `duration_sec` は任意項目。未入力の場合は `null` で保存。
- `position = 0` の動画が「1本目（プレビュー）」として未ログインでも視聴可能になる。
