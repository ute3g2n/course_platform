'use client'

import { useProgress } from '@/hooks/useProgress'

type Props = {
  videoId: string
}

export default function ProgressIndicator({ videoId }: Props) {
  const { isWatched } = useProgress()

  if (!isWatched(videoId)) return null

  return (
    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </span>
  )
}
