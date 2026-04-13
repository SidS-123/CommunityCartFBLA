'use client'

import { useState, useCallback, useEffect } from 'react'

function parseStoredBookmarks(stored: string | null): Set<string> {
  if (!stored) {
    return new Set<string>()
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return new Set<string>()
    }
// Filter out any non-string values to ensure the set only contains valid business IDs.
    return new Set<string>(parsed.filter((value): value is string => typeof value === 'string'))
  } catch {
    return new Set<string>()
  }
}

export function useBookmarks(userId: string | null) {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set<string>())
  const [isLoading, setIsLoading] = useState(true)

  // Bookmarks are namespaced per user so each account has its own saved list.
  useEffect(() => {
    if (!userId) {
      setBookmarks(new Set<string>())
      setIsLoading(false)
      return
    }

    const storageKey = `bookmarks_${userId}`
    const stored = localStorage.getItem(storageKey)
    setBookmarks(parseStoredBookmarks(stored))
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

        // Persist immediately so reports and future sessions stay consistent.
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
    // Clearing bookmarks updates both local state and the persisted store.
    if (userId) {
      const storageKey = `bookmarks_${userId}`
      localStorage.removeItem(storageKey)
    }
    setBookmarks(new Set<string>())
  }, [userId])

  return {
    bookmarks,
    isBookmarked,
    toggleBookmark,
    clearBookmarks,
    isLoading,
  }
}
