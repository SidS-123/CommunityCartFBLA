'use client'

import { useState, useEffect, useCallback } from 'react'
import { authStore, type User, type Session } from '@/lib/auth-store'

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // This hook bridges React state with the browser-based auth store, including
  // same-tab and cross-tab session updates.
  useEffect(() => {
    const loadSession = () => {
      if (typeof window !== 'undefined') {
        const storedSession = authStore.getSession()
        setSession(storedSession)
      }
    }

    loadSession()
    setIsLoading(false)

    // Storage events cover login/logout changes that happen in a different tab.
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'stl-session') {
        loadSession()
      }
    }

    // Custom events cover auth changes triggered inside the current tab.
    const handleAuthChange = (e: CustomEvent<{ session: Session | null }>) => {
      setSession(e.detail.session)
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('auth-state-changed', handleAuthChange as EventListener)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('auth-state-changed', handleAuthChange as EventListener)
    }
  }, [])

  const signup = async (email: string, password: string): Promise<User> => {
    const user = authStore.createUser(email, password)
    return user
  }

  const verifyEmail = (email: string): void => {
    authStore.verifyUser(email)
  }

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    // authStore.loginUser triggers session persistence and UI synchronization.
    const user = authStore.loginUser(email, password)
    return user
  }, [])

  const logout = useCallback((): void => {
    // Clearing the session also notifies every mounted auth consumer.
    authStore.clearSession()
  }, [])

  return {
    session,
    isLoading,
    user: session?.user || null,
    isLoggedIn: !!session,
    isVerified: session?.user?.isVerified ?? false,
    signup,
    verifyEmail,
    login,
    logout,
  }
}
