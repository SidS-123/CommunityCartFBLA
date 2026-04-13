'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { SliderVerification } from '@/components/slider-verification'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  message?: string
  onSuccess?: () => void
}

type AuthMode = 'login' | 'signup' | 'verify'

export function AuthModal({ isOpen, onClose, message, onSuccess }: AuthModalProps) {
  const { signup, verifyEmail, login } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isVerified, setIsVerified] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!email || !password) {
        throw new Error('Please fill in all fields.')
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.')
      }
      if (!isVerified) {
        throw new Error('Please complete the security verification.')
      }

      // The demo separates sign-up from verification to mirror a more realistic
      // onboarding flow and explain why reviews require verified accounts.
      await signup(email, password)
      setMode('verify')
      setIsVerified(false)
      setPassword('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!email || !password) {
        throw new Error('Please fill in all fields.')
      }
      if (!isVerified) {
        throw new Error('Please complete the security verification.')
      }

      await login(email, password)
      onClose()
      setEmail('')
      setPassword('')
      setIsVerified(false)
      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred.')
      setIsVerified(false)
    } finally {
      setLoading(false)
    }
  }

  const handleSimulateEmailVerification = () => {
    // For presentation purposes, verification is simulated locally instead of
    // relying on an external email provider.
    verifyEmail(email)
    setMode('login')
    setEmail('')
    setPassword('')
    setError('Email verified! You can now log in.')
    setTimeout(() => setError(''), 3000)
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="w-full max-w-md rounded-xl shadow-2xl overflow-hidden bg-white"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">
            {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Verify Email'}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded" aria-label="Close">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 max-h-[80vh] overflow-y-auto">
          {mode === 'verify' ? (
            <div className="space-y-4 text-center">
              <div className="text-5xl">✉️</div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Verification Sent</h3>
                <p className="text-sm text-slate-600 mb-4">
                  We sent a verification email to <strong>{email}</strong>
                </p>
                <p className="text-xs text-slate-500 mb-6">
                  In a real application, you would click the link in the email. For this demo, click the button below.
                </p>
              </div>
              <button
                onClick={handleSimulateEmailVerification}
                className="w-full px-4 py-2.5 bg-[#b91c1c] text-white rounded-lg font-medium text-sm hover:bg-[#a01818] transition-colors"
              >
                Simulate Email Link
              </button>
              <button
                onClick={() => setMode('signup')}
                className="w-full px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-50"
              >
                Back to Sign Up
              </button>
            </div>
          ) : (
            <form
              onSubmit={mode === 'login' ? handleLogin : handleSignup}
              className="space-y-4"
            >
              {/* Contextual prompts explain why auth was required at that moment. */}
              {message && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-700 font-medium">{message}</p>
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Email <span className="text-[#b91c1c]">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b91c1c] text-sm"
                  disabled={loading}
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Password <span className="text-[#b91c1c]">*</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b91c1c] text-sm"
                  disabled={loading}
                  required
                />
                {mode === 'signup' && (
                  <p className="text-xs text-slate-500 mt-1">Minimum 6 characters</p>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-xs text-[#b91c1c] font-medium">{error}</p>
                </div>
              )}

              {/* A lightweight human check reduces spammy demo submissions. */}
              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">
                  Human Verification <span className="text-[#b91c1c]">*</span>
                </p>
                <SliderVerification onVerified={() => setIsVerified(true)} onReset={() => setIsVerified(false)} />
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="submit"
                  disabled={!isVerified || loading}
                  className="w-full px-4 py-2.5 rounded-lg font-medium text-sm transition-all"
                  style={{
                    background: isVerified && !loading ? '#b91c1c' : '#cbd5e1',
                    color: isVerified && !loading ? '#fff' : '#94a3b8',
                    cursor: isVerified && !loading ? 'pointer' : 'not-allowed',
                  }}
                >
                  {loading
                    ? 'Processing...'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
                </button>

                <button
                  type="button"
                  onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                  className="w-full px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-50"
                >
                  {mode === 'login' ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
