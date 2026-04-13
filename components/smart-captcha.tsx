"use client"

import { useState, useEffect, useCallback } from "react"
import { CheckCircle, ShieldCheck, RefreshCw } from "lucide-react"

interface SmartCaptchaProps {
  onVerified: () => void
  onReset?: () => void
}

interface Challenge {
  a: number
  b: number
  op: string
  answer: string
  label: string
}

function generateChallenge(): Challenge {
  const a = Math.floor(Math.random() * 9) + 1
  const b = Math.floor(Math.random() * 9) + 1
  const ops = ["+", "-"] as const
  const op = ops[Math.floor(Math.random() * ops.length)]
  const answer = op === "+" ? a + b : a - b
  return { a, b, op, answer: String(answer), label: `What is ${a} ${op} ${b}?` }
}

// Default challenge for SSR - will be replaced on client mount
const DEFAULT_CHALLENGE: Challenge = { a: 0, b: 0, op: "+", answer: "0", label: "Loading..." }

export function SmartCaptcha({ onVerified, onReset }: SmartCaptchaProps) {
  const [challenge, setChallenge] = useState<Challenge>(DEFAULT_CHALLENGE)
  const [input, setInput] = useState("")
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [attempts, setAttempts] = useState(0)
  const [mounted, setMounted] = useState(false)

  // Generate challenge only on client mount
  useEffect(() => {
    setChallenge(generateChallenge())
    setMounted(true)
  }, [])

  const refresh = useCallback(() => {
    setChallenge(generateChallenge())
    setInput("")
    setStatus("idle")
    onReset?.()
  }, [onReset])

  // Auto-check when input length matches expected answer length
  useEffect(() => {
    if (!input) return
    const expected = challenge.answer
    // Only evaluate once the user has typed enough characters
    if (input.length < expected.length && input.length < 3) return

    if (input === expected) {
      setStatus("success")
      onVerified()
    } else if (input.length >= expected.length) {
      setAttempts((n) => n + 1)
      setStatus("error")
      // Auto-refresh after error with short delay
      setTimeout(() => {
        setChallenge(generateChallenge())
        setInput("")
        setStatus("idle")
      }, 1400)
    }
  }, [input, challenge.answer, onVerified])

  // Show loading skeleton before client mount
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
        role="group"
        aria-label="Loading security verification"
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
      role="group"
      aria-label="Human verification challenge"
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

      <div className="px-5 py-4 space-y-3">
        {/* Header row */}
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
              Security Check
            </span>
          </div>
          {status !== "success" && (
            <button
              type="button"
              onClick={refresh}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2 focus:outline-none focus:ring-1 focus:ring-border rounded"
              aria-label="Refresh challenge"
            >
              New challenge
            </button>
          )}
        </div>

        {status === "success" ? (
          // Success state
          <div className="flex items-center gap-3 py-1">
            <CheckCircle className="h-6 w-6 text-green-400 flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-green-400">Verification Successful</p>
              <p className="text-xs text-muted-foreground">You may proceed</p>
            </div>
          </div>
        ) : (
          // Challenge state
          <div className="space-y-3">
            <label
              htmlFor="captcha-input"
              className="block text-sm font-medium text-foreground"
            >
              {challenge.label}
            </label>

            <div className="flex gap-2 items-center">
              <input
                id="captcha-input"
                type="text"
                inputMode="numeric"
                value={input}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9-]/g, "")
                  setInput(val)
                  if (status === "error") setStatus("idle")
                }}
                placeholder="Answer"
                maxLength={4}
                disabled={status === "success"}
                className="w-24 rounded-lg border border-border bg-secondary px-3 py-2 font-mono text-sm text-foreground placeholder:text-[#555555] transition-all focus:outline-none focus:ring-2 focus:ring-[#b91c1c]"
                style={{
                  border:
                    status === "error"
                      ? "1.5px solid #b91c1c"
                      : status === "success"
                      ? "1.5px solid #16a34a"
                      : undefined,
                }}
                aria-invalid={status === "error"}
                aria-describedby={status === "error" ? "captcha-error" : undefined}
                autoComplete="off"
              />

              {status === "error" && (
                <p
                  id="captcha-error"
                  className="text-xs font-semibold text-[#ef4444] animate-pulse"
                  role="alert"
                >
                  Bot detection triggered. Please try again.
                </p>
              )}
            </div>

            {attempts > 0 && status !== "error" && (
              <p className="text-xs text-muted-foreground">
                {attempts} failed attempt{attempts > 1 ? "s" : ""} — challenge refreshed automatically
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
