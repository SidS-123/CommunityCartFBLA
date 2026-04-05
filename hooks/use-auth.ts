'use client'

import { useState, useEffect, useCallback } from 'react'
import { authStore, type User, type Session } from '@/lib/auth-store'

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load session on mount and listen for storage changes
  useEffect(() => {
    const loadSession = () => {
      if (typeof window !== 'undefined') {
        const storedSession = authStore.getSession()
        setSession(storedSession)
      }
    }

    loadSession()
    setIsLoading(false)

    // Listen for storage changes (login/logout from other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'stl-session') {
        loadSession()
      }
    }

    // Listen for custom auth state changes (same tab)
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
    // authStore.loginUser calls setSession which dispatches the auth-state-changed event
    const user = authStore.loginUser(email, password)
    return user
  }, [])

  const logout = useCallback((): void => {
    // authStore.clearSession dispatches the auth-state-changed event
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
