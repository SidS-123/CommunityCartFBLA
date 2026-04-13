"use client"

import { useCallback, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const STREAM_PHASE_END_MS = 2200
const EMITTER_PULSE_MS = 500
const EMITTER_GLOW_FADE_MS = 300
const EMITTER_GLOW_RADIUS = 16
const EMITTER_GLOW_ALPHA = 0.5
const SCATTER_START_MS = 3200
const SCATTER_MOVE_MS = 700
const BG_SCATTER_FADE_MS = 800
const TOTAL_MS = 4200

const EMITTER_INSET = 60

const ALPHA_THRESHOLD = 80
const SAMPLE_STEP_DESKTOP = 1.8
const SAMPLE_STEP_MOBILE = 3
const TARGET_PARTICLE_TOTAL_MIN = 4000
const TARGET_PARTICLE_TOTAL_MAX = 5000
const MOBILE_PARTICLE_CAP = 2000

const R_CORE_LO = 0.8
const R_CORE_HI = 1.2
const R_EDGE_LO = 0.5
const R_EDGE_HI = 0.8
const R_AMB_LO = 0.3
const R_AMB_HI = 0.5
const R_IN_FLIGHT_START = 0.3
const PASS3_RADIUS_BOOST = 0.2

const P1_DELAY_MAX = 600
const P2_DELAY_MIN = 300
const P2_DELAY_MAX = 1400
const P3_DELAY_MIN = 900
const P3_DELAY_MAX = 2000

const FLIGHT_DUR_MIN = 700
const FLIGHT_DUR_MAX = 1100

const SCATTER_STAGGER_MAX_MS = 200

const PATH_SAMPLES = 48
const FRAME_BUDGET_MS = 20

const TAU = Math.PI * 2

function easeOutCubic(t: number): number {
  const u = 1 - t
  return 1 - u * u * u
}

function easeInExpo(t: number): number {
  return t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, 10 * t - 10)
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v))
}

function hashSeed(): number {
  return (Math.random() * 0xffffffff) >>> 0
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type PixelKind = "community" | "cart"

function isCartInk(r: number, g: number, b: number, a: number): boolean {
  if (a <= ALPHA_THRESHOLD) return false
  return r > 100 && g < 110 && b < 110 && r > g + 25 && r > b + 25
}

function isCommunityInk(r: number, g: number, b: number, a: number): boolean {
  if (a <= ALPHA_THRESHOLD) return false
  if (isCartInk(r, g, b, a)) return false
  return r > 200 && g > 200 && b > 200
}

function quadPoint(
  ox: number,
  oy: number,
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  t: number
): { x: number; y: number } {
  const u = 1 - t
  return {
    x: u * u * ox + 2 * u * t * cx + t * t * tx,
    y: u * u * oy + 2 * u * t * cy + t * t * ty,
  }
}

type SamplePixel = {
  tx: number
  ty: number
  kind: PixelKind
  edge: boolean
  density: number
}

function sampleTextPixels(vw: number, vh: number, step: number): SamplePixel[] {
  const mc = document.createElement("canvas")
  mc.width = Math.floor(vw)
  mc.height = Math.floor(vh)
  const mctx = mc.getContext("2d", { willReadFrequently: true })
  if (!mctx) return []

  const commSize = clamp(vw * 0.095, 72, 124)
  const cartSize = clamp(vw * 0.12, 90, 152)

  mctx.fillStyle = "#000000"
  mctx.fillRect(0, 0, vw, vh)

  mctx.textAlign = "center"
  mctx.textBaseline = "middle"
  mctx.font = `900 ${commSize}px Inter, "Inter Black", "Arial Black", system-ui, sans-serif`
  mctx.fillStyle = "#FFFFFF"
  mctx.fillText("Community", vw * 0.45, vh * 0.47)

  mctx.font = `700 ${cartSize}px "Dancing Script", "Great Vibes", cursive`
  mctx.fillStyle = "#9B1B1B"
  mctx.fillText("Cart", vw * 0.68, vh * 0.56)

  const { data, width: W, height: H } = mctx.getImageData(0, 0, vw, vh)
  const raw: SamplePixel[] = []

  const alphaAt = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return 0
    const i = (Math.floor(y) * W + Math.floor(x)) * 4
    return data[i + 3]
  }

  for (let y = 0; y < H; y += step) {
    const yi = Math.floor(y)
    for (let x = 0; x < W; x += step) {
      const xi = Math.floor(x)
      const i = (yi * W + xi) * 4
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]
      if (a <= ALPHA_THRESHOLD) continue

      let kind: PixelKind | null = null
      if (isCartInk(r, g, b, a)) kind = "cart"
      else if (isCommunityInk(r, g, b, a)) kind = "community"
      if (!kind) continue

      const aL = alphaAt(xi - 1, yi)
      const aR = alphaAt(xi + 1, yi)
      const aT = alphaAt(xi, yi - 1)
      const aB = alphaAt(xi, yi + 1)
      const edge =
        aL <= ALPHA_THRESHOLD || aR <= ALPHA_THRESHOLD || aT <= ALPHA_THRESHOLD || aB <= ALPHA_THRESHOLD

      raw.push({ tx: xi + 0.5, ty: yi + 0.5, kind, edge, density: 0 })
    }
  }

  if (raw.length === 0) return []

  const cell = 6
  const grid = new Map<string, number>()
  for (const p of raw) {
    const gx = Math.floor(p.tx / cell)
    const gy = Math.floor(p.ty / cell)
    const k = `${gx},${gy}`
    grid.set(k, (grid.get(k) ?? 0) + 1)
  }
  for (const p of raw) {
    const gx = Math.floor(p.tx / cell)
    const gy = Math.floor(p.ty / cell)
    let d = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        d += grid.get(`${gx + dx},${gy + dy}`) ?? 0
      }
    }
    p.density = d
  }

  return raw
}

