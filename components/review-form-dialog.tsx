"use client"

import { useState } from "react"
import { Star, X } from "lucide-react"
import { Review } from "@/lib/data"
import { SliderVerification } from "@/components/slider-verification"

interface ReviewFormDialogProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (review: Review) => void
  businessName: string
}

export function ReviewFormDialog({ isOpen, onClose, onSubmit, businessName }: ReviewFormDialogProps) {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [title, setTitle] = useState("")
  const [comment, setComment] = useState("")
  const [userName, setUserName] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isVerified, setIsVerified] = useState(false)

  const resetForm = () => {
    setRating(0)
    setHoverRating(0)
    setTitle("")
    setComment("")
    setUserName("")
    setIsSubmitting(false)
    setIsVerified(false)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!rating || !title.trim() || !comment.trim() || !userName.trim()) return
    if (!isVerified) return

    setIsSubmitting(true)

    const newReview: Review = {
      user: userName,
      comment: `${title}\n\n${comment}`,
      stars: rating,
    }

    onSubmit(newReview)
    resetForm()
  }

  const formComplete = rating > 0 && title.trim() && comment.trim() && userName.trim()
  const canSubmit = formComplete && isVerified && !isSubmitting

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)" }}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose() }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-dialog-title"
      >
        {/* Dialog Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 id="review-dialog-title" className="text-base font-bold text-foreground">
              Review {businessName}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Share your experience with this business</p>
          </div>
          <button
            onClick={handleClose}
            className="rounded-lg p-1.5 transition-colors hover:bg-[#222222]"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5 text-[#555555] hover:text-foreground" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

            {/* Star Rating */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-muted-foreground">
                Rating <span className="text-[#b91c1c]">*</span>
              </label>
              <div className="flex gap-1" role="group" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#b91c1c] rounded"
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    aria-pressed={rating === star}
                  >
                    <Star
                      className={`h-8 w-8 transition-colors ${
                        star <= (hoverRating || rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-[#3a3a3a]"
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 self-center text-sm font-medium text-muted-foreground">
                    {["", "Poor", "Fair", "Good", "Great", "Excellent"][rating]}
                  </span>
                )}
              </div>
            </div>

            {/* Your Name */}
            <div>
              <label htmlFor="review-name" className="mb-1.5 block text-sm font-semibold text-muted-foreground">
                Your Name <span className="text-[#b91c1c]">*</span>
              </label>
              <input
                id="review-name"
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground transition-shadow focus:ring-2 focus:ring-[#b91c1c] focus:outline-none"
                disabled={isSubmitting}
                required
              />
            </div>

            {/* Review Title */}
            <div>
              <label htmlFor="review-title" className="mb-1.5 block text-sm font-semibold text-muted-foreground">
                Title <span className="text-[#b91c1c]">*</span>
              </label>
              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Amazing experience!"
                className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground transition-shadow focus:ring-2 focus:ring-[#b91c1c] focus:outline-none"
                disabled={isSubmitting}
                required
              />
            </div>

            {/* Review Body */}
            <div>
              <label htmlFor="review-body" className="mb-1.5 block text-sm font-semibold text-muted-foreground">
                Review <span className="text-[#b91c1c]">*</span>
              </label>
              <textarea
                id="review-body"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                className="w-full resize-none rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground transition-shadow focus:ring-2 focus:ring-[#b91c1c] focus:outline-none"
                rows={3}
                disabled={isSubmitting}
                required
              />
            </div>

            {/* Human Verification — always visible, gates the submit button */}
            <div>
              <p className="mb-2 text-sm font-semibold text-muted-foreground">
                Human Verification <span className="text-[#b91c1c]">*</span>
              </p>
              <SliderVerification
                onVerified={() => setIsVerified(true)}
                onReset={() => setIsVerified(false)}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="flex-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all"
                style={{
                  background: canSubmit ? "#b91c1c" : "#1f1f1f",
                  color: canSubmit ? "#fff" : "#3a3a3a",
                  cursor: canSubmit ? "pointer" : "not-allowed",
                }}
                aria-disabled={!canSubmit}
                title={
                  !isVerified
                    ? "Complete the human verification to enable this button"
                    : !formComplete
                    ? "Please fill in all fields"
                    : ""
                }
              >
                {isSubmitting ? "Saving..." : "Submit Review"}
              </button>
            </div>

            {!isVerified && formComplete && (
              <p className="text-center text-xs text-muted-foreground">
                Complete the security check above to enable submit
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
