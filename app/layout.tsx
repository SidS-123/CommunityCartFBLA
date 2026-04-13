import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { AnimateInViewProvider } from "@/components/animate-in-view-provider"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: "CommunityCart - Discover Local Businesses",
  description: "Support your local community by discovering and reviewing small businesses near you.",
  icons: {
    icon: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Lucid_Realism_minimalist_photography_style_of_Minimalist_shopp_1-bBC4uvpH0D7MwdAJNAb5HwN0RbaqBy.jpg",
  },
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <AnimateInViewProvider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          {children}
        </AnimateInViewProvider>
      </body>
    </html>
  )
}
