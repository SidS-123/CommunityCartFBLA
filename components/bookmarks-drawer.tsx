'use client'

import { useState } from 'react'
import { X, Heart } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Business } from '@/lib/data'

interface BookmarksDrawerProps {
  isOpen: boolean
  onClose: () => void
  bookmarks: Set<string>
  businesses: Business[]
  onBusinessSelect: (business: Business) => void
}

export function BookmarksDrawer({
  isOpen,
  onClose,
  bookmarks,
  businesses,
  onBusinessSelect,
}: BookmarksDrawerProps) {
  const bookmarkedBusinesses = businesses.filter((b) => bookmarks.has(b.id))

  const handleBusinessClick = (business: Business) => {
    onBusinessSelect(business)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{
              background: 'rgba(0, 0, 0, 0.3)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
          />

          {/* Drawer */}
          <motion.div
            key="drawer"
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-80 bg-white border-l border-slate-200 flex flex-col"
            style={{
              boxShadow: '-4px 0 12px rgba(0, 0, 0, 0.1)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Heart className="h-6 w-6 text-[#b91c1c] fill-[#b91c1c]" />
                <h2 className="text-lg font-bold text-slate-900">My Favorites</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Close bookmarks drawer"
              >
                <X className="h-5 w-5 text-slate-600" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {bookmarkedBusinesses.length > 0 ? (
                <div className="space-y-3">
                  {bookmarkedBusinesses.map((business, idx) => (
                    <motion.button
                      key={business.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => handleBusinessClick(business)}
                      className="w-full text-left p-4 rounded-lg border border-slate-200 hover:border-[#b91c1c] hover:bg-red-50 transition-all group"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-bold text-slate-900 group-hover:text-[#b91c1c] transition-colors">
                          {business.name}
                        </h3>
                        <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-700 rounded">
                          {business.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        <span className="text-sm font-semibold text-slate-600">
                          {(business.rating || 0).toFixed(1)}
                        </span>
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <div
                              key={i}
                              className={`h-2.5 w-2.5 rounded-full ${
                                i < Math.floor(business.rating || 0)
                                  ? 'bg-yellow-400'
                                  : 'bg-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-1">{business.address}</p>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full text-center"
                >
                  <Heart className="h-12 w-12 text-slate-300 mb-3 opacity-50" />
                  <p className="text-slate-500 font-medium">No favorites yet.</p>
                  <p className="text-sm text-slate-400 mt-1">Start exploring St. Louis!</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
