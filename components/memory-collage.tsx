"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronRight, Music, VolumeX } from "lucide-react"
import { collageIntervalMs, collageIntro, collagePhotos, collageSong } from "@/lib/media-config"

// size of each photo in grid cells (columns x rows). Big, medium and small alternate,
// and the grid packs them together like a mosaic. Edit freely.
const SIZES: [number, number][] = [
  [4, 5], [2, 2], [2, 3], [3, 3], [3, 4], [2, 2],
  [2, 3], [4, 4], [2, 2], [3, 3], [3, 3], [2, 3],
]
const COLS = 6
const GAP = 8

// twinkling silver stars (fixed values so server and browser match)
const SPARKS = Array.from({ length: 90 }, (_, i) => ({
  left: (i * 53.7) % 100,
  top: (i * 37.3) % 100,
  size: 1 + (i % 5) * 0.6,
  delay: (i % 7) * 0.35,
  dur: 1.6 + (i % 5) * 0.5,
}))

function Tile({ src, n, cell }: { src: string; n: number; cell: number }) {
  const [failed, setFailed] = useState(false)
  const [cols, rows] = SIZES[n % SIZES.length]
  const tilt = (((n * 37) % 7) - 3) * 0.4
  return (
    <div
      data-tile
      className="animate-pop-in overflow-hidden rounded-2xl border-2 border-white bg-black shadow-[0_0_14px_rgba(255,255,255,0.25)]"
      style={{ gridColumn: `span ${cols}`, gridRow: `span ${rows}`, transform: `rotate(${tilt}deg)`, minHeight: cell }}
    >
      {failed ? (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/40 via-secondary/40 to-accent/40 font-display text-white/80">
          {n + 1}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      )}
    </div>
  )
}

export function MemoryCollage({ onNext }: { onNext: () => void }) {
  const [started, setStarted] = useState(false)
  const [shown, setShown] = useState(0)
  const [muted, setMuted] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  const userScrolled = useRef(false)
  const total = collagePhotos.length

  // one grid cell = a sixth of the width, so every photo size scales with the screen
  const grid = useRef<HTMLDivElement>(null)
  const [cell, setCell] = useState(56)
  useEffect(() => {
    const el = grid.current
    if (!el) return
    const measure = () => setCell((el.clientWidth - GAP * (COLS - 1)) / COLS)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [started])

  function start() {
    setStarted(true)
    const a = audio.current
    if (!a) return
    a.volume = 0
    a.play().catch(() => {})
    let v = 0
    const fade = setInterval(() => {
      v = Math.min(0.8, v + 0.05)
      a.volume = v
      if (v >= 0.8) clearInterval(fade)
    }, 150)
  }

  // add one photo at a time
  useEffect(() => {
    if (!started || shown >= total) return
    const id = setTimeout(() => setShown((k) => k + 1), shown === 0 ? 700 : collageIntervalMs)
    return () => clearTimeout(id)
  }, [started, shown, total])

  // gently follow the newest photo, unless she scrolls on her own
  useEffect(() => {
    const mark = () => (userScrolled.current = true)
    window.addEventListener("wheel", mark, { passive: true })
    window.addEventListener("touchmove", mark, { passive: true })
    return () => {
      window.removeEventListener("wheel", mark)
      window.removeEventListener("touchmove", mark)
    }
  }, [])
  useEffect(() => {
    if (userScrolled.current || shown === 0) return
    const tiles = document.querySelectorAll("[data-tile]")
    tiles[tiles.length - 1]?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [shown])

  // stop the song when leaving this page
  useEffect(() => () => audio.current?.pause(), [])

  function toggleMute() {
    const a = audio.current
    if (!a) return
    a.muted = !a.muted
    setMuted(a.muted)
  }

  const done = shown >= total

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-black px-4 py-10 text-white">
      <audio ref={audio} src={collageSong} loop preload="auto" />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {SPARKS.map((s, i) => (
          <span
            key={i}
            className="absolute animate-twinkle rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]"
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }}
          />
        ))}
      </div>

      <section className="relative z-10 flex w-full max-w-md flex-1 flex-col items-center text-center">
        {!started ? (
          <div className="flex flex-1 flex-col items-center justify-center">
            <p className="text-balance font-display text-2xl font-bold leading-snug [text-shadow:0_0_18px_rgba(255,255,255,0.7)] sm:text-3xl">
              {collageIntro}
            </p>
            <button type="button" onClick={start} className="mt-8 flex items-center gap-2 rounded-full bg-white px-8 py-3.5 font-display text-lg font-semibold text-neutral-900 shadow-lg transition-transform active:scale-95">
              <Music className="size-5" /> Start
            </button>
            <p className="mt-3 text-sm text-white/60">Sound on, please.</p>
          </div>
        ) : (
          <>
            <div
              ref={grid}
              className="grid w-full"
              style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridAutoRows: cell, gridAutoFlow: "dense", gap: GAP }}
            >
              {collagePhotos.slice(0, shown).map((src, i) => (
                <Tile key={i} src={src} n={i} cell={cell} />
              ))}
            </div>

            <div className="mt-10 mb-16 flex h-14 items-center">
              {done ? (
                <button type="button" onClick={onNext} className="flex animate-pop-in items-center gap-1 rounded-full bg-white px-8 py-3.5 font-display text-lg font-semibold text-neutral-900 shadow-lg transition-transform active:scale-95">
                  Continue <ChevronRight className="size-5" />
                </button>
              ) : (
                <button type="button" onClick={() => setShown(total)} className="text-sm text-white/60 underline underline-offset-4">
                  Show them all now
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {started && (
        <button type="button" onClick={toggleMute} className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-full border border-white/40 bg-black/60 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
          {muted ? <VolumeX className="size-4" /> : <Music className="size-4" />}
          {muted ? "Music off" : "Music on"}
        </button>
      )}
    </main>
  )
}
