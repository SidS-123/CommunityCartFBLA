'use client'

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
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{
              background: 'rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
          />

          <motion.div
            key="drawer"
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-50 flex w-80 flex-col border-l border-border bg-[#0d0d0d] text-foreground"
            style={{
              boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div className="flex items-center justify-between border-b border-border p-6">
              <div className="flex items-center gap-2">
                <Heart className="h-6 w-6 fill-[#b91c1c] text-[#b91c1c]" />
                <h2 className="text-lg font-bold text-foreground">My Favorites</h2>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-2 transition-colors hover:bg-[#222222]"
                aria-label="Close bookmarks drawer"
              >
                <X className="h-5 w-5 text-[#555555] hover:text-foreground" />
              </button>
            </div>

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
                      className="group w-full rounded-lg border border-border bg-card p-4 text-left transition-all hover:border-l-4 hover:border-l-[#b91c1c] hover:bg-[#161616]"
                    >
                      <div className="mb-1 flex items-start justify-between">
                        <h3 className="font-bold text-foreground transition-colors group-hover:text-[#b91c1c]">
                          {business.name}
                        </h3>
                        <span className="rounded border border-border bg-secondary px-2 py-1 text-xs font-semibold text-muted-foreground">
                          {business.category}
                        </span>
                      </div>
                      <div className="mb-2 flex items-center gap-1">
                        <span className="text-sm font-semibold text-muted-foreground">
                          {(business.rating || 0).toFixed(1)}
                        </span>
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <div
                              key={i}
                              className={`h-2.5 w-2.5 rounded-full ${
                                i < Math.floor(business.rating || 0)
                                  ? 'bg-yellow-400'
                                  : 'bg-[#2a2a2a]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="line-clamp-1 text-xs text-muted-foreground">{business.address}</p>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex h-full flex-col items-center justify-center text-center"
                >
                  <Heart className="mb-3 h-12 w-12 text-[#3a3a3a] opacity-60" />
                  <p className="font-medium text-muted-foreground">No favorites yet.</p>
                  <p className="mt-1 text-sm text-muted-foreground/80">Start exploring St. Louis!</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