function shuffleSamples(arr: SamplePixel[], rng: () => number) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
}

const STRIDE = 26
const I_TX = 0
const I_TY = 1
const I_DELAY = 2
const I_DUR = 3
const I_RFULL = 4
const I_ALPHATGT = 5
const I_PASS = 6
const I_KIND = 7
const I_EDGE = 8
const I_SCSTAG = 9
const I_SCUX = 10
const I_SCUY = 11
const I_SCDIST = 12
const I_HOLDX = 13
const I_HOLDY = 14
const I_PATHOFF = 15
const I_TR0X = 16
const I_TR0Y = 17
const I_TR1X = 18
const I_TR1Y = 19

function samplePosOnPath(pathBank: Float32Array, pathOff: number, u: number): { x: number; y: number } {
  const maxIdx = PATH_SAMPLES - 1
  const f = u * maxIdx
  const i0 = Math.floor(f)
  const i1 = Math.min(maxIdx, i0 + 1)
  const t = f - i0
  const o0 = pathOff + i0 * 2
  const o1 = pathOff + i1 * 2
  const x0 = pathBank[o0]
  const y0 = pathBank[o0 + 1]
  const x1 = pathBank[o1]
  const y1 = pathBank[o1 + 1]
  return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t }
}

function buildTextParticles(
  samples: SamplePixel[],
  ox: number,
  oy: number,
  vw: number,
  vh: number,
  mobile: boolean,
  rng: () => number,
  pathBank: Float32Array
): { buf: Float32Array; n: number; lastLaunchMs: number } {
  const passes = mobile ? ([2, 3] as const) : ([1, 2, 3] as const)
  const particlesPerSample = passes.length
  const targetTotal = mobile
    ? MOBILE_PARTICLE_CAP
    : TARGET_PARTICLE_TOTAL_MIN + Math.floor(rng() * (TARGET_PARTICLE_TOTAL_MAX - TARGET_PARTICLE_TOTAL_MIN + 1))
  let cap = Math.floor(targetTotal / particlesPerSample)
  cap = Math.max(1, Math.min(cap, samples.length))

  const used = samples.slice(0, cap)

  let n = 0
  let maxDelay = 0
  const maxParticles = cap * particlesPerSample
  const buf = new Float32Array(maxParticles * STRIDE)

  const densitySorted = [...used].sort((a, b) => b.density - a.density)
  const denseCut = Math.floor(densitySorted.length * 0.3)
  const denseSet = new Set(densitySorted.slice(0, Math.max(1, denseCut)))

  for (let si = 0; si < used.length; si++) {
    const s = used[si]
    for (const pass of passes) {
      const b = n * STRIDE
      let tx = s.tx
      let ty = s.ty
      if (pass === 2) {
        tx += (rng() * 2 - 1) * 0.8
        ty += (rng() * 2 - 1) * 0.8
      } else if (pass === 3) {
        const pull = denseSet.has(s) ? 0.35 : 1
        tx += (rng() * 2 - 1) * 1.2 * pull
        ty += (rng() * 2 - 1) * 1.2 * pull
      }

      const midX = (ox + tx) * 0.5
      const midY = (oy + ty) * 0.5
      const lift = vh * (0.15 + rng() * 0.2)
      const cpx = midX + (rng() * 120 - 60)
      const cpy = midY - lift

      let delay = 0
      if (pass === 1) delay = rng() * P1_DELAY_MAX
      else if (pass === 2) delay = P2_DELAY_MIN + rng() * (P2_DELAY_MAX - P2_DELAY_MIN)
      else delay = P3_DELAY_MIN + rng() * (P3_DELAY_MAX - P3_DELAY_MIN)

      const dur = FLIGHT_DUR_MIN + rng() * (FLIGHT_DUR_MAX - FLIGHT_DUR_MIN)
      maxDelay = Math.max(maxDelay, delay)

      const isCart = s.kind === "cart"
      const edge = s.edge

      let rFull: number
      let alphaTgt: number
      if (pass === 1) {
        rFull = edge ? R_EDGE_LO + rng() * (R_EDGE_HI - R_EDGE_LO) : R_CORE_LO + rng() * (R_CORE_HI - R_CORE_LO)
        alphaTgt = 0.15 + rng() * 0.1
      } else if (pass === 2) {
        rFull = edge ? R_EDGE_LO + rng() * (R_EDGE_HI - R_EDGE_LO) : R_CORE_LO + rng() * (R_CORE_HI - R_CORE_LO)
        alphaTgt = 0.45 + rng() * 0.2
      } else {
        rFull =
          (edge ? R_EDGE_LO + rng() * (R_EDGE_HI - R_EDGE_LO) : R_CORE_LO + rng() * (R_CORE_HI - R_CORE_LO)) +
          PASS3_RADIUS_BOOST
        alphaTgt = edge ? 0.5 + rng() * 0.2 : 0.85 + rng() * 0.15
      }

      const pathOff = n * PATH_SAMPLES * 2
      buf[b + I_PATHOFF] = pathOff

      for (let k = 0; k < PATH_SAMPLES; k++) {
        const s = k / (PATH_SAMPLES - 1)
        const p = quadPoint(ox, oy, cpx, cpy, tx, ty, s)
        pathBank[pathOff + k * 2] = p.x
        pathBank[pathOff + k * 2 + 1] = p.y
      }

      buf[b + I_TX] = tx
      buf[b + I_TY] = ty
      buf[b + I_DELAY] = delay
      buf[b + I_DUR] = dur
      buf[b + I_RFULL] = rFull
      buf[b + I_ALPHATGT] = alphaTgt
      buf[b + I_PASS] = pass
      buf[b + I_KIND] = isCart ? 1 : 0
      buf[b + I_EDGE] = edge ? 1 : 0
      buf[b + I_SCSTAG] = rng() * SCATTER_STAGGER_MAX_MS
      buf[b + I_TR0X] = ox
      buf[b + I_TR0Y] = oy
      buf[b + I_TR1X] = ox
      buf[b + I_TR1Y] = oy
      buf[b + I_HOLDX] = 0
      buf[b + I_HOLDY] = 0

      n++
    }
  }

  const trim = new Float32Array(n * STRIDE)
  trim.set(buf.subarray(0, n * STRIDE))
  return { buf: trim, n, lastLaunchMs: maxDelay }
}

