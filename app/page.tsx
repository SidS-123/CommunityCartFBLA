"use client"

import { useState, useMemo, useEffect, useRef, useCallback } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Star, MapPin, ChevronDown, MessageSquare, ChevronRight, Lock, Heart, BookMarked, ArrowUp, ArrowDown, TrendingUp, Users, Clock, FileText } from "lucide-react"
import { businesses, type Category, type Review } from "@/lib/data"
import { ReviewFormDialog } from "@/components/review-form-dialog"
import { useAuth } from "@/hooks/use-auth"
import { useBookmarks } from "@/hooks/use-bookmarks"
import { AuthModal } from "@/components/auth-modal"
import { cn } from "@/lib/utils"
import { UserProfileDropdown } from "@/components/user-profile-dropdown"
import { BusinessSpotlightModal } from "@/components/business-spotlight-modal"
import { BookmarksDrawer } from "@/components/bookmarks-drawer"
import { ReportModal } from "@/components/report-modal"
import LandingPage from "@/components/LandingPage"

type SortOption = "alphabetical-asc" | "alphabetical-desc" | "rating" | "popular" | "newest"

const CATEGORIES: (Category | "All")[] = [
  "All",
  "Food",
  "Retail",
  "Services",
  "Entertainment",
  "Home Services",
  "Apparel and Care",
  "Professional Services",
  "Healthcare",
  "Travel and Hospitality",
  "Specialty Services",
]
const CATEGORY_COLORS: Record<Category, string> = {
  Food: "bg-orange-950/50 text-orange-200 border border-orange-900/40",
  Retail: "bg-blue-950/50 text-blue-200 border border-blue-900/40",
  Services: "bg-purple-950/50 text-purple-200 border border-purple-900/40",
  Entertainment: "bg-pink-950/50 text-pink-200 border border-pink-900/40",
  "Home Services": "bg-green-950/50 text-green-200 border border-green-900/40",
  "Apparel and Care": "bg-rose-950/50 text-rose-200 border border-rose-900/40",
  "Professional Services": "bg-indigo-950/50 text-indigo-200 border border-indigo-900/40",
  Healthcare: "bg-teal-950/50 text-teal-200 border border-teal-900/40",
  "Travel and Hospitality": "bg-sky-950/50 text-sky-200 border border-sky-900/40",
  "Specialty Services": "bg-amber-950/50 text-amber-200 border border-amber-900/40",
}

