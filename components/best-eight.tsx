"use client"

import { useRef, useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { bestHeading, bestLayout, bestMoreLabel, bestPhotos } from "@/lib/media-config"

const SHADOW = "[text-shadow:0_2px_10px_rgba(0,0,0,0.5)]"

function Pic({ src, label, className = "" }: { src: string; label: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-primary/25 via-secondary to-accent/40 ${className}`}>
        <span className="px-2 text-center font-display text-sm text-primary/70">{label}</span>
      </div>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={label} className={`object-cover ${className}`} onError={() => setFailed(true)} />
  )
}

export function BestEight({ onNext }: { onNext: () => void }) {
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState<number | null>(null)
  const touchX = useRef<number | null>(null)
  const n = bestPhotos.length
  const last = i === n - 1
  const step = (d: number) => setI((k) => Math.max(0, Math.min(n - 1, k + d)))

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 py-8">
      {/* painted floral background (your existing public/floral-bg.png) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/floral-bg.png)" }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-background/45" />

      <section className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <h1 className={`text-balance font-display text-3xl font-bold leading-tight text-white sm:text-4xl ${SHADOW}`}>{bestHeading}</h1>

        {bestLayout === "carousel" ? (
          <>
            <div
              key={i}
              className="mt-6 w-full max-w-xs animate-pop-in rounded-[2rem] border-4 border-neutral-900 bg-neutral-900 p-1 shadow-2xl"
              onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchX.current === null) return
                const dx = e.changedTouches[0].clientX - touchX.current
                if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
                touchX.current = null
              }}
            >
              <Pic src={bestPhotos[i].src} label={bestPhotos[i].caption} className="aspect-[3/4] w-full rounded-[1.6rem]" />
            </div>
            <p className={`mt-4 font-display text-lg font-semibold text-white ${SHADOW}`}>{bestPhotos[i].caption}</p>

            <div className="mt-4 flex items-center gap-5">
              <button type="button" aria-label="Previous photo" disabled={i === 0} onClick={() => step(-1)} className="flex size-11 items-center justify-center rounded-full bg-neutral-900 text-white shadow-lg disabled:opacity-35">
                <ChevronLeft className="size-6" />
              </button>
              <span className={`font-display text-lg font-semibold tabular-nums text-white ${SHADOW}`}>{i + 1} / {n}</span>
              <button type="button" aria-label="Next photo" disabled={last} onClick={() => step(1)} className="flex size-11 items-center justify-center rounded-full bg-white text-neutral-900 shadow-lg disabled:opacity-35">
                <ChevronRight className="size-6" />
              </button>
            </div>

            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {bestPhotos.map((_, k) => (
                <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-white" : "w-1.5 bg-white/55"}`} />
              ))}
            </div>
          </>
        ) : (
          <ul className="mt-6 grid w-full grid-cols-2 gap-x-5 gap-y-7">
            {bestPhotos.map((p, k) => (
              <li key={p.src} className={k % 2 === 0 ? "-rotate-2" : "rotate-2"}>
                <button type="button" onClick={() => setZoom(k)} className="w-full rounded-sm bg-white p-2 pb-9 text-left shadow-lg transition-transform active:scale-95">
                  <Pic src={p.src} label={p.caption} className="aspect-[3/4] w-full" />
                  <span className="mt-2 block truncate text-center font-display text-sm text-stone-700">{p.caption}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {(bestLayout === "grid" || last) && (
          <button type="button" onClick={onNext} className="mt-7 animate-pop-in rounded-full bg-white px-7 py-3 font-display text-lg font-semibold text-neutral-900 shadow-lg transition-transform active:scale-95">
            {bestMoreLabel}
          </button>
        )}
      </section>

      {zoom !== null && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4" onClick={() => setZoom(null)}>
          <button type="button" aria-label="Close" onClick={() => setZoom(null)} className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/15 text-white">
            <X className="size-6" />
          </button>
          <Pic src={bestPhotos[zoom].src} label={bestPhotos[zoom].caption} className="max-h-[78dvh] w-full max-w-sm rounded-md object-contain" />
          <p className="mt-3 font-display text-lg text-white">{bestPhotos[zoom].caption}</p>
        </div>
      )}
    </main>
  )
}
