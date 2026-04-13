"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { X, Eye, EyeOff } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { SliderVerification } from "@/components/slider-verification"
import { cn } from "@/lib/utils"

const MODAL_FADE_IN_MS = 350
const OVERLAY_FADE_OUT_DELAY_MS = 50
const MODAL_FADE_OUT_MS = 250
const OVERLAY_FADE_OUT_MS = 300
const CLOSE_TOTAL_MS = Math.max(MODAL_FADE_OUT_MS, OVERLAY_FADE_OUT_DELAY_MS + OVERLAY_FADE_OUT_MS)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  message?: string
  onSuccess?: () => void
  /** After close animation (e.g. return focus to Sign In) */
  onAfterClose?: () => void
}

export function AuthModal({ isOpen, onClose, message, onSuccess, onAfterClose }: AuthModalProps) {
  const { signup, verifyEmail, login } = useAuth()
  const [mode, setMode] = useState<"login" | "signup" | "verify">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [loading, setLoading] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const [entered, setEntered] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const timersRef = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const runCloseSequence = useCallback(
    (after?: () => void) => {
      clearTimers()
      setIsClosing(true)
      const t1 = window.setTimeout(() => {
        after?.()
        onClose()
        onAfterClose?.()
      }, CLOSE_TOTAL_MS)
      timersRef.current.push(t1)
    },
    [clearTimers, onClose, onAfterClose]
  )

  useEffect(() => {
    if (!isOpen) {
      clearTimers()
      setEntered(false)
      setIsClosing(false)
      return
    }
    setIsClosing(false)
    setEntered(false)
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setEntered(true)
      })
    )
    const focusId = window.setTimeout(() => emailRef.current?.focus(), MODAL_FADE_IN_MS)
    return () => {
      cancelAnimationFrame(id)
      window.clearTimeout(focusId)
    }
  }, [isOpen, clearTimers])

  useEffect(() => () => clearTimers(), [clearTimers])

  const handleClose = () => {
    runCloseSequence()
  }

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      setEmailError("Email is required.")
      return false
    }
    if (!EMAIL_RE.test(value.trim())) {
      setEmailError("Enter a valid email address.")
      return false
    }
    setEmailError("")
    return true
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!validateEmail(email)) return
    setLoading(true)

    try {
      if (!password) {
        throw new Error("Please fill in all fields.")
      }
      if (password.length < 6) {
        throw new Error("Password must be at least 6 characters.")
      }
      if (!isVerified) {
        throw new Error("Please complete the security verification.")
      }

      await signup(email, password)
      setMode("verify")
      setIsVerified(false)
      setPassword("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred.")
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!validateEmail(email)) return
    if (!password) {
      setError("Password is required.")
      return
    }
    if (!isVerified) {
      setError("Please complete the security verification.")
      return
    }

    setLoading(true)
    try {
      await login(email, password)
      runCloseSequence(() => {
        setEmail("")
        setPassword("")
        setIsVerified(false)
        onSuccess?.()
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred.")
      setIsVerified(false)
    } finally {
      setLoading(false)
    }
  }

  const handleSimulateEmailVerification = () => {
    verifyEmail(email)
    setMode("login")
    setEmail("")
    setPassword("")
    setError("Email verified! You can now log in.")
    setTimeout(() => setError(""), 3000)
  }

  if (!isOpen) return null

  return (
    <div
      className={cn(
        "signin-overlay fixed inset-0 z-50 flex items-center justify-center p-4",
        entered && "visible",
        isClosing && "is-closing"
      )}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
      role="presentation"
    >
      <div
        className={cn(
          "signin-modal w-full max-w-md overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-2xl",
          entered && "visible",
          isClosing && "is-closing"
        )}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pt-4">
          <div className="flex items-center justify-between signin-stagger-head">
            <h2 className="text-lg font-bold text-foreground">
              {mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : "Verify Email"}
            </h2>
            <button type="button" onClick={handleClose} className="rounded p-1 hover:bg-[#222222]" aria-label="Close">
              <X className="h-5 w-5 text-[#555555] hover:text-foreground" />
            </button>
          </div>
          <div className="mt-4 h-px w-full bg-border signin-stagger-divider" />
        </div>

        <div className="px-6 py-5 max-h-[80vh] overflow-y-auto">
          {mode === "verify" ? (
            <div className="space-y-4 text-center">
              <div className="text-5xl">✉️</div>
              <div>
                <h3 className="mb-1 text-lg font-bold text-foreground">Verification Sent</h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  We sent a verification email to <strong>{email}</strong>
                </p>
                <p className="mb-6 text-xs text-muted-foreground">
                  In a real application, you would click the link in the email. For this demo, click the button below.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSimulateEmailVerification}
                className="w-full px-4 py-2.5 bg-[#b91c1c] text-white rounded-lg font-medium text-sm hover:bg-[#a01818] transition-colors"
              >
                Simulate Email Link
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="w-full rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Back to Sign Up
              </button>
            </div>
          ) : (
            <form onSubmit={mode === "login" ? handleLogin : handleSignup} className="space-y-4">
              {message && (
                <div className="rounded-lg border border-[#1e3a5f] bg-[#111827] p-3 signin-stagger-message">
                  <p className="text-xs font-medium text-[#93c5fd]">{message}</p>
                </div>
              )}

              <div className="signin-stagger-field1">
                <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-muted-foreground">
                  Email <span className="text-[#b91c1c]">*</span>
                </label>
                <input
                  id="auth-email"
                  ref={emailRef}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (emailError) setEmailError("")
                  }}
                  onBlur={() => {
                    if (email.trim()) validateEmail(email)
                  }}
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-[#b91c1c] focus:outline-none"
                  disabled={loading}
                  autoComplete="email"
                />
                {emailError && <p className="mt-1 text-xs font-medium text-red-400">{emailError}</p>}
              </div>

              <div className="signin-stagger-field2">
                <label htmlFor="auth-password" className="mb-1.5 block text-sm font-semibold text-muted-foreground">
                  Password <span className="text-[#b91c1c]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full rounded-lg border border-border bg-secondary py-2 pl-3 pr-10 text-sm text-foreground focus:ring-2 focus:ring-[#b91c1c] focus:outline-none"
                    disabled={loading}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {mode === "signup" && <p className="mt-1 text-xs text-muted-foreground">Minimum 6 characters</p>}
              </div>

              {error && (
                <div key={error} className={cn("signin-form-error", "signin-form-error--show")}>
                  <p className="text-xs font-medium text-[#fca5a5]">{error}</p>
                </div>
              )}

              <div className="signin-stagger-captcha">
                <p className="mb-2 text-sm font-semibold text-muted-foreground">
                  Human Verification <span className="text-[#b91c1c]">*</span>
                </p>
                <SliderVerification onVerified={() => setIsVerified(true)} onReset={() => setIsVerified(false)} />
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="submit"
                  disabled={!isVerified || loading}
                  className={cn(
                    "signin-stagger-submit w-full px-4 py-2.5 rounded-lg font-medium text-sm transition-all",
                    loading && "signin-submit-loading"
                  )}
                  style={{
                    background: isVerified && !loading ? "#b91c1c" : "#1f1f1f",
                    color: isVerified && !loading ? "#fff" : "#3a3a3a",
                    cursor: isVerified && !loading ? "pointer" : "not-allowed",
                  }}
                >
                  {loading
                    ? mode === "login"
                      ? "Signing in..."
                      : "Processing..."
                    : mode === "login"
                      ? "Sign In"
                      : "Create Account"}
                </button>

                <button
                  type="button"
                  onClick={() => setMode(mode === "login" ? "signup" : "login")}
                  className="signin-stagger-link w-full rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {mode === "login" ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
