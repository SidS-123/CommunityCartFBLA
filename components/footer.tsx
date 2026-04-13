"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"

const footerLinks = {
  Product: ["Features", "Pricing", "Changelog", "Roadmap", "API"],
  Resources: ["Documentation", "Guides", "Blog", "Community", "Templates"],
  Company: ["About", "Careers", "Press", "Partners", "Contact"],
  Legal: ["Privacy", "Terms", "Security", "Cookies", "Licenses"],
}

export function Footer() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })

  return (
    <footer ref={ref} className="border-t border-[#1f1f1f] bg-[#0a0a0a]">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 gap-8 md:grid-cols-5"
        >
          <div className="col-span-2 md:col-span-1">
            <a href="#" className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card">
                <span className="text-sm font-bold text-foreground">C</span>
              </div>
              <span className="font-semibold text-foreground">
                Community<span className="text-[#b91c1c]">Cart</span>
              </span>
            </a>
            <p className="mb-4 text-sm text-[#555555]">Discover and support local businesses in your community.</p>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 pulse-glow" />
              <span className="text-xs text-muted-foreground">All Systems Operational</span>
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="mb-4 text-xs font-semibold tracking-wider text-[#555555] uppercase">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground transition-colors hover:text-[#b91c1c]"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-[#1f1f1f] pt-8 sm:flex-row"
        >
          <p className="text-sm text-[#555555]">&copy; {new Date().getFullYear()} CommunityCart. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-[#b91c1c]">
              Twitter
            </a>
            <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-[#b91c1c]">
              GitHub
            </a>
            <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-[#b91c1c]">
              Discord
            </a>
          </div>
        </motion.div>
      </div>
    </footer>
  )
}
