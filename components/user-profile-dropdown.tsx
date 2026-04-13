'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, LogOut, User } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'

export function UserProfileDropdown() {
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!user) return null

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-[#222222]"
      >
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="max-w-[150px] truncate font-medium text-foreground">{user.email}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-48 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-lg">
          <div className="border-b border-border px-4 py-3">
            <p className="text-xs text-muted-foreground">Logged in as</p>
            <p className="truncate text-sm font-semibold text-foreground">{user.email}</p>
          </div>
          <button
            onClick={() => {
              logout()
              setIsOpen(false)
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-[#b91c1c] transition-colors hover:bg-[#1a1a1a]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  )
}
