'use client'

import { useProgress } from '@/hooks/useProgress'

type Props = {
  videoIds: string[]
}

export default function CourseProgressBar({ videoIds }: Props) {
  const { isWatched } = useProgress()

  const watchedCount = videoIds.filter((id) => isWatched(id)).length
  const total = videoIds.length
  const percent = total > 0 ? Math.round((watchedCount / total) * 100) : 0

  if (watchedCount === 0) return null

  return (
    <div className="mt-5 flex items-center gap-3">
      <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-400 rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-white/90 tabular-nums flex-shrink-0">
        {watchedCount} / {total} 本視聴済み（{percent}%）
      </span>
    </div>
  )
}
