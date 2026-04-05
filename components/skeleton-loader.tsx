"use client"

export function SkeletonLoader() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="glass p-6 rounded-2xl space-y-4 animate-pulse">
          {/* Image skeleton */}
          <div className="w-full h-40 bg-white/5 rounded-xl" />
          
          {/* Header skeleton */}
          <div className="space-y-2">
            <div className="h-4 bg-white/5 rounded w-3/4" />
            <div className="h-3 bg-white/5 rounded w-1/2" />
          </div>

          {/* Rating skeleton */}
          <div className="flex gap-2">
            {[...Array(5)].map((_, j) => (
              <div key={j} className="h-4 w-4 bg-white/5 rounded-full" />
            ))}
          </div>

          {/* Description skeleton */}
          <div className="space-y-2">
            <div className="h-3 bg-white/5 rounded w-full" />
            <div className="h-3 bg-white/5 rounded w-4/5" />
          </div>

          {/* Button skeleton */}
          <div className="h-10 bg-white/5 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

/* Shimmer animation */
const shimmerStyle = `
  @keyframes shimmer {
    0% {
      background-position: -1000px 0;
    }
    100% {
      background-position: 1000px 0;
    }
  }
  
  .shimmer {
    animation: shimmer 2s infinite;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
    background-size: 1000px 100%;
  }
`

export function ShimmerStyle() {
  return <style dangerouslySetInnerHTML={{ __html: shimmerStyle }} />
}