const BG_STRIDE = 11
const BG_X = 0
const BG_Y = 1
const BG_VX = 2
const BG_VY = 3
const BG_R = 4
const BG_A = 5
const BG_PH = 6
const BG_CORNX = 7
const BG_CORNY = 8
const BG_IX = 9
const BG_IY = 10

function buildBg(vw: number, vh: number, count: number, rng: () => number): Float32Array {
  const buf = new Float32Array(count * BG_STRIDE)
  const corners = [
    { x: 0, y: 0 },
    { x: vw, y: 0 },
    { x: 0, y: vh },
    { x: vw, y: vh },
  ]
  for (let i = 0; i < count; i++) {
    const b = i * BG_STRIDE
    buf[b + BG_X] = rng() * vw
    buf[b + BG_Y] = rng() * vh
    buf[b + BG_VX] = (rng() - 0.5) * 0.06
    buf[b + BG_VY] = (rng() - 0.5) * 0.06
    buf[b + BG_R] = R_AMB_LO + rng() * (R_AMB_HI - R_AMB_LO)
    buf[b + BG_A] = 0.06 + rng() * 0.12
    buf[b + BG_PH] = rng() * TAU
    const c = corners[Math.floor(rng() * 4)]
    buf[b + BG_CORNX] = c.x
    buf[b + BG_CORNY] = c.y
    buf[b + BG_IX] = buf[b + BG_X]
    buf[b + BG_IY] = buf[b + BG_Y]
  }
  return buf
}

