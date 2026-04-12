"use client"

import { useState, useEffect } from "react"
import { Contrast, ShoppingCart, Heart } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface TopHeaderProps {
  isLoggedIn?: boolean
  bookmarkCount?: number
  onBookmarksClick?: () => void
}

export function TopHeader({
  isLoggedIn = false,
  bookmarkCount = 0,
  onBookmarksClick,
}: TopHeaderProps) {
  const [highContrast, setHighContrast] = useState(false)
  const [logoFailed, setLogoFailed] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("high-contrast") === "true"
    setHighContrast(saved)
    if (saved) {
      document.documentElement.classList.add("high-contrast")
    }
  }, [])

  const toggleHighContrast = () => {
    const newValue = !highContrast
    setHighContrast(newValue)
    localStorage.setItem("high-contrast", String(newValue))
    
    if (newValue) {
      document.documentElement.classList.add("high-contrast")
    } else {
      document.documentElement.classList.remove("high-contrast")
    }
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20 backdrop-blur-2xl">
      <nav className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between h-16" aria-label="Main navigation">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group hover:opacity-90 transition-opacity">
          {logoFailed ? (
            <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-lg flex items-center justify-center group-hover:shadow-lg group-hover:shadow-red-600/50 transition-all duration-200">
              <ShoppingCart className="w-6 h-6 text-white" aria-hidden="true" />
            </div>
          ) : (
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Lucid_Realism_minimalist_photography_style_of_Minimalist_shopp_1-bBC4uvpH0D7MwdAJNAb5HwN0RbaqBy.jpg"
              alt="CommunityCart Official Logo"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              onError={() => setLogoFailed(true)}
              priority
            />
          )}
          <span className="text-sm font-serif font-bold text-white hidden sm:inline group-hover:text-red-300 transition-colors duration-200">
            CommunityCart
          </span>
        </Link>

        {/* Center - Navigation links */}
        <div className="hidden md:flex items-center gap-1">
          <Link
            href="/"
            className="px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200 ease-in-out"
          >
            Discover
          </Link>
          <Link
            href="/insights"
            className="px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200 ease-in-out"
          >
            Insights
          </Link>
        </div>

        {/* High contrast toggle and Bookmarks - right */}
        <div className="flex items-center gap-3">
          {/* Bookmarks Button - only show when logged in */}
          {isLoggedIn && (
            <button
              onClick={onBookmarksClick}
              className="relative p-2.5 rounded-lg transition-all duration-200 ease-in-out glass-hover text-white/70 hover:text-[#b91c1c] group"
              aria-label={`View bookmarks (${bookmarkCount})`}
            >
              <Heart className="h-5 w-5 group-hover:fill-[#b91c1c]" aria-hidden="true" />
              {bookmarkCount > 0 && (
                <span className="absolute top-1 right-1 bg-[#b91c1c] text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {bookmarkCount}
                </span>
              )}
            </button>
          )}

          <button
            onClick={toggleHighContrast}
            className={`p-2.5 rounded-lg transition-all duration-200 ease-in-out ${
              highContrast
                ? "glass border-indigo-500/50 bg-indigo-500/30 text-indigo-300"
                : "glass-hover text-white/70 hover:text-indigo-300"
            }`}
            aria-label={highContrast ? "Disable high contrast mode" : "Enable high contrast mode"}
            aria-pressed={highContrast}
          >
            <Contrast className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </header>
  )
}
