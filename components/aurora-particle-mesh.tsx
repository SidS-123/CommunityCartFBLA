"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const BG = "#000000"
const MAGENTA_RGB = { r: 255, g: 20, b: 147 }

type Hue = "magenta" | "neutral"

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  baseR: number
  hue: Hue
  phase: number
}

export type AuroraParticleMeshProps = {
  className?: string
  particleCount?: number
}

/**
 * Full-screen passive plexus: soft glowing orbs (magenta + neutral) with distance-based links.
 * Canvas only — tuned for smooth deep-space drift without pointer tracking.
 */
export function AuroraParticleMesh({
  className,
  particleCount = 52,
}: AuroraParticleMeshProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) return

    let raf = 0
    let w = 0
    let h = 0
    let dpr = 1
    const particles: Particle[] = []

    const clampDpr = () => Math.min(window.devicePixelRatio || 1, 2)

    function sizeCanvas() {
      dpr = clampDpr()
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, Math.floor(rect.width))
      h = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function spawnParticles() {
      particles.length = 0
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          baseR: 1.8 + Math.random() * 4.2,
          hue: Math.random() > 0.42 ? "magenta" : "neutral",
          phase: Math.random() * Math.PI * 2,
        })
      }
    }

    function resize() {
      sizeCanvas()
      if (w > 2 && h > 2) {
        if (particles.length === 0) spawnParticles()
        else {
          for (const p of particles) {
            p.x = Math.min(p.x, w)
            p.y = Math.min(p.y, h)
          }
        }
      }
    }

    const ro = new ResizeObserver(() => resize())
    ro.observe(canvas)
    resize()
    if (particles.length === 0 && w > 2 && h > 2) spawnParticles()

    const t0 = performance.now()

    function drawOrb(p: Particle, t: number) {
      const pulse = 1 + Math.sin(t * 0.9 + p.phase) * 0.09
      const radius = p.baseR * 3.4 * pulse
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius)

      if (p.hue === "magenta") {
        g.addColorStop(0, "rgba(255,255,255,0.92)")
        g.addColorStop(0.12, `rgba(${MAGENTA_RGB.r},${MAGENTA_RGB.g},${MAGENTA_RGB.b},0.78)`)
        g.addColorStop(0.4, `rgba(${MAGENTA_RGB.r},${MAGENTA_RGB.g},${MAGENTA_RGB.b},0.22)`)
        g.addColorStop(1, `rgba(${MAGENTA_RGB.r},${MAGENTA_RGB.g},${MAGENTA_RGB.b},0)`)
      } else {
        g.addColorStop(0, "rgba(255,255,255,0.88)")
        g.addColorStop(0.18, "rgba(210,214,228,0.42)")
        g.addColorStop(0.5, "rgba(150,156,175,0.14)")
        g.addColorStop(1, "rgba(100,105,120,0)")
      }

      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
      ctx.fill()
    }

    function frame(now: number) {
      const t = (now - t0) / 1000
      ctx.fillStyle = BG
      ctx.fillRect(0, 0, w, h)

      const linkDist = Math.min(w, h) * 0.15
      const linkSq = linkDist * linkDist

      for (const p of particles) {
        const wx = Math.sin(t * 0.38 + p.phase) * 0.12
        const wy = Math.cos(t * 0.31 + p.phase * 1.1) * 0.12
        p.x += p.vx + wx * 0.035
        p.y += p.vy + wy * 0.035

        const pad = 40
        if (p.x < -pad) p.x = w + pad
        if (p.x > w + pad) p.x = -pad
        if (p.y < -pad) p.y = h + pad
        if (p.y > h + pad) p.y = -pad
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i]
          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 > linkSq) continue
          const d = Math.sqrt(d2)
          const k = 1 - d / linkDist
          const alpha = k * 0.2
          const magentaBias = a.hue === "magenta" || b.hue === "magenta"
          if (magentaBias) {
            ctx.strokeStyle = `rgba(${MAGENTA_RGB.r},${MAGENTA_RGB.g},${MAGENTA_RGB.b},${alpha * 0.95})`
          } else {
            ctx.strokeStyle = `rgba(195,200,215,${alpha * 0.75})`
          }
          ctx.lineWidth = 0.55 + k * 0.35
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }

      for (const p of particles) drawOrb(p, t)

      raf = requestAnimationFrame(frame)
    }

    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [particleCount])

  return (
    <canvas
      ref={canvasRef}
      className={cn("block h-full w-full touch-none", className)}
      aria-hidden
    />
  )
}
