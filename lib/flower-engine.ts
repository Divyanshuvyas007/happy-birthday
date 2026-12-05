/**
 * Framework-free flower engine (used by flower-rain.tsx, flower-burst.tsx and the envelope).
 *
 * Every flower is painted once on a canvas with real-flower details:
 * curved light and shadow, fine veins, paper-like grain, translucent edges,
 * and soft shadows between overlapping petals. Movement is flat 2D only.
 */

type RGB = [number, number, number]
type Pal = { tip: RGB; mid: RGB; base: RGB }
type Sprite = { img: HTMLCanvasElement; w: number; h: number }
export type FlowerKind = "rose" | "sunflower" | "daisy" | "blossom"

const SCALE = 3
const PAD = 16
const BLACK: RGB = [28, 0, 14]
const WHITE: RGB = [255, 255, 255]

const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const rgba = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const jit = (c: RGB, amt = 9): RGB => c.map((v) => Math.max(0, Math.min(255, v + (Math.random() - 0.5) * amt * 2))) as RGB
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const mk = (tip: string, mid: string, base: string): Pal => ({ tip: hex(tip), mid: hex(mid), base: hex(base) })
const jpal = (p: Pal): Pal => ({ tip: jit(p.tip), mid: jit(p.mid), base: jit(p.base) })

// Bright colours chosen to POP in front of lavender, lilac and beige backgrounds.
const PALS = {
  red: mk("#f2415c", "#cf1236", "#6d0620"),
  coral: mk("#ffc78f", "#ff7b2e", "#d4470a"),
  fuchsia: mk("#ff9fd4", "#f2379b", "#a00d63"),
  gold: mk("#ffe45c", "#ffc400", "#e08a00"),
  white: mk("#ffffff", "#fffbf2", "#eadcc2"),
}

function newCanvas(w: number, h: number) {
  const c = document.createElement("canvas")
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

let noiseCanvas: HTMLCanvasElement | null = null
function grain(ctx: CanvasRenderingContext2D) {
  if (!noiseCanvas) {
    noiseCanvas = newCanvas(96, 96)
    const n = noiseCanvas.getContext("2d")!
    const d = n.createImageData(96, 96)
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v
      d.data[i + 3] = Math.random() * 28
    }
    n.putImageData(d, 0, 0)
  }
  return ctx.createPattern(noiseCanvas, "repeat")!
}

function petalPath(ctx: CanvasRenderingContext2D, w: number, h: number, b: number, notch: number, j: number[]) {
  const cx = w / 2
  const nw = w * 0.14
  ctx.beginPath()
  ctx.moveTo(cx + j[0], h)
  ctx.bezierCurveTo(-w * b * 0.4 + j[1], h * 0.86, -w * b + j[2], h * 0.18, cx - nw + j[3], h * 0.02)
  ctx.quadraticCurveTo(cx, h * (0.02 + notch), cx + nw + j[4], h * 0.02)
  ctx.bezierCurveTo(w * (1 + b) + j[5], h * 0.18, w * (1 + b * 0.4) + j[6], h * 0.86, cx + j[0], h)
  ctx.closePath()
}

function leafPath(ctx: CanvasRenderingContext2D, w: number, h: number, j: number[]) {
  ctx.beginPath()
  ctx.moveTo(w / 2 + j[0], h)
  ctx.bezierCurveTo(-w * 0.35 + j[1], h * 0.7, -w * 0.1 + j[2], h * 0.2, w / 2, 0)
  ctx.bezierCurveTo(w * 1.1 + j[3], h * 0.2, w * 1.35 + j[4], h * 0.7, w / 2 + j[0], h)
  ctx.closePath()
}

type PetalOpts = { b?: number; notch?: number; shadow?: number; veins?: number; leaf?: boolean; glow?: number; occl?: number }

