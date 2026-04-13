import { cn } from "@/lib/utils"
import styles from "./community-cart-hero-logo.module.css"

type CommunityCartHeroLogoProps = {
  className?: string
  /** When false, background is transparent (e.g. over imagery). Default true. */
  solidBackground?: boolean
}

/**
 * Hero / header typographic lockup: Inter Black "Community" + Apple Garamond italic "Cart", tracked tagline.
 */
export function CommunityCartHeroLogo({
  className,
  solidBackground = true,
}: CommunityCartHeroLogoProps) {
  return (
    <div
      className={cn(
        styles.root,
        solidBackground ? styles.bgSolid : styles.bgTransparent,
        className
      )}
    >
      <span className={cn("font-sans", styles.community)}>Community</span>
      <span className={styles.cart}>Cart</span>
      <p className={cn("font-sans", styles.tagline)}>
        Stronger Communities Start Here
      </p>
    </div>
  )
}
