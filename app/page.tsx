import Link from "next/link"
import { Cormorant_Garamond, Great_Vibes } from "next/font/google"

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
})

const scriptFont = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
})

export default function LandingPage() {
  return (
    <main className={`relative min-h-screen overflow-hidden bg-black text-white ${displayFont.variable} ${scriptFont.variable}`}>
      <div className="landing-bg-base" />
      <div className="landing-bg-vignette" />
      <div className="landing-bg-haze" />
      <div className="landing-light landing-light-left" />
      <div className="landing-light landing-light-center" />
      <div className="landing-light landing-light-right" />
      <div className="landing-light landing-light-ambient" />

      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center">
          <div className="landing-title-wrap relative w-full max-w-[1100px]">
            <h1 className="landing-community text-center">Community</h1>
            <div className="landing-cart-wrap">
              <span className="landing-cart">Cart</span>
            </div>
          </div>

          <p className="mt-8 max-w-2xl text-center text-sm font-medium uppercase tracking-[0.45em] text-white/60 sm:text-base">
            Discover local favorites. Support neighborhood businesses.
          </p>

          <Link
            href="/marketplace"
            className="mt-12 inline-flex items-center justify-center rounded-full border border-white/20 bg-white px-8 py-3 text-sm font-semibold uppercase tracking-[0.28em] text-black transition-transform duration-300 hover:-translate-y-1 hover:bg-[#f4d7ff] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black"
          >
            Find Business
          </Link>
        </div>
      </section>
    </main>
  )
}