/** One petal with curl shading, translucency, veins, grain and a soft shadow. */
function paintPetal(ctx: CanvasRenderingContext2D, w: number, h: number, p: Pal, o: PetalOpts = {}) {
  const j = Array.from({ length: 7 }, () => (Math.random() - 0.5) * w * 0.07)
  const path = () => (o.leaf ? leafPath(ctx, w, h, j) : petalPath(ctx, w, h, o.b ?? 0.05, o.notch ?? 0.1, j))
  const dark = mix(p.base, BLACK, 0.55)
  const glow = o.glow ?? 1
  const occl = o.occl ?? 0.62

  ctx.save()
  ctx.shadowColor = "rgba(45,0,22,0.42)"
  ctx.shadowBlur = o.shadow ?? 5
  ctx.shadowOffsetY = 1.5
  const g = ctx.createLinearGradient(0, h, 0, 0)
  g.addColorStop(0, rgba(p.base))
  g.addColorStop(0.5, rgba(p.mid))
  g.addColorStop(1, rgba(p.tip))
  path()
  ctx.fillStyle = g
  ctx.fill()
  ctx.restore()

  ctx.save()
  path()
  ctx.clip()
  const big = (s: CanvasGradient | CanvasPattern) => {
    ctx.fillStyle = s
    ctx.fillRect(-w, -h, w * 3, h * 3)
  }
  // curl: light on one side, shade on the other
  let lg = ctx.createLinearGradient(0, 0, w, 0)
  lg.addColorStop(0, `rgba(255,255,255,${0.32 * glow})`)
  lg.addColorStop(0.5, "rgba(255,255,255,0)")
  lg.addColorStop(1, rgba(dark, 0.3))
  big(lg)
  // darker towards the base, where the petal tucks in
  lg = ctx.createLinearGradient(0, h, 0, h * 0.3)
  lg.addColorStop(0, rgba(dark, occl))
  lg.addColorStop(1, rgba(dark, 0))
  big(lg)
  // light passing through the thin tip
  const rg = ctx.createRadialGradient(w * 0.5, h * 0.06, 0, w * 0.5, h * 0.06, h * 0.46)
  rg.addColorStop(0, rgba(mix(p.tip, WHITE, 0.6), 0.55 * glow))
  rg.addColorStop(1, rgba(WHITE, 0))
  big(rg)
  // fine veins fanning out from the base
  const nv = o.veins ?? 11
  ctx.lineWidth = 0.55
  for (let k = 0; k < nv; k++) {
    const t = nv === 1 ? 0 : (k / (nv - 1)) * 2 - 1
    ctx.strokeStyle = k % 2 ? rgba(WHITE, 0.14 * glow) : rgba(dark, 0.14)
    ctx.beginPath()
    ctx.moveTo(w / 2, h * 0.98)
    ctx.quadraticCurveTo(w / 2 + t * w * 0.25, h * 0.55, w / 2 + t * w * 0.42, h * 0.08)
    ctx.stroke()
  }
  big(grain(ctx))
  // glowing inner edge
  path()
  ctx.lineWidth = 2.4
  ctx.strokeStyle = rgba(mix(p.tip, WHITE, 0.5), 0.4 * glow)
  ctx.stroke()
  ctx.restore()

  path()
  ctx.lineWidth = 0.7
  ctx.strokeStyle = rgba(dark, 0.32)
  ctx.stroke()
}

function sheet(logical: number): { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const c = newCanvas(logical * SCALE, logical * SCALE)
  const ctx = c.getContext("2d")!
  ctx.scale(SCALE, SCALE)
  return { c, ctx }
}

function makePetal(p0: Pal, round = false): Sprite {
  const w = round ? 66 : 56
  const h = round ? 74 : 88
  const c = newCanvas((w + PAD * 2) * SCALE, (h + PAD * 2) * SCALE)
  const ctx = c.getContext("2d")!
  ctx.scale(SCALE, SCALE)
  ctx.translate(PAD, PAD)
  paintPetal(ctx, w, h, jpal(p0), { b: round ? 0.12 : 0.05, notch: round ? 0.07 : 0.1, glow: 0.6, occl: 0.5 })
  return { img: c, w: w + PAD * 2, h: h + PAD * 2 }
}

