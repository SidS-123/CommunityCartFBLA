"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Star, MapPin, ChevronDown, MessageSquare, ChevronRight, Lock, Heart, BookMarked, ArrowUp, ArrowDown, TrendingUp, Users, Clock, FileText } from "lucide-react"
import { businesses, type Category, type Review } from "@/lib/data"
import { ReviewFormDialog } from "@/components/review-form-dialog"
import { useAuth } from "@/hooks/use-auth"
import { useBookmarks } from "@/hooks/use-bookmarks"
import { AuthModal } from "@/components/auth-modal"
import { UserProfileDropdown } from "@/components/user-profile-dropdown"
import { BusinessSpotlightModal } from "@/components/business-spotlight-modal"
import { BookmarksDrawer } from "@/components/bookmarks-drawer"
import { ReportModal } from "@/components/report-modal"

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
  Food: "bg-orange-100 text-orange-800",
  Retail: "bg-blue-100 text-blue-800",
  Services: "bg-purple-100 text-purple-800",
  Entertainment: "bg-pink-100 text-pink-800",
  "Home Services": "bg-green-100 text-green-800",
  "Apparel and Care": "bg-rose-100 text-rose-800",
  "Professional Services": "bg-indigo-100 text-indigo-800",
  Healthcare: "bg-teal-100 text-teal-800",
  "Travel and Hospitality": "bg-sky-100 text-sky-800",
  "Specialty Services": "bg-amber-100 text-amber-800",
}