export default function Home() {
  const { isLoggedIn, isLoading, logout, isVerified, user } = useAuth()
  const { bookmarks, isBookmarked, toggleBookmark, clearBookmarks } = useBookmarks(user?.id || null)
  const [showLanding, setShowLanding] = useState(true)
  const [landingRevealProduct, setLandingRevealProduct] = useState(false)

  const handleLandingScatterStart = useCallback(() => {
    setLandingRevealProduct(true)
  }, [])

  const handleLandingComplete = useCallback(() => {
    setShowLanding(false)
    setLandingRevealProduct(false)
    requestAnimationFrame(() => {
      document.getElementById("main-content")?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }, [])

  // Safety fallback: if landing callbacks don't fire, still reveal app content.
  useEffect(() => {
    if (!showLanding) return
    const revealTimer = window.setTimeout(() => {
      setLandingRevealProduct(true)
    }, 3600)
    const completeTimer = window.setTimeout(() => {
      setShowLanding(false)
      setLandingRevealProduct(false)
    }, 5200)
    return () => {
      window.clearTimeout(revealTimer)
      window.clearTimeout(completeTimer)
    }
  }, [showLanding])
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMessage, setAuthMessage] = useState("")
  const signInBtnRef = useRef<HTMLButtonElement>(null)
  const [pendingReviewBusiness, setPendingReviewBusiness] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("alphabetical-asc")
  const [reviewDialogOpen, setReviewDialogOpen] = useState<string | null>(null)
  const [businessesWithReviews, setBusinessesWithReviews] = useState(businesses)
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set())
  const [bookmarksDrawerOpen, setBookmarksDrawerOpen] = useState(false)
  const [reportModalOpen, setReportModalOpen] = useState(false)
  const [selectedBusiness, setSelectedBusiness] = useState<any | null>(null)
  const [authRefresh, setAuthRefresh] = useState(0) // Force re-render on auth change
  const [userReviews, setUserReviews] = useState<Array<{ businessId: string; user: string; comment: string; stars: number; timestamp: number }>>([])

  // Load user's own reviews for the report
  useEffect(() => {
    if (typeof window === "undefined" || !user) return
    try {
      const stored = localStorage.getItem("stl-business-reviews")
      const all = stored ? JSON.parse(stored) : []
      const username = user.email.split("@")[0]
      setUserReviews(all.filter((r: any) => r.user === username || r.email === user.email))
    } catch {
      setUserReviews([])
    }
  }, [user, authRefresh])
  const mainRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const openAuthModal = useCallback(() => {
    setAuthModalOpen(true)
  }, [])

  const handleHeaderSignInClick = useCallback(() => {
    setAuthMessage("")
    setAuthModalOpen(true)
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false)
  }, [])

  // Load reviews on mount
  useEffect(() => {
    if (typeof window === "undefined") return

    const loadAllReviews = () => {
      try {
        const stored = localStorage.getItem("stl-business-reviews")
        const allStoredReviews = stored ? JSON.parse(stored) : []

        const updated = businesses.map((business) => {
          const userReviews = allStoredReviews
            .filter((r: any) => r.businessId === business.id)
            .map(({ businessId, timestamp, ...review }: any) => review)

          const combinedReviews = [...userReviews, ...business.reviews]
          const allRatings = combinedReviews.map((r) => r.stars)
          const avgRating = allRatings.length > 0
            ? Math.round((allRatings.reduce((a, b) => a + b, 0) / allRatings.length) * 10) / 10
            : business.rating

          return {
            ...business,
            reviews: combinedReviews,
            rating: avgRating,
          }
        })
        setBusinessesWithReviews(updated)
      } catch (error) {
        console.error("Error loading reviews:", error)
      }
    }

    loadAllReviews()
  }, [])

  const filteredBusinesses = useMemo(() => {
    let result = businessesWithReviews.filter((business) => {
      const query = searchQuery.toLowerCase()
      const matchesName = business.name.toLowerCase().includes(query)
      const matchesDescription = business.description?.toLowerCase().includes(query)
      const matchesProducts = business.products?.some((p) => p.name.toLowerCase().includes(query))
      const matchesServices = business.services?.some((s) => s.name.toLowerCase().includes(query))
      const matchesSearch = matchesName || matchesDescription || matchesProducts || matchesServices
      const matchesCategory = selectedCategory === "All" || business.category === selectedCategory
      return matchesSearch && matchesCategory
    })

    // Apply sorting
    if (sortBy === "alphabetical-asc") {
      result = result.sort((a, b) => a.name.localeCompare(b.name))
    } else if (sortBy === "alphabetical-desc") {
      result = result.sort((a, b) => b.name.localeCompare(a.name))
    } else if (sortBy === "rating") {
      result = result.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    } else if (sortBy === "popular") {
      result = result.sort((a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0))
    } else if (sortBy === "newest") {
      // Keep original order (order in the businesses array)
      // This maintains the order they were added to the data
    }

    return result
  }, [searchQuery, selectedCategory, sortBy, businessesWithReviews])

  // Gated review click - requires logged in AND verified
  const handleReviewClick = (businessId: string) => {
    if (!isLoggedIn || !isVerified) {
      setPendingReviewBusiness(businessId)
      setAuthMessage("Please sign in to share your experience with the community.")
      openAuthModal()
      return
    }
    setReviewDialogOpen(businessId)
  }

  // Callback after successful login - auto-open pending review
  const handleAuthSuccess = () => {
    if (pendingReviewBusiness) {
      setTimeout(() => {
        setReviewDialogOpen(pendingReviewBusiness)
        setPendingReviewBusiness(null)
      }, 300)
    }
    setAuthMessage("")
  }

  const handleReviewSubmit = (businessId: string, review: Review) => {
    try {
      const stored = localStorage.getItem("stl-business-reviews")
      const allReviews = stored ? JSON.parse(stored) : []

      const newReviewEntry = {
        ...review,
        businessId,
        timestamp: Date.now(),
        email: user?.email,
      }

      allReviews.push(newReviewEntry)
      localStorage.setItem("stl-business-reviews", JSON.stringify(allReviews))

      const updated = businessesWithReviews.map((b) => {
        if (b.id === businessId) {
          const allRatings = [...b.reviews.map((r) => r.stars), review.stars]
          const avgRating = Math.round((allRatings.reduce((a, c) => a + c, 0) / allRatings.length) * 10) / 10
          return {
            ...b,
            reviews: [review, ...b.reviews],
            rating: avgRating,
          }
        }
        return b
      })
      setBusinessesWithReviews(updated)

      // Update userReviews state for the report modal
      if (user) {
        const username = user.email.split("@")[0]
        if (review.user === username || newReviewEntry.email === user.email) {
          setUserReviews((prev) => [...prev, newReviewEntry])
        }
      }
    } catch (error) {
      console.error("Error submitting review:", error)
    }
  }

  // Auto-scroll to grid when category changes
  useEffect(() => {
    if (selectedCategory !== "All" && gridRef.current) {
      gridRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [selectedCategory])

  // Highlight search result
  useEffect(() => {
    if (searchQuery && filteredBusinesses.length > 0 && gridRef.current) {
      setTimeout(() => {
        gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 100)
    }
  }, [searchQuery, filteredBusinesses])

  // Featured businesses (top 5 by rating)
  const featuredBusinesses = useMemo(
    () => businessesWithReviews.sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 5),
    [businessesWithReviews]
  )

  // Duplicate featured businesses for seamless infinite loop
  const duplicatedFeatured = useMemo(
    () => [...featuredBusinesses, ...featuredBusinesses],
    [featuredBusinesses]
  );

  return (
    <>
      {showLanding && (
        <LandingPage
          className="z-[200]"
          onScatterStart={handleLandingScatterStart}
          onComplete={handleLandingComplete}
        />
      )}
      <div
        className={
          showLanding
            ? `fixed inset-0 z-0 flex flex-col overflow-y-auto overscroll-y-contain bg-background opacity-0 transition-opacity duration-[1200ms] ease-out ${landingRevealProduct ? "pointer-events-auto opacity-100" : "pointer-events-none"}`
            : "relative z-10 flex min-h-screen flex-col bg-background opacity-100"
        }
      >
      <div className="relative z-10 w-full bg-background shadow-[0_-10px_40px_-8px_rgba(0,0,0,0.45)]">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-[#0a0a0a]/95 backdrop-blur-md transition-[background-color,box-shadow] duration-[var(--duration-base)] [transition-timing-function:var(--ease-out-expo)]">
        <div className="px-6 py-4 lg:px-10" data-animate="fade-down">
          <div className="flex items-center gap-4">
            {/* Logo lockup */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Lucid_Realism_minimalist_photography_style_of_Minimalist_shopp_1-bBC4uvpH0D7MwdAJNAb5HwN0RbaqBy.jpg"
                alt="CommunityCart logo"
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
                priority
              />
              <h1 className="text-xl font-bold hidden sm:block">
                <span className="text-foreground">Community</span>
                <span className="text-[#b91c1c]">Cart</span>
              </h1>
            </div>
            <div className="flex-1 flex items-center rounded-full border border-border bg-secondary px-4 py-2">
              <input
                type="text"
                placeholder="Search businesses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-foreground placeholder:text-[#555555] focus:outline-none"
              />
            </div>
            {isLoading ? (
              <div className="h-8 w-8 border-2 border-border border-t-[#b91c1c] rounded-full animate-spin" />
            ) : isLoggedIn ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-2">
                  <span className="text-sm font-medium text-foreground">Welcome, {user?.email?.split("@")[0]}</span>
                </div>
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="px-4 py-2 text-[#b91c1c] border border-[#b91c1c] rounded-lg font-medium text-sm hover:bg-[#1a1a1a] transition-colors flex items-center gap-1.5"
                  title="Generate Report"
                >
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Generate Report</span>
                </button>
                {bookmarks.size > 0 && (
                  <button
                    onClick={() => setBookmarksDrawerOpen(true)}
                    className="relative p-2 hover:bg-[#222222] rounded-lg transition-colors"
                    title="View saved businesses"
                  >
                    <Heart className="h-5 w-5 text-[#b91c1c] fill-[#b91c1c]" />
                    <span className="absolute top-0 right-0 h-5 w-5 bg-[#b91c1c] text-white text-xs font-bold rounded-full flex items-center justify-center">
                      {bookmarks.size}
                    </span>
                  </button>
                )}
                <UserProfileDropdown />
                <button
                  onClick={() => {
                    logout()
                  }}
                  className="px-4 py-2 text-[#b91c1c] rounded-lg font-medium text-sm hover:bg-[#1a1a1a] transition-colors border border-[#b91c1c]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="px-4 py-2 text-[#b91c1c] border border-[#b91c1c] rounded-lg font-medium text-sm hover:bg-[#1a1a1a] transition-colors flex items-center gap-1.5"
                >
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Generate Report</span>
                </button>
                <button
                  ref={signInBtnRef}
                  type="button"
                  onClick={handleHeaderSignInClick}
                  className="px-4 py-2 bg-[#b91c1c] text-white rounded-lg font-medium text-sm hover:bg-[#a01818] transition-colors"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="w-full scroll-mt-20 px-6 py-8 lg:px-10" ref={mainRef}>
        {/* Today's Featured Picks - Glassmorphism with infinite CSS marquee */}
        <div
          id="visuals"
          data-animate="fade-up"
          className="mb-12 scroll-mt-24 rounded-2xl border border-border p-6"
          style={{
            background: "rgba(17, 17, 17, 0.75)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            overflow: "hidden",
          }}
        >
          <h2 className="text-lg font-bold text-foreground mb-4">Today's Featured Picks</h2>
          {/* Outer container: overflow hidden, no manual scroll */}
          <div
            className="relative overflow-hidden"
            style={{ pointerEvents: "none" }}
          >
            {/* Inner track: CSS animation for seamless infinite loop */}
            <div
              className="flex gap-4"
              style={{
                animation: "marquee 30s linear infinite",
                width: "max-content",
              }}
            >
              {duplicatedFeatured.map((business, index) => (
                <div
                  key={`${business.id}-${index}`}
                  className="w-80 flex-shrink-0 rounded-xl border border-border bg-card p-4 transition-colors hover:border-[#3a3a3a] hover:bg-[#161616]"
                  style={{
                    boxShadow: "0 0 20px rgba(185, 28, 28, 0.1)",
                    pointerEvents: "auto",
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-foreground text-base">{business.name}</h3>
                    <span className={`px-2 py-1 text-xs font-semibold rounded ${CATEGORY_COLORS[business.category]}`}>
                      {business.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < Math.floor(business.rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-[#3a3a3a]"
                        }`}
                      />
                    ))}
                    <span className="text-xs font-semibold text-foreground">{(business.rating || 0).toFixed(1)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{business.description}</p>
                  <button
                    onClick={() => handleReviewClick(business.id)}
                    className="w-full px-3 py-1.5 border border-[#b91c1c] text-[#b91c1c] rounded-lg font-medium text-xs hover:bg-[#1a1a1a] transition-colors flex items-center justify-center gap-1.5"
                  >
                    {(!isLoggedIn || !isVerified) && <Lock className="h-3 w-3" />}
                    Review
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Bowood Farms Featured Highlight */}
        {(() => {
          const bowood = businessesWithReviews.find((b) => b.id === "022")
          if (!bowood) return null
          return (
            <div className="mb-12" data-animate="scale">
              <div className="mb-4 flex items-center gap-2">
                <div className="h-px flex-1 bg-[#1f1f1f]" />
                <span className="text-xs font-semibold uppercase tracking-widest text-[#555555] px-3">Featured Garden Destination</span>
                <div className="h-px flex-1 bg-[#1f1f1f]" />
              </div>
              <button
                onClick={() => setSelectedBusiness(bowood)}
                className="group w-full text-left relative rounded-2xl overflow-hidden border border-border hover:border-[#3a3a3a] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-600"
                style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.35)" }}
                aria-label="View Bowood Farms spotlight"
              >
                {/* Two-image layout */}
                <div className="grid grid-cols-2 h-72 sm:h-80">
                  <div className="relative overflow-hidden">
                    <Image
                      src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images.jfif-HOWuphB9EAP4gqBg6g6mWeBym67r4X.jpeg"
                      alt="Bowood Farms exterior with plants displayed along brick building"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      crossOrigin="anonymous"
                    />
                  </div>
                  <div className="relative overflow-hidden">
                    <Image
                      src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Bowood_Farms_Nursery_Shade_Area_1eee89d5-893c-4ccf-9096-ea5873ece34f_480x480-xuNNfbs8pHDl1nA7mxo0GU6Vn21CjO.webp"
                      alt="Bowood Farms nursery shade area with tiered plant shelves"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      crossOrigin="anonymous"
                    />
                  </div>
                </div>
                {/* Text overlay at bottom */}
                <div
                  className="absolute bottom-0 left-0 right-0 p-6"
                  style={{
                    background: "linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)",
                  }}
                >
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-green-300 mb-1">Retail — Garden Center</p>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white text-balance leading-tight">Bowood Farms</h3>
                      <p className="text-sm text-white/80 mt-1 max-w-md">
                        Restored warehouse turned lush urban garden center. Explore plants, artisan gifts, and expert consultations.
                      </p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-1 rounded-full border border-border bg-card/95 px-3 py-1.5 shadow backdrop-blur-sm">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-bold text-foreground">4.8</span>
                    </div>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors group-hover:bg-muted">
                    <span>View Products & Reviews</span>
                    <ChevronRight className="h-4 w-4 text-green-700" />
                  </div>
                </div>
              </button>
            </div>
          )
        })()}

        {/* Category Tabs */}
        <div className="mb-8 flex gap-2 overflow-x-auto" data-animate-stagger>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              data-animate="fade"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? "bg-[#b91c1c] text-white"
                  : "border border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Sort and Results */}
        <div
          className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
          data-animate="fade-left"
        >
          <h2 className="text-xl font-bold text-foreground">
            {selectedCategory === "All" ? "All Businesses" : selectedCategory} ({filteredBusinesses.length})
          </h2>
          <div className="w-full sm:w-auto flex items-center gap-2">
            <label className="text-sm font-medium text-muted-foreground whitespace-nowrap">Sort by:</label>
            <div className="relative flex-1 sm:flex-none">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full cursor-pointer appearance-none rounded-lg border border-border bg-secondary px-3 py-2 pr-8 text-sm text-foreground transition-colors hover:border-[#3a3a3a]"
              >
                <option value="alphabetical-asc">Alphabetical (A-Z)</option>
                <option value="alphabetical-desc">Alphabetical (Z-A)</option>
                <option value="rating">Top Rated</option>
                <option value="popular">Most Popular</option>
                <option value="newest">Newest Additions</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        </div>

        {/* Business List */}
        {filteredBusinesses.length === 0 ? (
          <div className="py-12 text-center" data-animate="fade">
            <p className="text-muted-foreground">No businesses found</p>
          </div>
        ) : (
          <motion.div
            id="projects"
            ref={gridRef}
            className="grid scroll-mt-24 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            layout
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
              mass: 0.5,
            }}
          >
            {filteredBusinesses.map((business, index) => {
              const isReviewExpanded = expandedReviews.has(business.id)

              return (
                <motion.div
                  key={business.id}
                  onClick={() => setSelectedBusiness(business)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="cursor-pointer overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-[#3a3a3a] hover:bg-[#161616]"
                  style={{
                    boxShadow: "0 0 0 1px rgba(185, 28, 28, 0)",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement
                    el.style.boxShadow = "0 0 20px rgba(185, 28, 28, 0.25), 0 4px 12px rgba(0, 0, 0, 0.5)"
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement
                    el.style.boxShadow = "0 0 0 1px rgba(185, 28, 28, 0)"
                  }}
                >
                  {/* Image Bar */}
                  <div className="relative h-36 w-full flex-shrink-0 bg-secondary">
                    {business.images && business.images.length > 0 ? (
                      <Image
                        src={business.images[0]}
                        alt={`${business.name} photo`}
                        fill
                        className="object-cover"
                        crossOrigin="anonymous"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                  <div
                  className={`w-full h-full flex items-center justify-center ${
                    business.category === "Food" ? "bg-orange-950/40"
                    : business.category === "Retail" ? "bg-emerald-950/40"
                    : business.category === "Services" ? "bg-blue-950/40"
                    : business.category === "Entertainment" ? "bg-purple-950/40"
                    : business.category === "Home Services" ? "bg-green-950/40"
                    : business.category === "Apparel and Care" ? "bg-rose-950/40"
                    : business.category === "Professional Services" ? "bg-indigo-950/40"
                    : business.category === "Healthcare" ? "bg-teal-950/40"
                    : business.category === "Travel and Hospitality" ? "bg-sky-950/40"
                    : business.category === "Specialty Services" ? "bg-amber-950/40"
                    : "bg-muted"
                  }`}
                      >
                        <span className="text-4xl font-black tracking-tighter text-muted-foreground/30 select-none">
                          {business.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    {/* Category badge overlaid on image */}
                    <span
                      className={`absolute top-2 left-2 px-2 py-0.5 text-xs font-semibold rounded shadow-sm ${
                        CATEGORY_COLORS[business.category] || "border border-border bg-secondary text-muted-foreground"
                      }`}
                    >
                      {business.category}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-bold leading-tight text-foreground">{business.name}</h3>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (!isLoggedIn) {
                          setAuthMessage("Sign in to save your favorite businesses.")
                          openAuthModal()
                          return
                        }
                        toggleBookmark(business.id)
                      }}
                      className="flex-shrink-0 rounded-lg p-2 transition-colors hover:bg-[#222222]"
                      title={isBookmarked(business.id) ? "Remove from favorites" : "Add to favorites"}
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          isBookmarked(business.id)
                            ? "fill-[#b91c1c] text-[#b91c1c]"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-3">
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.floor(business.rating || 0)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-[#3a3a3a]"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-foreground">{(business.rating || 0).toFixed(1)}</span>
                  </div>

                  {/* Description */}
                  <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">{business.description}</p>

                  {/* Address */}
                  <div className="mb-4 flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                    <span>{business.address}</span>
                  </div>

                  {/* Reviews Accordion */}
                  {business.reviews && business.reviews.length > 0 ? (
                    <div className="space-y-3 border-t border-[#1f1f1f] pt-4">
                      <button
                        onClick={() => {
                          setExpandedReviews((prev) => {
                            const next = new Set(prev)
                            if (next.has(business.id)) {
                              next.delete(business.id)
                            } else {
                              next.add(business.id)
                            }
                            return next
                          })
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-muted"
                      >
                        <h4 className="text-sm font-semibold text-foreground">
                          Reviews ({business.reviews.length})
                        </h4>
                        <ChevronRight
                          className={`h-4 w-4 text-muted-foreground transition-transform ${
                            isReviewExpanded ? "rotate-90" : ""
                          }`}
                        />
                      </button>

                      {isReviewExpanded && (
                        <div className="space-y-3 animate-in fade-in-50 duration-200">
                          {business.reviews.map((review, idx) => (
                            <div key={idx} className="rounded-lg bg-secondary p-3 text-sm">
                              <div className="mb-1 flex items-center justify-between">
                                <span className="font-medium text-foreground">{review.user}</span>
                                <div className="flex gap-0.5">
                                  {[...Array(review.stars || 0)].map((_, i) => (
                                    <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                  ))}
                                </div>
                              </div>
                              <p className="text-muted-foreground">{review.comment}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={() => handleReviewClick(business.id)}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#b91c1c] px-3 py-2 text-sm font-medium text-[#b91c1c] transition-colors hover:bg-[#1a1a1a]"
                      >
                        {(!isLoggedIn || !isVerified) && <Lock className="h-4 w-4" />}
                        <MessageSquare className="h-4 w-4" />
                        Write a Review
                      </button>
                    </div>
                  ) : (
                    <div className="border-t border-[#1f1f1f] pt-4">
                      <button
                        onClick={() => handleReviewClick(business.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#b91c1c] px-3 py-2 text-sm font-medium text-[#b91c1c] transition-colors hover:bg-[#1a1a1a]"
                      >
                        {(!isLoggedIn || !isVerified) && <Lock className="h-4 w-4" />}
                        <MessageSquare className="h-4 w-4" />
                        Be the first to review
                      </button>
                    </div>
                  )}
                  </div>{/* end card body */}
                </motion.div>
              )
            })}
          </motion.div>
        )}

        <section
          id="contact"
          data-animate="blur-in"
          className="scroll-mt-24 mt-16 border-t border-[#1f1f1f] py-12 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">Contact</h2>
          <p className="mx-auto mt-2 max-w-lg text-muted-foreground">
            For partnerships or support, use the tools above or reach out through your organization.
          </p>
        </section>
      </main>

      {/* Review Dialog */}
      <ReviewFormDialog
        isOpen={reviewDialogOpen !== null}
        onClose={() => setReviewDialogOpen(null)}
        onSubmit={(review) => {
          if (reviewDialogOpen) {
            handleReviewSubmit(reviewDialogOpen, review)
            setReviewDialogOpen(null)
          }
        }}
        businessName={businessesWithReviews.find((b) => b.id === reviewDialogOpen)?.name || "Business"}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          closeAuthModal()
          setAuthMessage("")
        }}
        onAfterClose={() => signInBtnRef.current?.focus()}
        message={authMessage}
        onSuccess={() => {
          setAuthRefresh((r) => r + 1)
          handleAuthSuccess()
        }}
      />

      {/* Business Spotlight Modal */}
      <BusinessSpotlightModal
        business={selectedBusiness}
        isOpen={selectedBusiness !== null}
        onClose={() => setSelectedBusiness(null)}
        onReviewClick={handleReviewClick}
      />

      {/* Report Modal */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        bookmarks={bookmarks}
        businesses={businessesWithReviews}
        user={user}
        userReviews={userReviews}
      />

      {/* Bookmarks Drawer */}
      <BookmarksDrawer
        isOpen={bookmarksDrawerOpen}
        onClose={() => setBookmarksDrawerOpen(false)}
        bookmarks={bookmarks}
        businesses={businessesWithReviews}
        onBusinessSelect={(business) => {
          setSelectedBusiness(business)
          setBookmarksDrawerOpen(false)
        }}
      />
      </div>
    </div>
    </>
  )
}
