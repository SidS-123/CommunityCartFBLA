"use client"

import { useState, useEffect } from "react"
import { Lock, ShieldCheck, AlertTriangle } from "lucide-react"
import Image from "next/image"
import { SliderVerification } from "@/components/slider-verification"

interface VerificationGateProps {
  onVerified: () => void
}

export function VerificationGate({ onVerified }: VerificationGateProps) {
  const [mounted, setMounted] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Check sessionStorage for existing verification
    if (typeof window !== "undefined") {
      const verified = sessionStorage.getItem("stl-human-verified")
      if (verified === "true") {
        setIsVerified(true)
        setFadeOut(true)
        setTimeout(() => onVerified(), 300)
      }
    }
  }, [onVerified])

  const handleVerificationSuccess = () => {
    setIsVerified(true)
    // Store in sessionStorage so user doesn't need to verify again in same session
    if (typeof window !== "undefined") {
      sessionStorage.setItem("stl-human-verified", "true")
    }
    // Animate fade out then reveal content
    setTimeout(() => {
      setFadeOut(true)
      setTimeout(() => onVerified(), 500)
    }, 800)
  }

  // Don't render anything until mounted to avoid hydration issues
  if (!mounted) {
    return (
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center"
        style={{ background: "rgba(15, 23, 42, 0.97)" }}
      >
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-border border-t-[#b91c1c]" />
          <p className="text-sm text-muted-foreground">Initializing security...</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-opacity duration-500"
      style={{
        background: "rgba(15, 23, 42, 0.97)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        opacity: fadeOut ? 0 : 1,
        pointerEvents: fadeOut ? "none" : "auto",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="verification-title"
    >
      {/* Centered verification box */}
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: "rgba(30, 41, 59, 0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05) inset",
        }}
      >
        {/* Top accent bar */}
        <div
          className="h-1 w-full"
          style={{
            background: isVerified
              ? "linear-gradient(90deg, #16a34a, #4ade80)"
              : "linear-gradient(90deg, #b91c1c, #dc2626, #b91c1c)",
          }}
        />

        <div className="p-8 space-y-6">
          {/* Header with logo and lock icon */}
          <div className="text-center space-y-4">
            <div className="inline-flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary">
              {isVerified ? (
                <ShieldCheck className="h-8 w-8 text-green-400" />
              ) : (
                <Image
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Lucid_Realism_minimalist_photography_style_of_Minimalist_shopp_1-bBC4uvpH0D7MwdAJNAb5HwN0RbaqBy.jpg"
                  alt="CommunityCart logo"
                  width={64}
                  height={64}
                  className="h-full w-full object-contain"
                  priority
                />
              )}
            </div>

            <div>
              <h1
                id="verification-title"
                className="text-2xl font-bold text-white tracking-tight"
              >
                CommunityCart
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">St. Louis Small Business Directory</p>
            </div>
          </div>

          {/* Security notice */}
          <div
            className="flex items-start gap-3 p-4 rounded-xl"
            style={{
              background: "rgba(15, 23, 42, 0.6)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <AlertTriangle className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Security Verification Required</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Complete the challenge below to verify you are human and access the website.
              </p>
            </div>
          </div>

          {/* Slider Verification Challenge */}
          {!isVerified ? (
            <SliderVerification
              onVerified={handleVerificationSuccess}
              onReset={() => {}}
            />
          ) : (
            <div
              className="flex items-center justify-center gap-3 py-6 rounded-xl"
              style={{
                background: "rgba(22, 163, 74, 0.1)",
                border: "1px solid rgba(74, 222, 128, 0.2)",
              }}
            >
              <ShieldCheck className="h-6 w-6 text-green-400" />
              <div>
                <p className="text-sm font-semibold text-green-400">Verification Successful</p>
                <p className="text-xs text-muted-foreground">Redirecting to website...</p>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="text-center pt-2">
            <p className="text-xs text-muted-foreground">
              Protected by FBLA Security Standards
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
