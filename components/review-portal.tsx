"use client"

import { useState } from "react"
import { Star, AlertCircle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Business, Review } from "@/lib/data"

interface ReviewPortalProps {
  business: Business
}

interface MathQuestion {
  a: number
  b: number
  operation: "add" | "subtract" | "multiply"
  answer: number
}

export function ReviewPortal({ business }: ReviewPortalProps) {
  const [reviews, setReviews] = useState<Review[]>(business.reviews)
  const [rating, setRating] = useState<number>(0)
  const [comment, setComment] = useState("")
  const [hoverRating, setHoverRating] = useState<number>(0)
  const [showVerification, setShowVerification] = useState(false)
  const [verificationAnswer, setVerificationAnswer] = useState("")
  const [mathQuestion, setMathQuestion] = useState<MathQuestion | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  const generateMathQuestion = (): MathQuestion => {
    const a = Math.floor(Math.random() * 10) + 1
    const b = Math.floor(Math.random() * 10) + 1
    const operations = ["add", "subtract", "multiply"] as const
    const operation = operations[Math.floor(Math.random() * operations.length)]
    let answer = 0

    if (operation === "add") answer = a + b
    else if (operation === "subtract") answer = a - b
    else answer = a * b

    return { a, b, operation, answer }
  }

  const handleStartVerification = () => {
    if (!rating || comment.trim().length < 10) {
      setError("Please provide a rating and a comment of at least 10 characters")
      return
    }
    setError("")
    const question = generateMathQuestion()
    setMathQuestion(question)
    setShowVerification(true)
  }

  const handleVerifyAndSubmit = () => {
    if (!mathQuestion) return

    if (parseInt(verificationAnswer) !== mathQuestion.answer) {
      setError("Incorrect answer. Please try again.")
      setVerificationAnswer("")
      return
    }

    // Submit review
    const newReview: Review = {
      id: `r${Date.now()}`,
      username: "You",
      timestamp: new Date().toISOString().split("T")[0],
      rating,
      comment,
      verified: true,
    }

    setReviews([newReview, ...reviews])
    setRating(0)
    setComment("")
    setShowVerification(false)
    setMathQuestion(null)
    setVerificationAnswer("")
    setError("")
    setSubmitted(true)

    setTimeout(() => setSubmitted(false), 3000)
  }

  const getOperationSymbol = (op: string) => {
    if (op === "add") return "+"
    if (op === "subtract") return "−"
    if (op === "multiply") return "×"
    return ""
  }

  return (
    <div className="space-y-8">
      {/* Review Form */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-xl font-bold text-foreground mb-6">Leave a Review</h3>

        {/* Star Rating */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-3">
            Rating <span className="text-destructive">*</span>
          </label>
          <div className="flex gap-2" role="group" aria-label="Rate this business">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                aria-label={`Rate ${star} stars`}
                aria-pressed={rating === star}
                className="p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                <Star
                  className={`h-8 w-8 ${
                    (hoverRating || rating) >= star
                      ? "fill-warning text-warning"
                      : "text-muted"
                  }`}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-sm text-muted-foreground mt-2">
              You rated: <span className="font-medium text-foreground">{rating} stars</span>
            </p>
          )}
        </div>

        {/* Comment Field */}
        <div className="mb-6">
          <label htmlFor="review-comment" className="block text-sm font-medium text-foreground mb-3">
            Your Comment <span className="text-destructive">*</span>
            <span className="text-xs text-muted-foreground font-normal ml-2">
              (minimum 10 characters)
            </span>
          </label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this business..."
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
            rows={5}
            aria-describedby={error ? "review-error" : undefined}
          />
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-muted-foreground">
              {comment.length} / 10 characters minimum
            </p>
            {comment.length >= 10 && (
              <p className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" aria-hidden="true" />
                Valid
              </p>
            )}
          </div>
        </div>

        {error && (
          <div
            id="review-error"
            className="mb-6 flex items-start gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-lg"
            role="alert"
          >
            <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" aria-hidden="true" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {submitted && (
          <div className="mb-6 flex items-start gap-3 p-4 bg-green-500/10 border border-green-500/30 rounded-lg" role="alert">
            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" aria-hidden="true" />
            <p className="text-sm text-green-600">Thank you for your review!</p>
          </div>
        )}

        {!showVerification ? (
          <Button
            onClick={handleStartVerification}
            disabled={!rating || comment.trim().length < 10}
            className="w-full"
            aria-describedby={error ? "review-error" : undefined}
          >
            Continue to Verification
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-accent/10 border border-accent/30 rounded-lg">
              <h4 className="font-semibold text-foreground mb-4">Human Verification Required</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Please answer this question to prove you're human:
              </p>
              {mathQuestion && (
                <div className="bg-background border border-border rounded p-4 mb-4">
                  <p className="text-lg font-mono font-bold text-foreground text-center">
                    {mathQuestion.a} {getOperationSymbol(mathQuestion.operation)} {mathQuestion.b} = ?
                  </p>
                </div>
              )}
              <input
                type="number"
                value={verificationAnswer}
                onChange={(e) => setVerificationAnswer(e.target.value)}
                placeholder="Your answer"
                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Answer to math question"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleVerifyAndSubmit()
                  }
                }}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setShowVerification(false)
                  setVerificationAnswer("")
                }}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handleVerifyAndSubmit}
                disabled={!verificationAnswer}
                className="flex-1"
              >
                Submit Review
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Reviews List */}
      <div>
        <h3 className="text-xl font-bold text-foreground mb-6">
          Customer Reviews ({reviews.length})
        </h3>
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="bg-card border border-border rounded-lg p-6"
              aria-labelledby={`review-${review.id}-user`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 id={`review-${review.id}-user`} className="font-semibold text-foreground">
                    {review.username}
                  </h4>
                  <p className="text-xs text-muted-foreground">{review.timestamp}</p>
                </div>
                {review.verified && (
                  <span
                    className="px-2 py-1 bg-green-500/20 text-green-700 text-xs font-medium rounded"
                    aria-label="Verified review"
                  >
                    Verified
                  </span>
                )}
              </div>

              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= review.rating
                        ? "fill-warning text-warning"
                        : "text-muted"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <p className="text-foreground">{review.comment}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
