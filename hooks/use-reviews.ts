"use client"

import { useState, useEffect } from "react"
import { Review } from "@/lib/data"

interface StoredReview extends Review {
  businessId: string
  timestamp: number
}

const STORAGE_KEY = "stl-business-reviews"

export function useReviews(businessId: string) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // This hook isolates review persistence so any page or modal can read
  // business-specific feedback from the same browser-based source of truth.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const allReviews: StoredReview[] = stored ? JSON.parse(stored) : []
      
      // Strip storage-only metadata before exposing reviews to the UI.
      const businessReviews = allReviews
        .filter((r) => r.businessId === businessId)
        .map(({ businessId, timestamp, ...review }) => review)
      
      setReviews(businessReviews)
    } catch (error) {
      console.error("[v0] Error loading reviews from localStorage:", error)
    } finally {
      setIsLoading(false)
    }
  }, [businessId])

  const addReview = (review: Review) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const allReviews: StoredReview[] = stored ? JSON.parse(stored) : []
      
      // Persist metadata used for analytics while keeping the returned type simple.
      const newStoredReview: StoredReview = {
        ...review,
        businessId,
        timestamp: Date.now(),
      }
      
      allReviews.push(newStoredReview)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allReviews))
      
      // New reviews are prepended so the latest feedback appears first.
      setReviews([review, ...reviews])
    } catch (error) {
      console.error("[v0] Error saving review to localStorage:", error)
    }
  }

  return { reviews, isLoading, addReview }
}
