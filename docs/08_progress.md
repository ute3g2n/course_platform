# 08 進捗管理（localStorage）

## 概要

動画の視聴済み状態を localStorage で管理する。コース詳細・動画視聴ページに進捗状態を反映する。

## Todo

### データ構造

localStorage のキー設計：
```
key:   "progress"
value: { [videoId: string]: boolean }

例: { "uuid-video-1": true, "uuid-video-2": true }
```

### カスタムフック

- [x] `hooks/useProgress.ts`（Client Component 用フック）を作成する
  ```ts
  'use client'
  import { useState, useEffect } from 'react'

  const STORAGE_KEY = 'progress'

  export function useProgress() {
    const [progress, setProgress] = useState<Record<string, boolean>>({})

    useEffect(() => {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setProgress(JSON.parse(stored))
    }, [])

    const markWatched = (videoId: string) => {
      const updated = { ...progress, [videoId]: true }
      setProgress(updated)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    }

    const isWatched = (videoId: string) => !!progress[videoId]

    return { isWatched, markWatched }
  }
  ```

### コンポーネント連携

- [x] コース詳細ページの動画リストに視聴済みチェックマークを表示する（`useProgress` を使用）
- [x] 動画視聴ページの「視聴済みにする」ボタンに `markWatched` を連携する
- [x] コース詳細ページに進捗率（視聴済み本数 / 全動画数）を表示する（任意）

## 備考

- localStorage はサーバーサイドでは使えないため、必ず `'use client'` な Client Component / カスタムフック内で使用する。
- 将来の課金機能追加時に `user_progress` テーブルへ移行予定。