export type ParticleCommunityCartCanvasProps = {
  className?: string
  onScatterStart?: () => void
  onComplete?: () => void
}

export function ParticleCommunityCartCanvas({
  className,
  onScatterStart,
  onComplete,
}: ParticleCommunityCartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const textBufRef = useRef<Float32Array | null>(null)
  const pathBankRef = useRef<Float32Array | null>(null)
  const textNRef = useRef(0)
  const lastLaunchRef = useRef(0)
  const bgBufRef = useRef<Float32Array | null>(null)
  const bgNRef = useRef(0)
  const t0Ref = useRef(0)
  const rafRef = useRef(0)
  const prevNowRef = useRef(0)
  const scatterFiredRef = useRef(false)
  const completeFiredRef = useRef(false)
  const scatterPreparedRef = useRef(false)
  const reducedRef = useRef(false)
  const emitterRef = useRef({ x: EMITTER_INSET, y: 400 })
  const onScatterStartRef = useRef(onScatterStart)
  const onCompleteRef = useRef(onComplete)
  onScatterStartRef.current = onScatterStart
  onCompleteRef.current = onComplete

  const rebuild = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const vw = window.innerWidth
    const vh = window.innerHeight
    const mobile = vw < 768
    const step = mobile ? SAMPLE_STEP_MOBILE : SAMPLE_STEP_DESKTOP
    const rng = mulberry32(hashSeed())

    const ox = EMITTER_INSET
    const oy = vh - EMITTER_INSET
    emitterRef.current = { x: ox, y: oy }

    const samples = sampleTextPixels(vw, vh, step)
    shuffleSamples(samples, rng)

    const passes = mobile ? 2 : 3
    const maxCap = Math.min(
      samples.length,
      mobile ? Math.ceil(MOBILE_PARTICLE_CAP / passes) : Math.ceil(TARGET_PARTICLE_TOTAL_MAX / passes) + 8
    )
    pathBankRef.current = new Float32Array(maxCap * passes * PATH_SAMPLES * 2)

    const { buf, n, lastLaunchMs } = buildTextParticles(
      samples,
      ox,
      oy,
      vw,
      vh,
      mobile,
      rng,
      pathBankRef.current
    )
    textBufRef.current = buf
    textNRef.current = n
    lastLaunchRef.current = lastLaunchMs

    const bgc = mobile ? 220 : 480
    bgBufRef.current = buildBg(vw, vh, bgc, rng)
    bgNRef.current = bgc

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(vw * dpr)
    canvas.height = Math.floor(vh * dpr)
    canvas.style.width = `${vw}px`
    canvas.style.height = `${vh}px`
    canvas.style.display = "block"

    t0Ref.current = performance.now()
    scatterFiredRef.current = false
    completeFiredRef.current = false
    scatterPreparedRef.current = false
    prevNowRef.current = t0Ref.current
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    let cancelled = false
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const prepareScatter = () => {
      const buf = textBufRef.current
      const pathBank = pathBankRef.current
      const n = textNRef.current
      const ox = emitterRef.current.x
      const oy = emitterRef.current.y
      if (!buf || !pathBank || n === 0) return

      const vw = window.innerWidth
      const vh = window.innerHeight
      const cx = vw * 0.5
      const cy = vh * 0.5
      const tRef = SCATTER_START_MS

      for (let i = 0; i < n; i++) {
        const b = i * STRIDE
        const delay = buf[b + I_DELAY]
        const dur = buf[b + I_DUR]
        const tx = buf[b + I_TX]
        const ty = buf[b + I_TY]
        const pathOff = buf[b + I_PATHOFF]
        const lt = tRef - delay
        let px = ox
        let py = oy
        if (lt >= dur) {
          px = tx
          py = ty
        } else if (lt > 0) {
          const u = easeOutCubic(Math.max(0, Math.min(1, lt / dur)))
          const p = samplePosOnPath(pathBank, pathOff, u)
          px = p.x
          py = p.y
        }
        buf[b + I_HOLDX] = px
        buf[b + I_HOLDY] = py

        let dx = px - cx + (Math.random() - 0.5) * vw * 0.08
        let dy = py - cy + (Math.random() - 0.5) * vh * 0.08
        const h = Math.hypot(dx, dy) || 1
        dx /= h
        dy /= h
        const jitter = (Math.random() - 0.5) * 0.85
        const jx = -dy * jitter
        const jy = dx * jitter
        dx += jx
        dy += jy
        const hn = Math.hypot(dx, dy) || 1
        buf[b + I_SCUX] = dx / hn
        buf[b + I_SCUY] = dy / hn
        buf[b + I_SCDIST] = 300 + Math.random() * 600
      }
      scatterPreparedRef.current = true
    }

    const loop = (now: number) => {
      if (cancelled) return
      const elapsed = now - t0Ref.current
      const dt = prevNowRef.current ? now - prevNowRef.current : 0
      prevNowRef.current = now
      const skipTrail = dt > FRAME_BUDGET_MS

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const vw = window.innerWidth
      const vh = window.innerHeight
      const ox = emitterRef.current.x
      const oy = emitterRef.current.y

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, vw, vh)

      const lastLaunch = lastLaunchRef.current
      const streamConeAlpha = elapsed < STREAM_PHASE_END_MS ? (1 - elapsed / STREAM_PHASE_END_MS) * 0.12 : 0
      if (streamConeAlpha > 0.002) {
        const tcx = vw * 0.52
        const tcy = vh * 0.48
        const grd = ctx.createLinearGradient(ox, oy, tcx, tcy)
        grd.addColorStop(0, `rgba(255,255,255,${streamConeAlpha})`)
        grd.addColorStop(1, "rgba(255,255,255,0)")
        ctx.strokeStyle = grd
        ctx.lineWidth = 2
        ctx.globalAlpha = 1
        ctx.beginPath()
        ctx.moveTo(ox, oy)
        ctx.lineTo(tcx, tcy)
        ctx.stroke()
      }

      const emitterFadeStart = lastLaunch
      let emitterMul = 1
      if (elapsed > emitterFadeStart) {
        emitterMul = Math.max(0, 1 - (elapsed - emitterFadeStart) / EMITTER_GLOW_FADE_MS)
      }
      if (emitterMul > 0.001 && elapsed < SCATTER_START_MS + 50) {
        const pulseT = (elapsed % EMITTER_PULSE_MS) / EMITTER_PULSE_MS
        const scale = 1 + 0.5 * (1 + Math.sin(pulseT * TAU))
        const grd = ctx.createRadialGradient(ox, oy, 0, ox, oy, EMITTER_GLOW_RADIUS * scale)
        grd.addColorStop(0, `rgba(255,255,255,${EMITTER_GLOW_ALPHA * emitterMul})`)
        grd.addColorStop(0.65, `rgba(255,255,255,${EMITTER_GLOW_ALPHA * 0.35 * emitterMul})`)
        grd.addColorStop(1, "rgba(255,255,255,0)")
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.arc(ox, oy, EMITTER_GLOW_RADIUS * scale * 2, 0, TAU)
        ctx.fill()
      }

      if (!scatterFiredRef.current && elapsed >= SCATTER_START_MS && !reducedRef.current) {
        if (!scatterPreparedRef.current) prepareScatter()
        scatterFiredRef.current = true
        onScatterStartRef.current?.()
      }

      if (!completeFiredRef.current && elapsed >= TOTAL_MS) {
        completeFiredRef.current = true
        canvas.style.display = "none"
        onCompleteRef.current?.()
      }

      const inScatter = elapsed >= SCATTER_START_MS && !reducedRef.current

      const bgb = bgBufRef.current
      const bn = bgNRef.current
      if (bgb) {
        const bgT = inScatter ? Math.min(1, (elapsed - SCATTER_START_MS) / BG_SCATTER_FADE_MS) : 0
        for (let i = 0; i < bn; i++) {
          const bb = i * BG_STRIDE
          let px = bgb[bb + BG_X]
          let py = bgb[bb + BG_Y]
          let alpha = bgb[bb + BG_A]
          if (!inScatter) {
            px += bgb[bb + BG_VX]
            py += bgb[bb + BG_VY]
            if (px < 0) px += vw
            else if (px > vw) px -= vw
            if (py < 0) py += vh
            else if (py > vh) py -= vh
            bgb[bb + BG_X] = px
            bgb[bb + BG_Y] = py
          } else {
            const sx0 = bgb[bb + BG_IX]
            const sy0 = bgb[bb + BG_IY]
            const cx = bgb[bb + BG_CORNX]
            const cy = bgb[bb + BG_CORNY]
            px = sx0 + (cx - sx0) * bgT
            py = sy0 + (cy - sy0) * bgT
            bgb[bb + BG_X] = px
            bgb[bb + BG_Y] = py
            alpha = bgb[bb + BG_A] * (1 - bgT)
          }
          if (alpha < 0.015) continue
          ctx.fillStyle = `rgba(255,255,255,${alpha})`
          ctx.beginPath()
          ctx.arc(px, py, bgb[bb + BG_R], 0, TAU)
          ctx.fill()
        }
      }

      const buf = textBufRef.current
      const pathBank = pathBankRef.current
      const n = textNRef.current
      if (!buf || !pathBank || n === 0) {
        rafRef.current = requestAnimationFrame(loop)
        return
      }

      const setKind = (k: number) => {
        ctx.fillStyle = k === 0 ? "rgba(255,255,255,1)" : "rgba(155,27,27,1)"
      }

      type DrawItem = { i: number; pass: number }
      const settled: DrawItem[] = []
      const flying: DrawItem[] = []
      for (let i = 0; i < n; i++) {
        const b = i * STRIDE
        const delay = buf[b + I_DELAY]
        const dur = buf[b + I_DUR]
        const pass = buf[b + I_PASS]
        const landed = !inScatter && elapsed >= delay + dur
        const inflight = !inScatter && elapsed >= delay && elapsed < delay + dur
        if (inScatter) continue
        if (landed) settled.push({ i, pass })
        else if (inflight) flying.push({ i, pass })
      }

      settled.sort((a, b) => a.pass - b.pass)

      const drawCore = (px: number, py: number, rad: number, alpha: number, kind: number) => {
        if (alpha < 0.012) return
        setKind(kind)
        ctx.globalAlpha = alpha
        ctx.beginPath()
        ctx.arc(px, py, rad, 0, TAU)
        ctx.fill()
        ctx.globalAlpha = 1
      }

      const drawCometTrails = (i: number, rad: number, alpha: number, kind: number) => {
        if (skipTrail || alpha < 0.012) return
        const b = i * STRIDE
        const p1x = buf[b + I_TR0X]
        const p1y = buf[b + I_TR0Y]
        const p2x = buf[b + I_TR1X]
        const p2y = buf[b + I_TR1Y]
        setKind(kind)
        ctx.globalAlpha = alpha * 0.08
        ctx.beginPath()
        ctx.arc(p2x, p2y, rad * 0.4, 0, TAU)
        ctx.fill()
        ctx.globalAlpha = alpha * 0.25
        ctx.beginPath()
        ctx.arc(p1x, p1y, rad * 0.7, 0, TAU)
        ctx.fill()
        ctx.globalAlpha = 1
      }

      for (const { i } of settled) {
        const b = i * STRIDE
        const tx = buf[b + I_TX]
        const ty = buf[b + I_TY]
        const rFull = buf[b + I_RFULL]
        const alphaTgt = buf[b + I_ALPHATGT]
        const kind = buf[b + I_KIND]
        drawCore(tx, ty, rFull, alphaTgt, kind)
      }

      for (const { i } of flying) {
        const b = i * STRIDE
        const delay = buf[b + I_DELAY]
        const dur = buf[b + I_DUR]
        const pathOff = buf[b + I_PATHOFF]
        const rFull = buf[b + I_RFULL]
        const alphaTgt = buf[b + I_ALPHATGT]
        const kind = buf[b + I_KIND]
        const lt = elapsed - delay
        const lin = Math.max(0, Math.min(1, lt / dur))
        const u = easeOutCubic(lin)
        const pos = samplePosOnPath(pathBank, pathOff, u)
        const rad = R_IN_FLIGHT_START + (rFull - R_IN_FLIGHT_START) * Math.min(1, lin / 0.7)
        let alpha = 0
        if (lin >= 0.1) alpha = alphaTgt * Math.min(1, (lin - 0.1) / 0.5)
        if (lt > dur * 0.02) drawCometTrails(i, rad, alpha, kind)
        drawCore(pos.x, pos.y, rad, alpha, kind)
        const o1x = buf[b + I_TR0X]
        const o1y = buf[b + I_TR0Y]
        buf[b + I_TR1X] = o1x
        buf[b + I_TR1Y] = o1y
        buf[b + I_TR0X] = pos.x
        buf[b + I_TR0Y] = pos.y
      }

      if (inScatter) {
        for (let i = 0; i < n; i++) {
          const b = i * STRIDE
          const hx = buf[b + I_HOLDX]
          const hy = buf[b + I_HOLDY]
          const sux = buf[b + I_SCUX]
          const suy = buf[b + I_SCUY]
          const sdist = buf[b + I_SCDIST]
          const alphaTgt = buf[b + I_ALPHATGT]
          const kind = buf[b + I_KIND]
          const rFull = buf[b + I_RFULL]
          const st = buf[b + I_SCSTAG]
          const t0 = SCATTER_START_MS + st
          const local = elapsed - t0
          if (local < 0) {
            drawCore(hx, hy, rFull, alphaTgt, kind)
            continue
          }
          const scLin = Math.min(1, local / SCATTER_MOVE_MS)
          const scE = easeInExpo(scLin)
          const px = hx + sux * sdist * scE
          const py = hy + suy * sdist * scE
          const alpha = alphaTgt * (1 - scLin)
          drawCore(px, py, rFull, alpha, kind)
        }
      }

      if (elapsed < TOTAL_MS) {
        rafRef.current = requestAnimationFrame(loop)
      }
    }

    const bootOnce = () => {
      if (cancelled) return
      rebuild()
      if (reducedRef.current) {
        t0Ref.current = performance.now() - TOTAL_MS - 10
        onScatterStartRef.current?.()
        onCompleteRef.current?.()
        if (canvasRef.current) canvasRef.current.style.display = "none"
      }
    }

    const onResize = () => {
      if (reducedRef.current) return
      const elapsed = performance.now() - t0Ref.current
      if (elapsed < TOTAL_MS + 200) return
      rebuild()
    }
    window.addEventListener("resize", onResize)

    const start = async () => {
      if (!reducedRef.current) {
        try {
          await document.fonts.load('700 152px "Dancing Script"')
        } catch {
          /* ignore */
        }
        try {
          await document.fonts.ready
        } catch {
          /* ignore */
        }
      }
      if (cancelled) return
      bootOnce()
      if (cancelled || reducedRef.current) return
      rafRef.current = requestAnimationFrame(loop)
    }
    void start()

    const fallbackComplete = window.setTimeout(() => {
      if (cancelled || completeFiredRef.current) return
      if (!scatterFiredRef.current) onScatterStartRef.current?.()
      completeFiredRef.current = true
      if (canvasRef.current) canvasRef.current.style.display = "none"
      onCompleteRef.current?.()
    }, 9000)

    return () => {
      cancelled = true
      window.clearTimeout(fallbackComplete)
      window.removeEventListener("resize", onResize)
      cancelAnimationFrame(rafRef.current)
    }
  }, [rebuild])

  return (
    <canvas
      ref={canvasRef}
      className={cn("absolute inset-0 block h-full w-full", className)}
      aria-label="Community Cart"
      role="img"
    />
  )
}
