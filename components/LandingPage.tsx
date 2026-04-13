"use client"

import { useCallback, useState } from "react"
import { cn } from "@/lib/utils"
import { ParticleCommunityCartCanvas } from "@/components/particle-community-cart-canvas"

type LandingPageProps = {
  onScatterStart: () => void
  onComplete: () => void
  className?: string
}

/**
 * Full-viewport hero: black backing + particle canvas only (no HTML logo / CTA).
 * Product reveal is driven by parent via callbacks.
 */
export default function LandingPage({
  onScatterStart,
  onComplete,
  className,
}: LandingPageProps) {
  const [shellFade, setShellFade] = useState(false)

  const handleScatterStart = useCallback(() => {
    setShellFade(true)
    onScatterStart()
  }, [onScatterStart])

  return (
    <div
      className={cn(
        "fixed inset-0 z-[200] overflow-hidden transition-opacity duration-1000 ease-out",
        shellFade ? "pointer-events-none opacity-0" : "opacity-100",
        className
      )}
    >
      <div className="absolute inset-0 z-0 bg-black" aria-hidden />
      <ParticleCommunityCartCanvas
        className="absolute inset-0 z-[1] h-full w-full"
        onScatterStart={handleScatterStart}
        onComplete={onComplete}
      />
    </div>
  )
}
