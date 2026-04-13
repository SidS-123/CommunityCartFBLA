'use client'

import { useState, useEffect } from 'react'
import { X, Star, MapPin, Sparkles, ExternalLink, Phone, ChevronLeft, ChevronRight, Tag, Percent, Gift } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Business, ProductOrService } from '@/lib/data'
import Image from 'next/image'

// Discount badge component
function DiscountBadge({ discount }: { discount: ProductOrService['discount'] }) {
  if (!discount) return null
  
  const getBadgeStyle = () => {
    switch (discount.type) {
      case 'percentage':
        return 'bg-red-500 text-white'
      case 'sale':
        return 'bg-amber-500 text-white'
      case 'special':
        return 'bg-emerald-500 text-white'
      default:
        return 'bg-zinc-700 text-zinc-100'
    }
  }

  const getIcon = () => {
    switch (discount.type) {
      case 'percentage':
        return <Percent className="h-3 w-3" />
      case 'sale':
        return <Tag className="h-3 w-3" />
      case 'special':
        return <Gift className="h-3 w-3" />
      default:
        return null
    }
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getBadgeStyle()}`}>
      {getIcon()}
      {discount.type === 'percentage' && discount.value ? `${discount.value}% OFF` : discount.label}
    </span>
  )
}

// Product/Service image carousel component
function ItemImageCarousel({ item }: { item: ProductOrService }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [imgError, setImgError] = useState<Record<number, boolean>>({})
  const images = item.images || []
  
  if (images.length === 0) return null

  const hasError = imgError[currentIndex]

  return (
    <div className="relative h-36 w-full overflow-hidden rounded-lg border border-border bg-secondary group">
      {hasError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-secondary">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
            <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-xs text-muted-foreground">{item.name}</span>
        </div>
      ) : (
        <Image
          src={images[currentIndex]}
          alt={`${item.name} image ${currentIndex + 1}`}
          fill
          className="object-cover"
          crossOrigin="anonymous"
          onError={() => setImgError((prev) => ({ ...prev, [currentIndex]: true }))}
        />
      )}
      
      {images.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setCurrentIndex((i) => (i - 1 + images.length) % images.length)
            }}
            className="absolute left-1 top-1/2 -translate-y-1/2 p-1 bg-black/50 hover:bg-black/70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-3 w-3 text-white" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setCurrentIndex((i) => (i + 1) % images.length)
            }}
            className="absolute right-1 top-1/2 -translate-y-1/2 p-1 bg-black/50 hover:bg-black/70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Next image"
          >
            <ChevronRight className="h-3 w-3 text-white" />
          </button>
          
          {/* Dots indicator */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation()
                  setCurrentIndex(i)
                }}
                className={`h-1.5 rounded-full transition-all ${i === currentIndex ? 'w-3 bg-foreground' : 'w-1.5 bg-foreground/45'}`}
                aria-label={`Go to image ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

interface BusinessSpotlightModalProps {
  business: Business | null
  isOpen: boolean
  onClose: () => void
  onReviewClick: (businessId: string) => void
}

type TabType = 'products' | 'reviews'

export function BusinessSpotlightModal({
  business,
  isOpen,
  onClose,
  onReviewClick,
}: BusinessSpotlightModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('products')
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen])

  useEffect(() => {
    setActiveImageIndex(0)
  }, [business?.id])

  if (!business || !isOpen) return null

  const images = business.images ?? []
  const hasImages = images.length > 0

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
          onClick={handleBackdropClick}
        >
          <motion.div
            key="modal"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
            style={{ boxShadow: '0 20px 60px rgba(185, 28, 28, 0.15)' }}
          >
            {hasImages && (
              <div className="relative h-64 w-full overflow-hidden rounded-t-2xl bg-secondary">
                <Image
                  src={images[activeImageIndex]}
                  alt={`${business.name} photo ${activeImageIndex + 1}`}
                  fill
                  className="object-cover"
                  crossOrigin="anonymous"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImageIndex((i) => (i - 1 + images.length) % images.length)}
                      className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full border border-border bg-card/95 p-2 shadow transition-colors hover:bg-muted"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-4 w-4 text-foreground" />
                    </button>
                    <button
                      onClick={() => setActiveImageIndex((i) => (i + 1) % images.length)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full border border-border bg-card/95 p-2 shadow transition-colors hover:bg-muted"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-4 w-4 text-foreground" />
                    </button>
                  </>
                )}

                {images.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImageIndex(i)}
                        className={`h-2 rounded-full transition-all ${i === activeImageIndex ? 'w-5 bg-foreground' : 'w-2 bg-foreground/45'}`}
                        aria-label={`Go to image ${i + 1}`}
                      />
                    ))}
                  </div>
                )}

                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 rounded-full border border-border bg-card/95 p-2 shadow transition-colors hover:bg-muted"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4 text-foreground" />
                </button>
              </div>
            )}

            <div className={`${hasImages ? '' : 'sticky top-0'} flex items-start justify-between border-b border-border bg-card p-6`}>
              <div className="flex-1">
                <div className="mb-2 flex items-center gap-2">
                  <h1 className="text-3xl font-bold text-foreground">{business.name}</h1>
                  <Sparkles className="h-5 w-5 text-[#b91c1c]" />
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="rounded border border-border bg-secondary px-2 py-1 text-xs font-medium text-muted-foreground">
                    {business.category}
                  </span>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(business.rating || 0)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-[#3a3a3a]'
                        }`}
                      />
                    ))}
                    <span className="ml-1 font-semibold text-foreground">
                      {(business.rating || 0).toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{business.address}</span>
                  {business.website && (
                    <>
                      <span className="mx-2 text-[#2a2a2a]">|</span>
                      {business.website.startsWith('http') ? (
                        <a
                          href={business.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[#b91c1c] hover:text-[#a01818] transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                          <span>Visit</span>
                        </a>
                      ) : (
                        <a
                          href={`tel:${business.website.replace('Tel: ', '')}`}
                          className="flex items-center gap-1 text-[#b91c1c] hover:text-[#a01818] transition-colors"
                        >
                          <Phone className="h-4 w-4" />
                          <span>{business.website}</span>
                        </a>
                      )}
                    </>
                  )}
                </div>
              </div>
              {!hasImages && (
                <button
                  onClick={onClose}
                  className="text-[#555555] transition-colors hover:text-foreground"
                  aria-label="Close modal"
                >
                  <X className="h-6 w-6" />
                </button>
              )}
            </div>

            <div className="border-b border-border px-6 py-4">
              <p className="leading-relaxed text-muted-foreground">{business.description}</p>
            </div>

            <div className="border-b border-border">
              <div className="flex">
                <button
                  onClick={() => setActiveTab('products')}
                  className={`flex-1 px-6 py-3 font-medium border-b-2 transition-colors ${
                    activeTab === 'products'
                      ? 'text-[#b91c1c] border-[#b91c1c]'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Products & Services
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`flex-1 px-6 py-3 font-medium border-b-2 transition-colors ${
                    activeTab === 'reviews'
                      ? 'text-[#b91c1c] border-[#b91c1c]'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Reviews ({business.reviews.length})
                </button>
              </div>
            </div>

            <div className="p-6">
              <AnimatePresence mode="wait">
                {activeTab === 'products' ? (
                  <motion.div
                    key="products"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-8"
                  >
                    {business.products && business.products.length > 0 && (
                      <div>
                        <h3 className="mb-4 text-lg font-bold text-foreground">Products</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {business.products.map((product, idx) => (
                            <div
                              key={idx}
                              className="overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-[#b91c1c] hover:bg-[#161616] hover:shadow-md"
                            >
                              <ItemImageCarousel item={product} />
                              <div className="p-3">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <span className="text-sm font-semibold leading-tight text-foreground">{product.name}</span>
                                  {product.discount && <DiscountBadge discount={product.discount} />}
                                </div>
                                {(product.price || product.originalPrice) && (
                                  <div className="flex items-center gap-2">
                                    {product.price && <span className="text-[#b91c1c] font-bold">{product.price}</span>}
                                    {product.originalPrice && (
                                      <span className="text-sm text-muted-foreground line-through">{product.originalPrice}</span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {business.services && business.services.length > 0 && (
                      <div>
                        <h3 className="mb-4 text-lg font-bold text-foreground">Services</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {business.services.map((service, idx) => (
                            <div
                              key={idx}
                              className="overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-[#b91c1c] hover:bg-[#161616] hover:shadow-md"
                            >
                              <ItemImageCarousel item={service} />
                              <div className="p-3">
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-sm font-semibold leading-tight text-foreground">{service.name}</span>
                                  {service.discount && <DiscountBadge discount={service.discount} />}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="reviews"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    {business.reviews && business.reviews.length > 0 ? (
                      business.reviews.map((review, idx) => (
                        <div key={idx} className="rounded-lg border border-border bg-secondary p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-bold text-foreground">{review.user}</span>
                            <div className="flex gap-0.5">
                              {[...Array(review.stars || 0)].map((_, i) => (
                                <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm leading-relaxed text-muted-foreground">{review.comment}</p>
                        </div>
                      ))
                    ) : (
                      <p className="py-8 text-center text-muted-foreground">No reviews yet. Be the first!</p>
                    )}
                    <button
                      onClick={() => onReviewClick(business.id)}
                      className="w-full mt-6 px-4 py-3 bg-[#b91c1c] text-white rounded-lg font-medium hover:bg-[#a01818] transition-colors"
                    >
                      Write a Review
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
