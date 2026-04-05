"use client"

import { useState } from "react"
import { Copy, Check } from "lucide-react"
import type { Coupon } from "@/lib/data"

interface SpecialDealsCardProps {
  coupon: Coupon
  isClaimed: boolean
  onClaim: () => void
}

export function SpecialDealsCard({
  coupon,
  isClaimed,
  onClaim,
}: SpecialDealsCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyCoupon = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code)
      setCopied(true)
      onClaim()
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy coupon code:", err)
    }
  }

  return (
    <div className="bg-card border border-border rounded-lg p-4 hover:border-primary/50 transition-all">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1">
          <p className="font-bold text-foreground text-sm">{coupon.discount}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Expires: {coupon.expiresAt}
          </p>
        </div>
        {isClaimed && (
          <span className="px-2 py-1 bg-green-500/20 text-green-700 text-xs font-medium rounded-full whitespace-nowrap">
            Claimed
          </span>
        )}
      </div>

      <button
        onClick={handleCopyCoupon}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded font-medium text-sm hover:bg-primary/90 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${isClaimed ? "Claimed" : "Claim"} coupon: ${coupon.discount}`}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" aria-hidden="true" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" aria-hidden="true" />
            {isClaimed ? "Copy Code" : "Claim Coupon"}
          </>
        )}
      </button>

      <div className="mt-3 p-3 bg-muted/50 rounded border border-border">
        <p className="text-center text-xs text-muted-foreground">Code:</p>
        <p className="text-center text-sm font-mono font-bold text-foreground">
          {coupon.code}
        </p>
      </div>
    </div>
  )
}