export default function Home() {
  // This page acts as the application shell: it coordinates auth, search,
  // filtering, bookmarking, reporting, and review submission in one place.
  const { isLoggedIn, isLoading, logout, isVerified, user } = useAuth()
  const { bookmarks, isBookmarked, toggleBookmark, clearBookmarks } = useBookmarks(user?.id || null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMessage, setAuthMessage] = useState("")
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

  // Report data is derived from the signed-in user's saved review history.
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

  // Merge seed data with user-submitted reviews persisted in localStorage so
  // the marketplace feels dynamic even without a backend service.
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

    // Sorting runs after filtering so the same result set can be explored
    // from multiple perspectives without changing the source data.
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

  // Reviews are gated so the app only accepts feedback from verified users.
  const handleReviewClick = (businessId: string) => {
    if (!isLoggedIn || !isVerified) {
      setPendingReviewBusiness(businessId)
      setAuthMessage("Please sign in to share your experience with the community.")
      setAuthModalOpen(true)
      return
    }
    setReviewDialogOpen(businessId)
  }

  // If auth interrupted a user action, return them to that action automatically.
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

      // Recalculate the visible rating immediately so the UI updates without
      // waiting for a refresh.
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

  // Guide the user toward the updated results after discovery inputs change.
  useEffect(() => {
    if (selectedCategory !== "All" && gridRef.current) {
      gridRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [selectedCategory])

  // Searching jumps back to the results grid to tighten the feedback loop.
  useEffect(() => {
    if (searchQuery && filteredBusinesses.length > 0 && gridRef.current) {
      setTimeout(() => {
        gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 100)
    }
  }, [searchQuery, filteredBusinesses])

  // The featured strip is derived from the same live dataset as the main grid.
  const featuredBusinesses = useMemo(
    () => businessesWithReviews.sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 5),
    [businessesWithReviews]
  )

  // Duplicate the list once so the marquee animation can loop seamlessly.
  const duplicatedFeatured = useMemo(
    () => [...featuredBusinesses, ...featuredBusinesses],
    [featuredBusinesses]
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header with Glassmorphism */}
      <header
        className="sticky top-0 z-50 border-b border-slate-200 w-full"
        style={{
          background: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <div className="px-6 lg:px-10 py-4">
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
              <h1 className="text-xl font-bold text-[#b91c1c] hidden sm:block">CommunityCart</h1>
            </div>
            <div className="flex-1 flex items-center bg-slate-100 rounded-full px-4 py-2">
              <input
                type="text"
                placeholder="Search businesses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-slate-900 placeholder-slate-500 focus:outline-none"
              />
            </div>
            {isLoading ? (
              <div className="h-8 w-8 border-2 border-slate-300 border-t-[#b91c1c] rounded-full animate-spin" />
            ) : isLoggedIn ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-2">
                  <span className="text-sm font-medium text-slate-700">Welcome, {user?.email?.split("@")[0]}</span>
                </div>
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="px-4 py-2 text-[#b91c1c] border border-[#b91c1c] rounded-lg font-medium text-sm hover:bg-red-50 transition-colors flex items-center gap-1.5"
                  title="Generate Report"
                >
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Generate Report</span>
                </button>
                {bookmarks.size > 0 && (
                  <button
                    onClick={() => setBookmarksDrawerOpen(true)}
                    className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors"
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
                  className="px-4 py-2 text-[#b91c1c] rounded-lg font-medium text-sm hover:bg-red-50 transition-colors border border-[#b91c1c]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="px-4 py-2 text-[#b91c1c] border border-[#b91c1c] rounded-lg font-medium text-sm hover:bg-red-50 transition-colors flex items-center gap-1.5"
                >
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Generate Report</span>
                </button>
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="px-4 py-2 bg-[#b91c1c] text-white rounded-lg font-medium text-sm hover:bg-[#a01818] transition-colors"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="w-full px-6 lg:px-10 py-8" ref={mainRef}>
        {/* Today's Featured Picks - Glassmorphism with infinite CSS marquee */}
        <div
          className="mb-12 rounded-2xl border border-slate-200 p-6"
          style={{
            background: "rgba(15, 23, 42, 0.03)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            overflow: "hidden",
          }}
        >
          <h2 className="text-lg font-bold text-slate-900 mb-4">Today's Featured Picks</h2>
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
                  className="w-80 flex-shrink-0 bg-white rounded-xl p-4 border border-slate-200"
                  style={{
                    boxShadow: "0 0 20px rgba(185, 28, 28, 0.1)",
                    pointerEvents: "auto",
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-slate-900 text-base">{business.name}</h3>
                    <span className={`px-2 py-1 text-xs font-semibold rounded ${CATEGORY_COLORS[business.category]}`}>
                      {business.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < Math.floor(business.rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-slate-300"
                        }`}
                      />
                    ))}
                    <span className="text-xs font-semibold text-slate-700">{(business.rating || 0).toFixed(1)}</span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-2">{business.description}</p>
                  <button
                    onClick={() => handleReviewClick(business.id)}
                    className="w-full px-3 py-1.5 border border-[#b91c1c] text-[#b91c1c] rounded-lg font-medium text-xs hover:bg-red-50 transition-colors flex items-center justify-center gap-1.5"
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
            <div className="mb-12">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-500 px-3">Featured Garden Destination</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>
              <button
                onClick={() => setSelectedBusiness(bowood)}
                className="group w-full text-left relative rounded-2xl overflow-hidden border border-slate-200 hover:border-green-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}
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
                    <div className="flex-shrink-0 flex items-center gap-1 bg-white/90 rounded-full px-3 py-1.5 shadow">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-bold text-slate-900">4.8</span>
                    </div>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-900 rounded-full text-sm font-semibold group-hover:bg-green-50 transition-colors">
                    <span>View Products & Reviews</span>
                    <ChevronRight className="h-4 w-4 text-green-700" />
                  </div>
                </div>
              </button>
            </div>
          )
        })()}

        {/* Category Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? "bg-[#b91c1c] text-white"
                  : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Sort and Results */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <h2 className="text-xl font-bold text-slate-900">
            {selectedCategory === "All" ? "All Businesses" : selectedCategory} ({filteredBusinesses.length})
          </h2>
          <div className="w-full sm:w-auto flex items-center gap-2">
            <label className="text-sm font-medium text-slate-700 whitespace-nowrap">Sort by:</label>
            <div className="relative flex-1 sm:flex-none">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm appearance-none pr-8 bg-white cursor-pointer hover:border-slate-400 transition-colors"
              >
                <option value="alphabetical-asc">Alphabetical (A-Z)</option>
                <option value="alphabetical-desc">Alphabetical (Z-A)</option>
                <option value="rating">Top Rated</option>
                <option value="popular">Most Popular</option>
                <option value="newest">Newest Additions</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Business List */}
        {filteredBusinesses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-600">No businesses found</p>
          </div>
        ) : (
          <motion.div
            ref={gridRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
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
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:border-slate-300 cursor-pointer"
                  style={{
                    boxShadow: "0 0 0 1px rgba(185, 28, 28, 0)",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement
                    el.style.boxShadow = "0 0 20px rgba(185, 28, 28, 0.2), 0 4px 12px rgba(0, 0, 0, 0.08)"
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement
                    el.style.boxShadow = "0 0 0 1px rgba(185, 28, 28, 0)"
                  }}
                >
                  {/* Image Bar */}
                  <div className="relative w-full h-36 bg-slate-100 flex-shrink-0">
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
                    business.category === "Food" ? "bg-orange-50"
                    : business.category === "Retail" ? "bg-emerald-50"
                    : business.category === "Services" ? "bg-blue-50"
                    : business.category === "Entertainment" ? "bg-purple-50"
                    : business.category === "Home Services" ? "bg-green-50"
                    : business.category === "Apparel and Care" ? "bg-rose-50"
                    : business.category === "Professional Services" ? "bg-indigo-50"
                    : business.category === "Healthcare" ? "bg-teal-50"
                    : business.category === "Travel and Hospitality" ? "bg-sky-50"
                    : business.category === "Specialty Services" ? "bg-amber-50"
                    : "bg-slate-50"
                  }`}
                      >
                        <span className="text-4xl opacity-20 font-black text-slate-400 tracking-tighter select-none">
                          {business.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    {/* Category badge overlaid on image */}
                    <span
                      className={`absolute top-2 left-2 px-2 py-0.5 text-xs font-semibold rounded shadow-sm ${
                        CATEGORY_COLORS[business.category] || "bg-slate-100 text-slate-700"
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
                      <h3 className="font-bold text-slate-900 text-lg leading-tight">{business.name}</h3>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (!isLoggedIn) {
                          setAuthMessage("Sign in to save your favorite businesses.")
                          setAuthModalOpen(true)
                          return
                        }
                        toggleBookmark(business.id)
                      }}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0"
                      title={isBookmarked(business.id) ? "Remove from favorites" : "Add to favorites"}
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          isBookmarked(business.id)
                            ? "fill-[#b91c1c] text-[#b91c1c]"
                            : "text-slate-400 hover:text-slate-600"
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
                              : "text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-slate-700">{(business.rating || 0).toFixed(1)}</span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-slate-600 mb-4 line-clamp-2">{business.description}</p>

                  {/* Address */}
                  <div className="flex items-start gap-2 text-sm text-slate-600 mb-4">
                    <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5 text-slate-400" />
                    <span>{business.address}</span>
                  </div>

                  {/* Reviews Accordion */}
                  {business.reviews && business.reviews.length > 0 ? (
                    <div className="border-t border-slate-200 pt-4 space-y-3">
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
                        className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        <h4 className="text-sm font-semibold text-slate-700">
                          Reviews ({business.reviews.length})
                        </h4>
                        <ChevronRight
                          className={`h-4 w-4 text-slate-600 transition-transform ${
                            isReviewExpanded ? "rotate-90" : ""
                          }`}
                        />
                      </button>

                      {isReviewExpanded && (
                        <div className="space-y-3 animate-in fade-in-50 duration-200">
                          {business.reviews.map((review, idx) => (
                            <div key={idx} className="text-sm bg-slate-50 p-3 rounded-lg">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-slate-900">{review.user}</span>
                                <div className="flex gap-0.5">
                                  {[...Array(review.stars || 0)].map((_, i) => (
                                    <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                  ))}
                                </div>
                              </div>
                              <p className="text-slate-600">{review.comment}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={() => handleReviewClick(business.id)}
                        className="w-full mt-3 px-3 py-2 border border-[#b91c1c] text-[#b91c1c] rounded-lg font-medium text-sm hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                      >
                        {(!isLoggedIn || !isVerified) && <Lock className="h-4 w-4" />}
                        <MessageSquare className="h-4 w-4" />
                        Write a Review
                      </button>
                    </div>
                  ) : (
                    <div className="border-t border-slate-200 pt-4">
                      <button
                        onClick={() => handleReviewClick(business.id)}
                        className="w-full px-3 py-2 border border-[#b91c1c] text-[#b91c1c] rounded-lg font-medium text-sm hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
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
          setAuthModalOpen(false)
          setAuthMessage("")
        }}
        message={authMessage}
        onSuccess={() => {
          console.log("[v0] Auth modal closed with success, triggering UI refresh")
          setAuthRefresh(r => r + 1)
          if (pendingReviewBusiness) {
            setPendingReviewBusiness(null)
          }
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
  )
}