function makeBlossom(p0: Pal): Sprite {
  const S = 160
  const { c, ctx } = sheet(S)
  const cx = S / 2
  const p = jpal(p0)
  const off = rnd(0, 1)
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.translate(cx, cx)
    ctx.rotate((i / 5) * Math.PI * 2 + off + rnd(-0.06, 0.06))
    ctx.translate(-27, -65)
    paintPetal(ctx, 54, 66, p, { b: 0.13, notch: 0.17, shadow: 4, veins: 9, occl: 0.3, glow: 0.8 })
    ctx.restore()
  }
  const eye = ctx.createRadialGradient(cx, cx, 0, cx, cx, 20)
  eye.addColorStop(0, rgba(mix(p.base, BLACK, 0.2), 0.85))
  eye.addColorStop(1, rgba(p.base, 0))
  ctx.fillStyle = eye
  ctx.beginPath()
  ctx.arc(cx, cx, 20, 0, Math.PI * 2)
  ctx.fill()
  for (let i = 0; i < 16; i++) {
    const a = rnd(0, Math.PI * 2)
    const len = rnd(11, 19)
    ctx.strokeStyle = "rgba(255,214,90,0.95)"
    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(cx, cx)
    ctx.lineTo(cx + Math.cos(a) * len, cx + Math.sin(a) * len)
    ctx.stroke()
    ctx.fillStyle = i % 3 ? "#ffd23a" : "#7a2aa8"
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * len, cx + Math.sin(a) * len, 1.7, 0, Math.PI * 2)
    ctx.fill()
  }
  return { img: c, w: S, h: S }
}

function makeRose(p0: Pal): Sprite {
  const S = 168
  const { c, ctx } = sheet(S)
  const cx = S / 2
  const rings = [
    { n: 9, d: 47, w: 52, h: 48, f: 0 },
    { n: 7, d: 37, w: 46, h: 44, f: 0.22 },
    { n: 6, d: 28, w: 40, h: 38, f: 0.46 },
    { n: 5, d: 19, w: 32, h: 32, f: 0.68 },
    { n: 4, d: 10, w: 24, h: 24, f: 0.88 },
  ]
  rings.forEach((r, k) => {
    const p: Pal = {
      tip: mix(p0.tip, p0.mid, r.f),
      mid: mix(p0.mid, p0.base, r.f),
      base: mix(p0.base, BLACK, r.f * 0.6),
    }
    const off = k * 0.55 + rnd(0, 0.4)
    for (let i = 0; i < r.n; i++) {
      ctx.save()
      ctx.translate(cx, cx)
      ctx.rotate((i / r.n) * Math.PI * 2 + off + rnd(-0.1, 0.1))
      ctx.translate(0, -r.d)
      ctx.translate(-r.w / 2, -r.h * 0.62)
      paintPetal(ctx, r.w, r.h, jpal(p), { b: 0.15, notch: 0.05, shadow: 6, veins: 7, glow: 0.45 })
      ctx.restore()
    }
  })
  ctx.strokeStyle = rgba(mix(p0.base, BLACK, 0.6), 0.55)
  ctx.lineWidth = 1
  for (let k = 0; k < 3; k++) {
    ctx.beginPath()
    ctx.arc(cx, cx, 3 + k * 2.6, k * 2.1, k * 2.1 + 3.6)
    ctx.stroke()
  }
  return { img: c, w: S, h: S }
}

