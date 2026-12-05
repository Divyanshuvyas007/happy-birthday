"use client"

import { useEffect, useRef, useState } from "react"
import { EnvelopeArt, type EnvelopePics } from "@/components/envelope-art"
import { FlowerBurst } from "@/components/flower-burst"
import { flowerDataURL } from "@/lib/flower-engine"
import {
  letterHeading,
  letterParagraphs,
  letterSignature,
  letterSignoff,
} from "@/lib/birthday-content"

type Phase = "closed" | "opening" | "reading"

const paragraphs: readonly string[] = letterParagraphs
const TOTAL = paragraphs.reduce((n, p) => n + p.length, 0)

export function EnvelopeLetter({ onNext }: { onNext: () => void }) {
  const [phase, setPhase] = useState<Phase>("closed")
  const [flapBehind, setFlapBehind] = useState(false)
  const [pics, setPics] = useState<EnvelopePics>(null)
  const [burstKey, setBurstKey] = useState(0)
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null)
  const [chars, setChars] = useState(0)
  const envelope = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)

  // the pressed flowers on the envelope are painted by the same engine as the falling ones
  useEffect(() => {
    setPics({ rose: flowerDataURL("rose"), daisy: flowerDataURL("daisy"), sunflower: flowerDataURL("sunflower") })
  }, [])

  function openIt() {
    if (phase !== "closed") return
    const r = envelope.current?.getBoundingClientRect()
    if (r) setOrigin({ x: r.left + r.width / 2, y: r.top + (116 / 220) * r.height }) // the wax seal
    setPhase("opening")
  }

  // tap → seal cracks → flap lifts → FLOWERS BURST out → letter rises → reading
  useEffect(() => {
    if (phase !== "opening") return
    const t = [
      setTimeout(() => setBurstKey((k) => k + 1), 450),
      setTimeout(() => setFlapBehind(true), 520),
      setTimeout(() => setPhase("reading"), 2300),
    ]
    return () => t.forEach(clearTimeout)
  }, [phase])

  // typewriter
  useEffect(() => {
    if (phase !== "reading") return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      setChars(TOTAL)
      return
    }
    const perTick = Math.max(1, Math.round(TOTAL / 1300))
    const id = setInterval(() => {
      setChars((c) => {
        if (c >= TOTAL) {
          clearInterval(id)
          return c
        }
        return Math.min(TOTAL, c + perTick)
      })
    }, 30)
    return () => clearInterval(id)
  }, [phase])

  // keep the newest line in view while typing
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight })
  }, [chars])

  const done = chars >= TOTAL
  let used = 0

  return (
    <>
      <FlowerBurst fireKey={burstKey} origin={origin} amount={95} />

      {phase !== "reading" ? (
        <section className="relative z-10 flex flex-col items-center text-center">
          <h2 className="mb-14 text-balance font-display text-3xl font-bold text-primary sm:text-4xl">
            A little something for you...
          </h2>

          <div
            ref={envelope}
            role="button"
            tabIndex={0}
            aria-label="Open the envelope"
            onClick={openIt}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openIt()}
            className="relative cursor-pointer rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:ring-offset-8 focus-visible:ring-offset-background"
          >
            <EnvelopeArt open={phase === "opening"} flapBehind={flapBehind} pics={pics} />
          </div>

          <p className="mt-10 text-base text-muted-foreground">Tap the seal to open it</p>
        </section>
      ) : (
        <section className="relative z-10 flex w-full max-w-md flex-col items-center px-1">
          <div
            ref={scroller}
            className="max-h-[72dvh] w-full animate-pop-in overflow-y-auto rounded-xl bg-[#fffaf0] px-6 pb-8 pt-7 text-left font-serif text-lg leading-8 text-stone-800 shadow-2xl ring-1 ring-border"
            style={{
              backgroundImage:
                "repeating-linear-gradient(transparent 0, transparent 31px, rgba(140,115,195,0.28) 31px, rgba(140,115,195,0.28) 32px)",
              backgroundAttachment: "local",
              backgroundPositionY: "36px",
            }}
          >
            <h2 className="mb-4 font-display text-2xl font-bold leading-8 text-primary">{letterHeading}</h2>
            {paragraphs.map((p, i) => {
              const shown = Math.max(0, Math.min(p.length, chars - used))
              used += p.length
              return (
                <p key={i} className="mb-4 text-pretty">
                  {p.slice(0, shown)}
                </p>
              )
            })}
            {done && (
              <div className="animate-pop-in pt-2">
                <p>{letterSignoff}</p>
                <p className="font-display text-xl font-semibold text-primary">{letterSignature}</p>
              </div>
            )}
          </div>

          <div className="mt-5 flex h-12 items-center">
            {done ? (
              <button type="button" onClick={onNext} className="animate-pop-in rounded-full bg-primary px-8 py-3 font-display text-lg font-semibold text-primary-foreground shadow-lg transition-transform active:scale-95">
                Next
              </button>
            ) : (
              <button type="button" onClick={() => setChars(TOTAL)} className="text-sm text-muted-foreground underline underline-offset-4">
                Show the whole letter
              </button>
            )}
          </div>
        </section>
      )}
    </>
  )
}
