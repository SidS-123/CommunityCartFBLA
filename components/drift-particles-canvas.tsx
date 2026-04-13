"use client"

/**
 * Minimal drifting field: white + muted-red dots on canvas (rAF).
 */

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

type Particle = { x: number; y: number; vx: number; vy: number; r: number; hue: "w" | "r"; phase: number }

const COUNT = 140

function initParticles(w: number, h: number): Particle[] {
  const out: Particle[] = []
  for (let i = 0; i < COUNT; i++) {
    out.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      r: 0.6 + Math.random() * 1.8,
      hue: Math.random() > 0.82 ? "r" : "w",
      phase: Math.random() * Math.PI * 2,
    })
  }
  return out
}

type DriftParticlesCanvasProps = {
  className?: string
}

export function DriftParticlesCanvas({ className }: DriftParticlesCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef(0)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    let cancelled = false
    const ro = new ResizeObserver(() => {
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      if (w > 0 && h > 0 && particlesRef.current.length === 0) {
        particlesRef.current = initParticles(w, h)
      }
    })
    ro.observe(wrap)

    const draw = (now: number) => {
      if (cancelled) return
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const pw = Math.floor(w * dpr)
      const ph = Math.floor(h * dpr)
      if (w < 8 || h < 8) {
        rafRef.current = requestAnimationFrame(draw)
        return
      }
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw
        canvas.height = ph
        canvas.style.width = `${w}px`
        canvas.style.height = `${h}px`
        particlesRef.current = initParticles(w, h)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const t = now * 0.001
      const parts = particlesRef.current

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]!
        p.x += p.vx
        p.y += p.vy
        if (p.x < -4) p.x = w + 4
        if (p.x > w + 4) p.x = -4
        if (p.y < -4) p.y = h + 4
        if (p.y > h + 4) p.y = -4

        const shimmer = 0.65 + 0.35 * Math.sin(t * 0.9 + p.phase)
        ctx.globalAlpha = Math.min(1, Math.max(0.35, shimmer))
        if (p.hue === "r") {
          ctx.fillStyle = "rgba(185, 28, 28, 0.55)"
        } else {
          ctx.fillStyle = "rgba(255,255,255,0.85)"
        }
        const s = p.r
        ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s)
      }
      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => {
      cancelled = true
      cancelAnimationFrame(rafRef.current)
      ro.disconnect()
    }
  }, [])

  return (
    <div ref={wrapRef} className={cn("h-full w-full", className)} aria-hidden>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