function makeSunflower(): Sprite {
  const S = 184
  const { c, ctx } = sheet(S)
  const cx = S / 2
  const gold = (): Pal => jpal(PALS.gold)
  for (let ring = 0; ring < 2; ring++) {
    const n = ring === 0 ? 21 : 19
    const off = rnd(0, 1)
    for (let i = 0; i < n; i++) {
      ctx.save()
      ctx.translate(cx, cx)
      ctx.rotate((i / n) * Math.PI * 2 + ring * 0.17 + off + rnd(-0.05, 0.05))
      const w = ring === 0 ? 19 : 17
      const h = ring === 0 ? rnd(60, 68) : rnd(48, 56)
      ctx.translate(-w / 2, -h - 12)
      paintPetal(ctx, w, h, gold(), { leaf: true, shadow: 3, veins: 5, glow: 0.3, occl: 0.5 })
      ctx.restore()
    }
  }
  const R = 31
  ctx.save()
  ctx.shadowColor = "rgba(0,0,0,0.5)"
  ctx.shadowBlur = 6
  const cg = ctx.createRadialGradient(cx, cx, 2, cx, cx, R)
  cg.addColorStop(0, "#4d2c0d")
  cg.addColorStop(0.75, "#2c1807")
  cg.addColorStop(1, "#6b4818")
  ctx.fillStyle = cg
  ctx.beginPath()
  ctx.arc(cx, cx, R, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 1; i < 280; i++) {
    const r = Math.sqrt(i / 280) * (R - 3)
    const x = cx + Math.cos(i * golden) * r
    const y = cx + Math.sin(i * golden) * r
    const s = 1.1 + (r / R) * 1.4
    ctx.fillStyle = i % 4 === 0 ? "#8e5c21" : i % 3 === 0 ? "#3a2009" : "#1c0e03"
    ctx.beginPath()
    ctx.ellipse(x, y, s, s * 0.8, i * golden, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = "rgba(255,220,150,0.35)"
    ctx.beginPath()
    ctx.arc(x - s * 0.35, y - s * 0.35, s * 0.35, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 0; i < 52; i++) {
    const a = (i / 52) * Math.PI * 2
    ctx.fillStyle = i % 2 ? "#b88a2a" : "#8a661c"
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * (R - 1), cx + Math.sin(a) * (R - 1), 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
  const vg = ctx.createRadialGradient(cx, cx, R * 0.55, cx, cx, R)
  vg.addColorStop(0, "rgba(0,0,0,0)")
  vg.addColorStop(1, "rgba(0,0,0,0.5)")
  ctx.fillStyle = vg
  ctx.beginPath()
  ctx.arc(cx, cx, R, 0, Math.PI * 2)
  ctx.fill()
  return { img: c, w: S, h: S }
}

function makeDaisy(tint: RGB): Sprite {
  const S = 160
  const { c, ctx } = sheet(S)
  const cx = S / 2
  for (let ring = 0; ring < 2; ring++) {
    const n = ring === 0 ? 26 : 20
    const off = rnd(0, 1)
    for (let i = 0; i < n; i++) {
      ctx.save()
      ctx.translate(cx, cx)
      ctx.rotate((i / n) * Math.PI * 2 + ring * 0.12 + off + rnd(-0.04, 0.04))
      const h = ring === 0 ? rnd(52, 60) : rnd(42, 48)
      ctx.translate(-5, -h - 9)
      const p: Pal = { tip: mix(WHITE, tint, 0.35), mid: [252, 249, 244], base: [236, 222, 190] }
      paintPetal(ctx, 10, h, jpal(p), { leaf: true, shadow: 2, veins: 3, occl: 0.35 })
      ctx.restore()
    }
  }
  ctx.save()
  ctx.shadowColor = "rgba(80,40,0,0.45)"
  ctx.shadowBlur = 4
  const dg = ctx.createRadialGradient(cx - 3, cx - 3, 1, cx, cx, 14)
  dg.addColorStop(0, "#fff2a0")
  dg.addColorStop(0.55, "#f4b81c")
  dg.addColorStop(1, "#b9740a")
  ctx.fillStyle = dg
  ctx.beginPath()
  ctx.arc(cx, cx, 12.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  for (let i = 0; i < 60; i++) {
    const r = Math.sqrt(Math.random()) * 11
    const a = Math.random() * Math.PI * 2
    ctx.fillStyle = Math.random() < 0.5 ? "rgba(140,80,0,0.55)" : "rgba(255,240,170,0.7)"
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * r, cx + Math.sin(a) * r, 0.9, 0, Math.PI * 2)
    ctx.fill()
  }
  return { img: c, w: S, h: S }
}

function makeKind(kind: FlowerKind): Sprite {
  if (kind === "rose") return makeRose(PALS.red)
  if (kind === "sunflower") return makeSunflower()
  if (kind === "daisy") return makeDaisy([255, 255, 255])
  return makeBlossom(PALS.fuchsia)
}

/** A flower as an image, for decorating other things (e.g. the envelope). */
export function flowerDataURL(kind: FlowerKind): string {
  return makeKind(kind).img.toDataURL("image/png")
}

type Piece = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  sway: number
  swayF: number
  ph: number
  rot: number
  rotV: number
  burst: boolean
  sprite: Sprite
}

export type FlowerShow = {
  stop: () => void
  /** an explosion of flowers from a point, which then float down */
  burst: (x: number, y: number, n?: number) => void
}

/**
 * rain: true  → flowers keep drifting down all the time
 * rain: false → nothing until you call burst()
 */
export function startFlowerShow(
  canvas: HTMLCanvasElement,
  { count = 40, gentle = true, rain = true }: { count?: number; gentle?: boolean; rain?: boolean } = {},
): FlowerShow {
  const ctx0 = canvas.getContext("2d")
  if (!ctx0) return { stop: () => {}, burst: () => {} }
  const ctx: CanvasRenderingContext2D = ctx0

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const speed = (gentle ? 0.75 : 1) * (reduce ? 0.35 : 1)
  let W = window.innerWidth
  let H = window.innerHeight
  const small = W < 640

  const petals: Sprite[] = [
    makePetal(PALS.red), makePetal(PALS.red, true), makePetal(PALS.coral), makePetal(PALS.coral, true),
    makePetal(PALS.fuchsia), makePetal(PALS.fuchsia, true), makePetal(PALS.gold), makePetal(PALS.white, true),
  ]
  const flowers: Sprite[] = [
    makeRose(PALS.red), makeRose(PALS.coral), makeRose(PALS.fuchsia), makeRose(PALS.red), makeSunflower(), makeSunflower(),
    makeDaisy([255, 255, 255]), makeDaisy([255, 236, 150]), makeBlossom(PALS.fuchsia), makeBlossom(PALS.coral),
  ]
  const pick = (a: Sprite[]) => a[Math.floor(Math.random() * a.length)]

  const pieces: Piece[] = []
  function make(flower: boolean, x: number, y: number): Piece {
    return {
      x, y, vx: 0, vy: (flower ? 34 : 50) * (0.8 + Math.random() * 0.6) * speed,
      size: (flower ? rnd(46, 74) : rnd(22, 38)) * (small ? 0.85 : 1),
      sway: 14 + Math.random() * 22, swayF: 0.5 + Math.random() * 0.9, ph: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2, rotV: (Math.random() - 0.5) * 0.7 * speed,
      burst: false, sprite: pick(flower ? flowers : petals),
    }
  }

  if (rain) {
    const total = Math.round(count * (small ? 0.7 : 1) * (reduce ? 0.5 : 1))
    for (let i = 0; i < total; i++) {
      pieces.push(make(i % 4 === 0, Math.random() * W, gentle ? Math.random() * H : -Math.random() * H))
    }
  }

  const timers: number[] = []
  function burst(x: number, y: number, n = 90) {
    const total = Math.round(n * (reduce ? 0.4 : 1))
    for (let i = 0; i < total; i++) {
      const id = window.setTimeout(() => {
        const p = make(i % 3 === 0, x + rnd(-14, 14), y + rnd(-8, 8))
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3
        const v = rnd(260, 820) * (p.size > 40 ? 0.8 : 1)
        p.vx = Math.cos(a) * v
        p.vy = Math.sin(a) * v
        p.rotV = (Math.random() - 0.5) * 7
        p.burst = true
        pieces.push(p)
      }, (i / total) * 380)
      timers.push(id)
    }
  }

  function resize() {
    W = window.innerWidth
    H = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()
  window.addEventListener("resize", resize)

  let raf = 0
  let last = performance.now()
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const t = now / 1000
    const wind = (Math.sin(t * 0.35) * 0.5 + 0.25) * 30 * speed

    ctx.clearRect(0, 0, W, H)
    for (let k = pieces.length - 1; k >= 0; k--) {
      const p = pieces[k]
      if (p.burst) {
        const term = (p.size > 40 ? 38 : 52) * speed
        p.vx *= Math.pow(0.2, dt)
        p.vy += (term - p.vy) * (1 - Math.pow(0.22, dt))
        p.rotV *= Math.pow(0.45, dt)
        p.x += (p.vx + wind * 0.5 + Math.sin(t * p.swayF + p.ph) * p.sway * 0.6) * dt
        p.y += p.vy * dt
        if (p.y > H + p.size) {
          pieces.splice(k, 1)
          continue
        }
      } else {
        p.x += (wind + Math.sin(t * p.swayF + p.ph) * p.sway * speed) * dt
        p.y += p.vy * dt
        if (p.y > H + p.size) {
          p.y = -p.size * 1.5
          p.x = Math.random() * W
        }
        if (p.x < -p.size) p.x = W + p.size
        else if (p.x > W + p.size) p.x = -p.size
      }
      p.rot += p.rotV * dt

      const sc = p.size / p.sprite.h
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.drawImage(p.sprite.img, (-p.sprite.w * sc) / 2, -p.size / 2, p.sprite.w * sc, p.size)
      ctx.restore()
    }
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return {
    burst,
    stop: () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      window.removeEventListener("resize", resize)
    },
  }
}

/** Simple version: flowers drifting down all the time. Returns a stop function. */
export function startFlowers(
  canvas: HTMLCanvasElement,
  o: { count?: number; gentle?: boolean } = {},
): () => void {
  return startFlowerShow(canvas, { ...o, rain: true }).stop
}
