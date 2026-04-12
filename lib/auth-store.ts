'use client'

export interface User {
  email: string
  password: string
  isVerified: boolean
  createdAt: string
  id: string
}

export interface Session {
  user: User
  loginTime: string
}

const USERS_KEY = 'stl-users'
const SESSION_KEY = 'stl-session'

export const authStore = {
  // User management
  getAllUsers: (): User[] => {
    if (typeof window === 'undefined') return []
    const stored = localStorage.getItem(USERS_KEY)
    return stored ? JSON.parse(stored) : []
  },

  getUserByEmail: (email: string): User | undefined => {
    const users = authStore.getAllUsers()
    return users.find((u) => u.email === email)
  },

  createUser: (email: string, password: string): User => {
    const existingUser = authStore.getUserByEmail(email)
    if (existingUser) {
      throw new Error('Account already exists with this email.')
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      password,
      isVerified: false,
      createdAt: new Date().toISOString(),
    }

    if (typeof window !== 'undefined') {
      const users = authStore.getAllUsers()
      users.push(newUser)
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
    }

    return newUser
  },

  verifyUser: (email: string): void => {
    if (typeof window === 'undefined') return
    const users = authStore.getAllUsers()
    const user = users.find((u) => u.email === email)
    if (user) {
      user.isVerified = true
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
    }
  },

  // Session management
  setSession: (user: User): void => {
    if (typeof window === 'undefined') return
    const session: Session = {
      user,
      loginTime: new Date().toISOString(),
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    // Dispatch custom event to notify all useAuth instances in this tab
    window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: { session } }))
  },

  getSession: (): Session | null => {
    if (typeof window === 'undefined') return null
    const stored = localStorage.getItem(SESSION_KEY)
    return stored ? JSON.parse(stored) : null
  },

  clearSession: (): void => {
    if (typeof window === 'undefined') return
    localStorage.removeItem(SESSION_KEY)
    // Dispatch custom event to notify all useAuth instances in this tab
    window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: { session: null } }))
  },

  loginUser: (email: string, password: string): User => {
    const user = authStore.getUserByEmail(email)
    if (!user) {
      throw new Error('Email or password is incorrect.')
    }
    if (user.password !== password) {
      throw new Error('Email or password is incorrect.')
    }
    if (!user.isVerified) {
      throw new Error('Please verify your email before logging in.')
    }
    authStore.setSession(user)
    return user
  },
}
