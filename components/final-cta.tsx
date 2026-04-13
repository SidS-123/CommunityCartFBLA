"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function FinalCTA() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section className="py-24 px-4">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-4xl mx-auto text-center"
      >
        <h2
          className="mb-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          style={{ fontFamily: "var(--font-cal-sans)" }}
        >
          Ready to ship faster?
        </h2>
        <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          Join thousands of teams already building with Apex. Start free, no credit card required.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="h-14 rounded-full bg-[#b91c1c] px-8 text-base font-medium text-white shadow-lg shadow-black/30 hover:bg-[#a01818]"
          >
            Get Started for Free
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-14 rounded-full border border-border bg-transparent px-8 text-base font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Talk to Sales
          </Button>
        </div>

        <p className="mt-8 text-sm text-[#555555]">Free forever for individuals. Team plans start at $29/month.</p>
      </motion.div>
    </section>
  )
}
