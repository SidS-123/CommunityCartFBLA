"use client"

import { useRef, type CSSProperties } from "react"
import { X, FileText, Star, MapPin, Bookmark, MessageSquare, User, Mail, Calendar, Globe, BarChart3, PieChartIcon } from "lucide-react"
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import type { Business } from "@/lib/data"
import type { User as AuthUser } from "@/lib/auth-store"

interface ReportModalProps {
  isOpen: boolean
  onClose: () => void
  bookmarks: Set<string>
  businesses: Business[]
  user: AuthUser | null
  userReviews: Array<{ businessId: string; user: string; comment: string; stars: number; timestamp: number }>
}

const CATEGORY_COLORS: Record<string, string> = {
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

const CHART_TOOLTIP_STYLE: CSSProperties = {
  backgroundColor: "#111111",
  border: "1px solid #2a2a2a",
  borderRadius: "8px",
  fontSize: "12px",
  color: "#f0f0f0",
}

const CHART_COLORS: Record<string, string> = {
  Food: "#f97316",
  Retail: "#3b82f6",
  Services: "#a855f7",
  Entertainment: "#ec4899",
  "Home Services": "#22c55e",
  "Apparel and Care": "#f43f5e",
  "Professional Services": "#6366f1",
  Healthcare: "#14b8a6",
  "Travel and Hospitality": "#0ea5e9",
  "Specialty Services": "#f59e0b",
  Other: "#64748b",
}

const RATING_COLORS = ["#ef4444", "#f97316", "#eab308", "#84cc16", "#22c55e"]

export function ReportModal({ isOpen, onClose, bookmarks, businesses, user, userReviews }: ReportModalProps) {
  const reportRef = useRef<HTMLDivElement>(null)

  if (!isOpen) return null

  const bookmarkedBusinesses = businesses.filter((b) => bookmarks.has(b.id))
  const generatedAt = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

  // Group user reviews by business
  const reviewsByBusiness = userReviews.reduce<Record<string, typeof userReviews>>((acc, review) => {
    if (!acc[review.businessId]) acc[review.businessId] = []
    acc[review.businessId].push(review)
    return acc
  }, {})

  // All businesses the user has reviewed
  const reviewedBusinessIds = [...new Set(userReviews.map((r) => r.businessId))]
  const reviewedBusinesses = businesses.filter((b) => reviewedBusinessIds.includes(b.id))

  const avgStars =
    userReviews.length > 0
      ? (userReviews.reduce((sum, r) => sum + r.stars, 0) / userReviews.length).toFixed(1)
      : "—"

  // Chart data: Bookmarks by category
  const bookmarksByCategoryData = Object.entries(
    bookmarkedBusinesses.reduce<Record<string, number>>((acc, b) => {
      const cat = b.category || "Other"
      acc[cat] = (acc[cat] || 0) + 1
      return acc
    }, {})
  ).map(([name, value]) => ({
    name,
    value,
    color: CHART_COLORS[name as keyof typeof CHART_COLORS] || CHART_COLORS.Other,
  }))

  // Chart data: Rating distribution (1-5 stars)
  const ratingDistribution = [1, 2, 3, 4, 5].map((stars) => ({
    rating: `${stars} Star${stars > 1 ? "s" : ""}`,
    count: userReviews.filter((r) => r.stars === stars).length,
    fill: RATING_COLORS[stars - 1],
  }))

  // Chart data: Reviews by category
  const reviewsByCategoryData = Object.entries(
    userReviews.reduce<Record<string, number>>((acc, review) => {
      const business = businesses.find((b) => b.id === review.businessId)
      const cat = business?.category || "Other"
      acc[cat] = (acc[cat] || 0) + 1
      return acc
    }, {})
  ).map(([name, count]) => ({
    name,
    count,
    fill: CHART_COLORS[name as keyof typeof CHART_COLORS] || CHART_COLORS.Other,
  }))

  const handlePrint = () => {
    window.print()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Activity Report"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border border-border bg-card shadow-2xl"
        data-animate="fade-scale"
      >
        {/* Modal Header */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#b91c1c]" />
            <h2 className="text-lg font-bold text-foreground">Activity Report</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Print
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 transition-colors hover:bg-[#222222]"
              aria-label="Close report"
            >
              <X className="h-5 w-5 text-[#555555] transition-colors hover:text-foreground" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 px-6 py-6 space-y-8" ref={reportRef}>
          {/* Report Title Banner */}
          <div className="rounded-xl bg-[#b91c1c] px-6 py-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-widest opacity-80 mb-1">CommunityCart</p>
            <h1 className="text-2xl font-bold leading-tight">User Activity Report</h1>
            <p className="text-sm opacity-75 mt-1">Generated on {generatedAt}</p>
          </div>

          {/* Profile Section */}
          <section>
            <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
              <User className="h-4 w-4 text-[#b91c1c]" />
              Profile
            </h2>
            <div className="bg-secondary rounded-xl p-4 border border-border space-y-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-[#b91c1c] flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-lg font-bold">
                        {user.email.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-foreground text-base">{user.email.split("@")[0]}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                    <div className="bg-card rounded-lg p-3 border border-border text-center">
                      <p className="text-2xl font-bold text-[#b91c1c]">{bookmarks.size}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Bookmarks</p>
                    </div>
                    <div className="bg-card rounded-lg p-3 border border-border text-center">
                      <p className="text-2xl font-bold text-[#b91c1c]">{userReviews.length}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Reviews Left</p>
                    </div>
                    <div className="bg-card rounded-lg p-3 border border-border text-center">
                      <p className="text-2xl font-bold text-[#b91c1c]">{avgStars}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Avg. Stars Given</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      Member since{" "}
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    <span
                      className={`ml-auto px-2 py-0.5 rounded-full text-xs font-semibold ${
                        user.isVerified
                          ? "border border-emerald-800 bg-emerald-950/50 text-emerald-300"
                          : "border border-amber-800 bg-amber-950/40 text-amber-200"
                      }`}
                    >
                      {user.isVerified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground text-sm">Not signed in.</p>
              )}
            </div>
          </section>

          {/* Analytics Section */}
          {(bookmarkedBusinesses.length > 0 || userReviews.length > 0) && (
            <section>
              <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#b91c1c]" />
                Analytics Overview
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bookmarks by Category - Pie Chart */}
                {bookmarksByCategoryData.length > 0 && (
                  <div className="bg-secondary rounded-xl p-4 border border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <PieChartIcon className="h-4 w-4 text-muted-foreground" />
                      <h3 className="text-sm font-semibold text-foreground">Bookmarks by Category</h3>
                    </div>
                    <div className="h-36">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={bookmarksByCategoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={36}
                            outerRadius={60}
                            paddingAngle={2}
                            dataKey="value"
                            nameKey="name"
                          >
                            {bookmarksByCategoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(value: number, name: string) => [`${value} bookmark${value !== 1 ? "s" : ""}`, name]} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    {/* Custom legend */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 justify-center">
                      {bookmarksByCategoryData.map((entry) => (
                        <div key={entry.name} className="flex items-center gap-1.5">
                          <span className="inline-block h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                          <span className="text-xs text-muted-foreground font-medium">{entry.name}</span>
                          <span className="text-xs text-muted-foreground/80">({entry.value})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rating Distribution - Bar Chart */}
                {userReviews.length > 0 && (
                  <div className="bg-secondary rounded-xl p-4 border border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="h-4 w-4 text-muted-foreground" />
                      <h3 className="text-sm font-semibold text-foreground">Your Rating Distribution</h3>
                    </div>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={ratingDistribution} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" horizontal={false} />
                          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#a0a0a0" }} />
                          <YAxis
                            dataKey="rating"
                            type="category"
                            tick={{ fontSize: 11, fill: "#a0a0a0" }}
                            width={55}
                          />
                          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(value: number) => [`${value} review${value !== 1 ? "s" : ""}`, "Count"]} />
                          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                            {ratingDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Reviews by Category - Horizontal Bar Chart */}
                {reviewsByCategoryData.length > 0 && (
                  <div className="bg-secondary rounded-xl p-4 border border-border md:col-span-2">
                    <div className="flex items-center gap-2 mb-3">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                      <h3 className="text-sm font-semibold text-foreground">Reviews by Category</h3>
                    </div>
                    <div style={{ height: `${Math.max(160, reviewsByCategoryData.length * 40)}px` }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={reviewsByCategoryData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" horizontal={false} />
                          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#a0a0a0" }} />
                          <YAxis
                            dataKey="name"
                            type="category"
                            tick={{ fontSize: 11, fill: "#a0a0a0" }}
                            width={140}
                          />
                          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(value: number) => [`${value} review${value !== 1 ? "s" : ""}`, "Count"]} />
                          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                            {reviewsByCategoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Bookmarked Businesses */}
          <section>
            <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[#b91c1c]" />
              Bookmarked Businesses
              <span className="ml-auto text-xs font-medium text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                {bookmarkedBusinesses.length} saved
              </span>
            </h2>
            {bookmarkedBusinesses.length === 0 ? (
              <div className="bg-secondary rounded-xl p-6 border border-border text-center">
                <p className="text-muted-foreground text-sm">No businesses bookmarked yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookmarkedBusinesses.map((business) => (
                  <div
                    key={business.id}
                    className="bg-secondary rounded-xl p-4 border border-border"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-foreground">{business.name}</h3>
                          <span
                            className={`px-2 py-0.5 text-xs font-semibold rounded ${
                              CATEGORY_COLORS[business.category] || "border border-border bg-secondary text-muted-foreground"
                            }`}
                          >
                            {business.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < Math.floor(business.rating || 0)
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-[#3a3a3a]"
                              }`}
                            />
                          ))}
                          <span className="text-xs font-semibold text-foreground ml-0.5">
                            {(business.rating || 0).toFixed(1)}
                          </span>
                          <span className="text-xs text-muted-foreground/80 ml-1">
                            ({business.reviews.length} review{business.reviews.length !== 1 ? "s" : ""})
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{business.description}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 flex-shrink-0" />
                        {business.address}
                      </span>
                      {business.website && (
                        <a
                          href={business.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[#b91c1c] hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Globe className="h-3 w-3 flex-shrink-0" />
                          Website
                        </a>
                      )}
                    </div>
                    {/* User's reviews for this business */}
                    {reviewsByBusiness[business.id] && reviewsByBusiness[business.id].length > 0 && (
                      <div className="mt-3 border-t border-border pt-3 space-y-2">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Your Reviews</p>
                        {reviewsByBusiness[business.id].map((review, idx) => (
                          <div key={idx} className="bg-card rounded-lg p-3 border border-border">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-foreground">{review.user}</span>
                              <div className="flex items-center gap-0.5">
                                {[...Array(review.stars)].map((_, i) => (
                                  <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                ))}
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">{review.comment}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Reviews Left */}
          <section>
            <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#b91c1c]" />
              All Reviews Left
              <span className="ml-auto text-xs font-medium text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                {userReviews.length} review{userReviews.length !== 1 ? "s" : ""}
              </span>
            </h2>
            {userReviews.length === 0 ? (
              <div className="bg-secondary rounded-xl p-6 border border-border text-center">
                <p className="text-muted-foreground text-sm">No reviews submitted yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviewedBusinesses.map((business) => {
                  const reviews = reviewsByBusiness[business.id] || []
                  if (reviews.length === 0) return null
                  return (
                    <div key={business.id} className="bg-secondary rounded-xl p-4 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <h3 className="font-bold text-foreground text-sm">{business.name}</h3>
                        <span
                          className={`px-2 py-0.5 text-xs font-semibold rounded ${
                            CATEGORY_COLORS[business.category] || "border border-border bg-secondary text-muted-foreground"
                          }`}
                        >
                          {business.category}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {reviews.map((review, idx) => (
                          <div key={idx} className="bg-card rounded-lg p-3 border border-border">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-foreground">{review.user}</span>
                              <div className="flex items-center gap-0.5">
                                {[...Array(review.stars)].map((_, i) => (
                                  <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                ))}
                                <span className="text-xs text-muted-foreground ml-1">{review.stars}/5</span>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">{review.comment}</p>
                            <p className="text-xs text-muted-foreground/80 mt-1">
                              {new Date(review.timestamp).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
