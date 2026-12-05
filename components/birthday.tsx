"use client"

import { useState } from "react"
import { BestEight } from "@/components/best-eight"
import { EnvelopeLetter } from "@/components/envelope-letter"
import { Finale } from "@/components/finale"
import { FlowerRain } from "@/components/flower-rain"
import { HerPhoto } from "@/components/her-photo"
import { LockScreen } from "@/components/lock-screen"
import { MemoryCollage } from "@/components/memory-collage"
import { VideoMessages } from "@/components/video-messages"
import { WishCake } from "@/components/wish-cake"
import { question } from "@/lib/birthday-content"

const NO_TAUNTS = [
  "PRESS YESSS",
  "Wrong button! PRESS YESSS",
  "Nope, only YES works here!",
  "The YES button misses you...",
  "Are you suuure? PRESS YESSS",
]

type Stage = "lock" | "question" | "reveal" | "wish" | "best" | "collage" | "videos" | "finale"

export function Birthday() {
  const [stage, setStage] = useState<Stage>("lock")
  const [showPopup, setShowPopup] = useState(false)
  const [tauntIndex, setTauntIndex] = useState(0)
  const [noNudge, setNoNudge] = useState({ x: 0, y: 0 })
  const [yesScale, setYesScale] = useState(1)

  function handleNo() {
    setShowPopup(true)
    setTauntIndex((i) => (i + 1) % NO_TAUNTS.length)
    setNoNudge({
      x: Math.round((Math.random() - 0.5) * 220),
      y: Math.round((Math.random() - 0.5) * 120),
    })
    setYesScale((s) => Math.min(s + 0.18, 2.4))
  }

  // every page after the question is its own full-screen component
  if (stage === "lock") return <LockScreen onUnlock={() => setStage("question")} />
  if (stage === "wish") return <WishCake onNext={() => setStage("best")} />
  if (stage === "best") return <BestEight onNext={() => setStage("collage")} />
  if (stage === "collage") return <MemoryCollage onNext={() => setStage("videos")} />
  if (stage === "videos") return <VideoMessages onNext={() => setStage("finale")} />
  if (stage === "finale") {
    return (
      <Finale
        onReplay={() => {
          setYesScale(1)
          setNoNudge({ x: 0, y: 0 })
          setShowPopup(false)
          setStage("question")
        }}
      />
    )
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-12">
      {/* decorative background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(1200px 620px at 50% -10%, var(--color-secondary), transparent 60%), radial-gradient(900px 520px at 12% 112%, var(--color-accent), transparent 55%), radial-gradient(900px 520px at 92% 105%, var(--color-primary), transparent 60%)",
            opacity: 0.55,
          }}
        />
        <div className="absolute -left-16 top-10 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -right-12 top-1/3 h-64 w-64 rounded-full bg-accent/25 blur-3xl" />
        <div className="absolute -bottom-8 left-1/3 h-56 w-56 rounded-full bg-secondary/40 blur-3xl" />
      </div>

      {stage === "question" && <FlowerRain count={30} />}

      {stage === "reveal" ? (
        <EnvelopeLetter onNext={() => setStage("wish")} />
      ) : (
        <section className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
          <HerPhoto />

          <h1 className="text-balance font-display text-4xl font-bold leading-tight text-primary sm:text-5xl">
            {question}
          </h1>
          <p className="mt-3 text-pretty text-base text-muted-foreground">
            There&apos;s really only one right answer here.
          </p>

          <div className="mt-10 flex w-full flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                setShowPopup(false)
                setStage("reveal")
              }}
              style={{ transform: `scale(${yesScale})` }}
              className="rounded-full bg-primary px-8 py-3 font-display text-lg font-semibold text-primary-foreground shadow-lg transition-transform duration-300 ease-out"
            >
              Yes!
            </button>

            <button
              type="button"
              onClick={handleNo}
              style={{ transform: `translate(${noNudge.x}px, ${noNudge.y}px)` }}
              className="rounded-full border-2 border-border bg-card px-6 py-2.5 font-display text-base font-semibold text-secondary-foreground shadow-sm transition-all duration-300 ease-out hover:bg-secondary"
            >
              No
            </button>
          </div>

          {showPopup && (
            <div
              role="alertdialog"
              aria-label="Please press yes"
              className="mt-8 animate-pop-in rounded-3xl border-2 border-primary/30 bg-card px-6 py-4 shadow-xl"
            >
              <p className="animate-wiggle font-display text-xl font-bold text-primary">{NO_TAUNTS[tauntIndex]}</p>
            </div>
          )}
        </section>
      )}
    </main>
  )
}
