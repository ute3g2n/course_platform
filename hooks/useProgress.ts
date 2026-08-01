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

  return { isWatched, markWatched, progress }
}
