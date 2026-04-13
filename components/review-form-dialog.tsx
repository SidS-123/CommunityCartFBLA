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

    // Title and body are combined into one stored comment so the review model
    // stays simple while the form still feels polished to the user.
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
      style={{ background: "rgba(0,0,0,0.6)" }}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose() }}
    >
      <div
        className="w-full max-w-md rounded-xl shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-dialog-title"
      >
        {/* Dialog Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200">
          <div>
            <h2 id="review-dialog-title" className="text-base font-bold text-slate-900">
              Review {businessName}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Share your experience with this business</p>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="bg-white max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

            {/* Star Rating */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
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
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 self-center text-sm text-slate-600 font-medium">
                    {["", "Poor", "Fair", "Good", "Great", "Excellent"][rating]}
                  </span>
                )}
              </div>
            </div>

            {/* Your Name */}
            <div>
              <label htmlFor="review-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Your Name <span className="text-[#b91c1c]">*</span>
              </label>
              <input
                id="review-name"
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b91c1c] text-sm transition-shadow"
                disabled={isSubmitting}
                required
              />
            </div>

            {/* Review Title */}
            <div>
              <label htmlFor="review-title" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Title <span className="text-[#b91c1c]">*</span>
              </label>
              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Amazing experience!"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b91c1c] text-sm transition-shadow"
                disabled={isSubmitting}
                required
              />
            </div>

            {/* Review Body */}
            <div>
              <label htmlFor="review-body" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Review <span className="text-[#b91c1c]">*</span>
              </label>
              <textarea
                id="review-body"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b91c1c] text-sm resize-none transition-shadow"
                rows={3}
                disabled={isSubmitting}
                required
              />
            </div>

            {/* Human Verification — always visible, gates the submit button */}
            <div>
              {/* Verification is always visible so users understand why the
                  submit button is gated before they reach the end of the form. */}
              <p className="text-sm font-semibold text-slate-700 mb-2">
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
                className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-50 transition-colors"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="flex-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all"
                style={{
                  background: canSubmit ? "#b91c1c" : "#cbd5e1",
                  color: canSubmit ? "#fff" : "#94a3b8",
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
              <p className="text-xs text-center text-slate-500">
                Complete the security check above to enable submit
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
