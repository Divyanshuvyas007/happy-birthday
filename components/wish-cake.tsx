"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Mic } from "lucide-react"
import { CakeArt } from "@/components/cake-art"
import { startBlowDetector } from "@/lib/blow-detector"
import { startConfetti } from "@/lib/confetti"
import { cakeCandles, wishDone, wishHint, wishTitle } from "@/lib/media-config"

const COUNT = Math.max(1, Math.min(7, cakeCandles))

export function WishCake({ onNext }: { onNext: () => void }) {
  const [lit, setLit] = useState<boolean[]>(() => Array.from({ length: COUNT }, () => true))
  const [mic, setMic] = useState<"idle" | "listening" | "denied">("idle")
  const canvas = useRef<HTMLCanvasElement>(null)
  const confetti = useRef<ReturnType<typeof startConfetti> | null>(null)
  const stopMic = useRef<(() => void) | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const fired = useRef(false)
  const done = lit.every((l) => !l)

  useEffect(() => {
    if (!canvas.current) return
    confetti.current = startConfetti(canvas.current)
    return () => {
      confetti.current?.stop()
      stopMic.current?.()
      timers.current.forEach(clearTimeout)
    }
  }, [])

  // all candles out → confetti!
  useEffect(() => {
    if (!done || fired.current) return
    fired.current = true
    stopMic.current?.()
    const w = window.innerWidth
    const h = window.innerHeight
    confetti.current?.burst(w * 0.5, h * 0.55, 140)
    timers.current.push(setTimeout(() => confetti.current?.burst(w * 0.2, h * 0.7, 80), 350))
    timers.current.push(setTimeout(() => confetti.current?.burst(w * 0.8, h * 0.7, 80), 600))
    try {
      navigator.vibrate?.([40, 60, 40])
    } catch {}
  }, [done])

  const snuff = useCallback((i: number) => setLit((l) => l.map((v, k) => (k === i ? false : v))), [])

  const blowAll = useCallback(() => {
    for (let i = 0; i < COUNT; i++) timers.current.push(setTimeout(() => snuff(i), i * 140))
  }, [snuff])

  function listen() {
    if (mic === "listening" || done) return
    setMic("listening")
    stopMic.current = startBlowDetector(blowAll, () => setMic("denied"))
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-background via-secondary/60 to-muted px-6 py-10">
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />
      <section className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <h1 className="text-balance font-display text-3xl font-bold text-primary sm:text-4xl">
          {done ? "Wish made!" : wishTitle}
        </h1>
        <p className="mt-3 text-pretty text-base text-muted-foreground">{done ? wishDone : wishHint}</p>

        <div className="mt-8 w-full max-w-[320px]">
          <CakeArt lit={lit} onCandle={snuff} />
        </div>

        <div className="mt-8 flex min-h-14 flex-col items-center gap-2">
          {done ? (
            <button type="button" onClick={onNext} className="animate-pop-in rounded-full bg-primary px-8 py-3.5 font-display text-lg font-semibold text-primary-foreground shadow-lg transition-transform active:scale-95">
              Continue
            </button>
          ) : (
            <>
              <button type="button" onClick={listen} className="flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-display text-lg font-semibold text-primary-foreground shadow-lg transition-transform active:scale-95">
                <Mic className="size-5" /> {mic === "listening" ? "Listening... blow now" : "Blow with the mic"}
              </button>
              {mic === "denied" && <p className="text-sm text-muted-foreground">No mic? No problem, just tap the candles.</p>}
            </>
          )}
        </div>
      </section>
    </main>
  )
}
