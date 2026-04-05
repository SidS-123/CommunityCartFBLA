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

  // Load reviews from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const allReviews: StoredReview[] = stored ? JSON.parse(stored) : []
      
      // Filter reviews for this specific business and convert to Review[]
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
      
      // Add new review with metadata
      const newStoredReview: StoredReview = {
        ...review,
        businessId,
        timestamp: Date.now(),
      }
      
      allReviews.push(newStoredReview)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allReviews))
      
      // Update local state - add to beginning for "most recent" sorting
      setReviews([review, ...reviews])
    } catch (error) {
      console.error("[v0] Error saving review to localStorage:", error)
    }
  }

  return { reviews, isLoading, addReview }
}
