/** Flat 2D confetti: bright pieces that shoot up, then tumble down. */
const COLORS = ["#ffd23a", "#ff7b2e", "#f2379b", "#00c2b8", "#ffffff", "#d6203f", "#7a2aa8"]

type Bit = { x: number; y: number; vx: number; vy: number; w: number; h: number; rot: number; rotV: number; c: string; round: boolean; age: number }

export function startConfetti(canvas: HTMLCanvasElement): { burst: (x: number, y: number, n?: number) => void; stop: () => void } {
  const ctx0 = canvas.getContext("2d")
  if (!ctx0) return { burst: () => {}, stop: () => {} }
  const ctx: CanvasRenderingContext2D = ctx0
  let W = window.innerWidth
  let H = window.innerHeight
  const bits: Bit[] = []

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

  function burst(x: number, y: number, n = 110) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1
      const v = 350 + Math.random() * 650
      bits.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: 6 + Math.random() * 7, h: 3 + Math.random() * 5,
        rot: Math.random() * 6.28, rotV: (Math.random() - 0.5) * 14,
        c: COLORS[Math.floor(Math.random() * COLORS.length)], round: Math.random() < 0.3, age: 0,
      })
    }
  }

  let raf = 0
  let last = performance.now()
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    ctx.clearRect(0, 0, W, H)
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]
      b.age += dt
      b.vx *= Math.pow(0.35, dt)
      b.vy = b.vy * Math.pow(0.5, dt) + 520 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.rot += b.rotV * dt
      if (b.y > H + 20 || b.age > 6) {
        bits.splice(i, 1)
        continue
      }
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(b.rot)
      ctx.globalAlpha = Math.min(1, (6 - b.age) / 1.5)
      ctx.fillStyle = b.c
      if (b.round) {
        ctx.beginPath()
        ctx.arc(0, 0, b.h, 0, Math.PI * 2)
        ctx.fill()
      } else ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h)
      ctx.restore()
    }
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return {
    burst,
    stop: () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      ctx.clearRect(0, 0, W, H)
    },
  }
}
