'use client'

import { useProgress } from '@/hooks/useProgress'

type Props = {
  videoId: string
}

export default function MarkWatchedButton({ videoId }: Props) {
  const { isWatched, markWatched } = useProgress()
  const watched = isWatched(videoId)

  if (watched) {
    return (
      <div className="inline-flex items-center gap-2 text-emerald-600 bg-emerald-50 text-sm font-semibold px-4 py-2 rounded-lg">
        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        視聴済み
      </div>
    )
  }

  return (
    <button
      onClick={() => markWatched(videoId)}
      className="inline-flex items-center gap-2 text-sm font-semibold text-[#1a1a2e] border-2 border-[#1a1a2e] rounded-lg px-4 py-2 hover:bg-[#1a1a2e] hover:text-white transition-all"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
      視聴済みにする
    </button>
  )
}
