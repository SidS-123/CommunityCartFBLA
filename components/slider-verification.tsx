"use client"

import { useState, useRef, useEffect } from "react"
import { CheckCircle, RefreshCw } from "lucide-react"

interface SliderVerificationProps {
  onVerified: () => void
  onReset?: () => void
}

export function SliderVerification({ onVerified, onReset }: SliderVerificationProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [shake, setShake] = useState(false)
  const [mounted, setMounted] = useState(false)
  const sliderRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleMouseDown = () => {
    if (status === "success") return
    setIsDragging(true)
  }

  const handleTouchStart = () => {
    if (status === "success") return
    setIsDragging(true)
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !trackRef.current) return

      const rect = trackRef.current.getBoundingClientRect()
      const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
      const percent = (x / rect.width) * 100

      setProgress(percent)

      if (percent >= 90) {
        completeVerification()
      }
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || !trackRef.current) return

      const rect = trackRef.current.getBoundingClientRect()
      const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width))
      const percent = (x / rect.width) * 100

      setProgress(percent)

      if (percent >= 90) {
        completeVerification()
      }
    }

    const handleMouseUp = () => {
      if (!isDragging) return
      setIsDragging(false)

      // If didn't reach the end, reset with shake animation
      if (progress < 90) {
        triggerError()
      }
    }

    const handleTouchEnd = () => {
      if (!isDragging) return
      setIsDragging(false)

      if (progress < 90) {
        triggerError()
      }
    }

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("touchmove", handleTouchMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.addEventListener("touchend", handleTouchEnd)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("touchmove", handleTouchMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.removeEventListener("touchend", handleTouchEnd)
    }
  }, [isDragging, progress])

  const completeVerification = () => {
    setStatus("success")
    setProgress(100)
    setIsDragging(false)
    setTimeout(() => {
      onVerified()
    }, 600)
  }

  const triggerError = () => {
    setStatus("error")
    setShake(true)
    setTimeout(() => {
      setShake(false)
      setProgress(0)
      setStatus("idle")
    }, 800)
  }

  const refresh = () => {
    setProgress(0)
    setStatus("idle")
    setShake(false)
    onReset?.()
  }

  if (!mounted) {
    return (
      <div
        className="relative rounded-xl overflow-hidden"
        style={{
          background: "rgba(15, 23, 42, 0.72)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
        }}
      >
        <div className="h-0.5 w-full" style={{ background: "linear-gradient(90deg, #b91c1c, #64748b)" }} />
        <div className="px-5 py-4 space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse" />
            <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
              Initializing Security...
            </span>
          </div>
          <div className="h-8 bg-secondary rounded animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div
      className="relative rounded-xl overflow-hidden"
      style={{
        background: "rgba(15, 23, 42, 0.72)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        border: "1px solid rgba(255,255,255,0.10)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
      }}
    >
      {/* Top accent bar */}
      <div
        className="h-0.5 w-full"
        style={{
          background:
            status === "success"
              ? "linear-gradient(90deg, #16a34a, #4ade80)"
              : status === "error"
              ? "linear-gradient(90deg, #b91c1c, #ef4444)"
              : "linear-gradient(90deg, #b91c1c, #64748b)",
        }}
      />

      <div className="px-5 py-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="h-2 w-2 rounded-full"
              style={{
                background:
                  status === "success" ? "#4ade80" : status === "error" ? "#ef4444" : "#64748b",
                boxShadow:
                  status === "success"
                    ? "0 0 6px #4ade80"
                    : status === "error"
                    ? "0 0 6px #ef4444"
                    : "none",
              }}
            />
            <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
              Human Verification
            </span>
          </div>
          {status !== "success" && (
            <button
              type="button"
              onClick={refresh}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors rounded focus:outline-none focus:ring-1 focus:ring-border"
              aria-label="Refresh challenge"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}
        </div>

        {status === "success" ? (
          // Success state
          <div className="flex items-center gap-3 py-2">
            <CheckCircle className="h-6 w-6 text-green-400 flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-green-400">Verified</p>
              <p className="text-xs text-muted-foreground">You may proceed</p>
            </div>
          </div>
        ) : (
          // Slider state
          <div className="space-y-3">
            <label className="block text-sm font-medium text-foreground">
              {status === "error" ? "Try again — drag to the end →" : "Drag to verify →"}
            </label>

            <div
              ref={trackRef}
              className={`relative h-10 bg-secondary rounded-lg border transition-all cursor-grab active:cursor-grabbing ${
                shake ? "animate-pulse" : ""
              }`}
              style={{
                border:
                  status === "error"
                    ? "1.5px solid #b91c1c"
                    : status === "success"
                    ? "1.5px solid #16a34a"
                    : "1.5px solid #2a2a2a",
              }}
            >
              {/* Progress fill */}
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#b91c1c]/30 to-[#b91c1c]/10 rounded-lg transition-all"
                style={{
                  width: `${progress}%`,
                }}
              />

              {/* Slider handle */}
              <div
                ref={sliderRef}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
                className="absolute top-1/2 -translate-y-1/2 w-8 h-8 bg-gradient-to-br from-[#b91c1c] to-[#8b1515] rounded-lg transition-all cursor-grab active:cursor-grabbing"
                style={{
                  left: `calc(${progress}% - 16px)`,
                  boxShadow:
                    status === "success"
                      ? "0 0 12px #4ade80, 0 0 24px rgba(74, 222, 128, 0.3)"
                      : isDragging
                      ? "0 0 16px #b91c1c, 0 0 32px rgba(185, 28, 28, 0.4)"
                      : "0 2px 8px rgba(0, 0, 0, 0.3)",
                }}
                aria-label="Verification slider"
                role="slider"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                  {progress < 50 ? "⟶" : progress < 90 ? "⟶" : "✓"}
                </div>
              </div>

              {/* Success indicator on right */}
              {status === "success" && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <span className="text-xs font-semibold text-green-400">Complete</span>
                </div>
              )}
            </div>

            {status === "error" && (
              <p className="text-xs text-red-400 font-medium" role="alert">
                Didn't reach the end. Try again.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
