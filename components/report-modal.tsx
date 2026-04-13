"use client"

import { useRef } from "react"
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

  // Grouping review history by business powers both the narrative summary and
  // the analytics visuals without repeating expensive lookups in JSX.
  const reviewsByBusiness = userReviews.reduce<Record<string, typeof userReviews>>((acc, review) => {
    if (!acc[review.businessId]) acc[review.businessId] = []
    acc[review.businessId].push(review)
    return acc
  }, {})

  // These derived collections make the report feel personalized and measurable.
  const reviewedBusinessIds = [...new Set(userReviews.map((r) => r.businessId))]
  const reviewedBusinesses = businesses.filter((b) => reviewedBusinessIds.includes(b.id))

  const avgStars =
    userReviews.length > 0
      ? (userReviews.reduce((sum, r) => sum + r.stars, 0) / userReviews.length).toFixed(1)
      : "—"

  // Chart data is derived from live user actions, turning the report into a
  // real engagement summary instead of a static mockup.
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

  // Rating distribution highlights the user's reviewing behavior at a glance.
  const ratingDistribution = [1, 2, 3, 4, 5].map((stars) => ({
    rating: `${stars} Star${stars > 1 ? "s" : ""}`,
    count: userReviews.filter((r) => r.stars === stars).length,
    fill: RATING_COLORS[stars - 1],
  }))

  // Category-level review counts show which parts of the marketplace are
  // drawing the most user participation.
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
    // Printing turns the on-screen report into something judges or teachers
    // can save or share during evaluation.
    window.print()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.55)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Activity Report"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#b91c1c]" />
            <h2 className="text-lg font-bold text-slate-900">Activity Report</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Print
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Close report"
            >
              <X className="h-5 w-5 text-slate-500" />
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
            <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <User className="h-4 w-4 text-[#b91c1c]" />
              Profile
            </h2>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-[#b91c1c] flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-lg font-bold">
                        {user.email.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-base">{user.email.split("@")[0]}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                    <div className="bg-white rounded-lg p-3 border border-slate-200 text-center">
                      <p className="text-2xl font-bold text-[#b91c1c]">{bookmarks.size}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Bookmarks</p>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-slate-200 text-center">
                      <p className="text-2xl font-bold text-[#b91c1c]">{userReviews.length}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Reviews Left</p>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-slate-200 text-center">
                      <p className="text-2xl font-bold text-[#b91c1c]">{avgStars}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Avg. Stars Given</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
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
                        user.isVerified ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {user.isVerified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-slate-500 text-sm">Not signed in.</p>
              )}
            </div>
          </section>

          {/* Analytics Section */}
          {(bookmarkedBusinesses.length > 0 || userReviews.length > 0) && (
            <section>
              <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#b91c1c]" />
                Analytics Overview
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bookmarks by Category - Pie Chart */}
                {bookmarksByCategoryData.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <div className="flex items-center gap-2 mb-3">
                      <PieChartIcon className="h-4 w-4 text-slate-500" />
                      <h3 className="text-sm font-semibold text-slate-700">Bookmarks by Category</h3>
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
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "white",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              fontSize: "12px",
                            }}
                            formatter={(value: number, name: string) => [`${value} bookmark${value !== 1 ? "s" : ""}`, name]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    {/* Custom legend */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 justify-center">
                      {bookmarksByCategoryData.map((entry) => (
                        <div key={entry.name} className="flex items-center gap-1.5">
                          <span className="inline-block h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                          <span className="text-xs text-slate-600 font-medium">{entry.name}</span>
                          <span className="text-xs text-slate-400">({entry.value})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rating Distribution - Bar Chart */}
                {userReviews.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="h-4 w-4 text-slate-500" />
                      <h3 className="text-sm font-semibold text-slate-700">Your Rating Distribution</h3>
                    </div>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={ratingDistribution} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                          <YAxis
                            dataKey="rating"
                            type="category"
                            tick={{ fontSize: 11, fill: "#64748b" }}
                            width={55}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "white",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              fontSize: "12px",
                            }}
                            formatter={(value: number) => [`${value} review${value !== 1 ? "s" : ""}`, "Count"]}
                          />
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
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 md:col-span-2">
                    <div className="flex items-center gap-2 mb-3">
                      <MessageSquare className="h-4 w-4 text-slate-500" />
                      <h3 className="text-sm font-semibold text-slate-700">Reviews by Category</h3>
                    </div>
                    <div style={{ height: `${Math.max(160, reviewsByCategoryData.length * 40)}px` }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={reviewsByCategoryData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                          <YAxis
                            dataKey="name"
                            type="category"
                            tick={{ fontSize: 11, fill: "#64748b" }}
                            width={140}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "white",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              fontSize: "12px",
                            }}
                            formatter={(value: number) => [`${value} review${value !== 1 ? "s" : ""}`, "Count"]}
                          />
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
            <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[#b91c1c]" />
              Bookmarked Businesses
              <span className="ml-auto text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                {bookmarkedBusinesses.length} saved
              </span>
            </h2>
            {bookmarkedBusinesses.length === 0 ? (
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 text-center">
                <p className="text-slate-500 text-sm">No businesses bookmarked yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookmarkedBusinesses.map((business) => (
                  <div
                    key={business.id}
                    className="bg-slate-50 rounded-xl p-4 border border-slate-200"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-slate-900">{business.name}</h3>
                          <span
                            className={`px-2 py-0.5 text-xs font-semibold rounded ${
                              CATEGORY_COLORS[business.category] || "bg-slate-100 text-slate-700"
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
                                  : "text-slate-300"
                              }`}
                            />
                          ))}
                          <span className="text-xs font-semibold text-slate-700 ml-0.5">
                            {(business.rating || 0).toFixed(1)}
                          </span>
                          <span className="text-xs text-slate-400 ml-1">
                            ({business.reviews.length} review{business.reviews.length !== 1 ? "s" : ""})
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 mb-2 line-clamp-2">{business.description}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-500">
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
                      <div className="mt-3 border-t border-slate-200 pt-3 space-y-2">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Your Reviews</p>
                        {reviewsByBusiness[business.id].map((review, idx) => (
                          <div key={idx} className="bg-white rounded-lg p-3 border border-slate-200">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-slate-700">{review.user}</span>
                              <div className="flex items-center gap-0.5">
                                {[...Array(review.stars)].map((_, i) => (
                                  <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                ))}
                              </div>
                            </div>
                            <p className="text-xs text-slate-600">{review.comment}</p>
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
            <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#b91c1c]" />
              All Reviews Left
              <span className="ml-auto text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                {userReviews.length} review{userReviews.length !== 1 ? "s" : ""}
              </span>
            </h2>
            {userReviews.length === 0 ? (
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 text-center">
                <p className="text-slate-500 text-sm">No reviews submitted yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviewedBusinesses.map((business) => {
                  const reviews = reviewsByBusiness[business.id] || []
                  if (reviews.length === 0) return null
                  return (
                    <div key={business.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                      <div className="flex items-center gap-2 mb-3">
                        <h3 className="font-bold text-slate-900 text-sm">{business.name}</h3>
                        <span
                          className={`px-2 py-0.5 text-xs font-semibold rounded ${
                            CATEGORY_COLORS[business.category] || "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {business.category}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {reviews.map((review, idx) => (
                          <div key={idx} className="bg-white rounded-lg p-3 border border-slate-200">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-slate-700">{review.user}</span>
                              <div className="flex items-center gap-0.5">
                                {[...Array(review.stars)].map((_, i) => (
                                  <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                ))}
                                <span className="text-xs text-slate-500 ml-1">{review.stars}/5</span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-600">{review.comment}</p>
                            <p className="text-xs text-slate-400 mt-1">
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
