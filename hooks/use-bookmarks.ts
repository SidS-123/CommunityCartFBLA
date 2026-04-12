'use client'

import { useState, useCallback, useEffect } from 'react'

export function useBookmarks(userId: string | null) {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)

  // Load bookmarks from localStorage on mount
  useEffect(() => {
    if (!userId) {
      setBookmarks(new Set())
      setIsLoading(false)
      return
    }

    const storageKey = `bookmarks_${userId}`
    const stored = localStorage.getItem(storageKey)
    if (stored) {
      try {
        setBookmarks(new Set(JSON.parse(stored)))
      } catch {
        setBookmarks(new Set())
      }
    }
    setIsLoading(false)
  }, [userId])

  const toggleBookmark = useCallback(
    (businessId: string) => {
      if (!userId) return false

      setBookmarks((prev) => {
        const next = new Set(prev)
        if (next.has(businessId)) {
          next.delete(businessId)
        } else {
          next.add(businessId)
        }

        // Persist to localStorage
        const storageKey = `bookmarks_${userId}`
        localStorage.setItem(storageKey, JSON.stringify(Array.from(next)))

        return next
      })

      return true
    },
    [userId]
  )

  const isBookmarked = useCallback(
    (businessId: string) => {
      return bookmarks.has(businessId)
    },
    [bookmarks]
  )

  const clearBookmarks = useCallback(() => {
    if (userId) {
      const storageKey = `bookmarks_${userId}`
      localStorage.removeItem(storageKey)
    }
    setBookmarks(new Set())
  }, [userId])

  return {
    bookmarks,
    isBookmarked,
    toggleBookmark,
    clearBookmarks,
    isLoading,
  }
}
