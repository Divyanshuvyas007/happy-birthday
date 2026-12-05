"use client"

import { useEffect, useState } from "react"
import { finaleLines, finaleTitle, friendName, friendshipStart } from "@/lib/media-config"

function span(from: Date, to: Date) {
  let years = to.getFullYear() - from.getFullYear()
  let months = to.getMonth() - from.getMonth()
  let days = to.getDate() - from.getDate()
  if (days < 0) {
    months -= 1
    days += new Date(to.getFullYear(), to.getMonth(), 0).getDate()
  }
  if (months < 0) {
    years -= 1
    months += 12
  }
  return { years, months, days, seconds: Math.floor((to.getTime() - from.getTime()) / 1000) }
}

export function Finale({ onReplay }: { onReplay: () => void }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const s = now ? span(new Date(friendshipStart), now) : null

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-background via-secondary/40 to-background px-6 py-16 text-center">
      <section className="relative z-10 flex max-w-md flex-col items-center">
        <p className="font-display text-xl text-muted-foreground">{friendName}</p>
        <h1 className="mt-1 text-balance font-display text-4xl font-bold leading-tight text-primary sm:text-5xl">
          {finaleTitle}
        </h1>

        <div className="mt-8 min-h-28">
          {s && (
            <>
              <p className="font-display text-2xl font-semibold text-foreground">
                {s.years} years, {s.months} months, {s.days} days
              </p>
              <p className="mt-2 text-sm tabular-nums text-muted-foreground">
                or {s.seconds.toLocaleString()} seconds of being each other&apos;s person, and counting
              </p>
            </>
          )}
        </div>

        <div className="mt-6 space-y-3">
          {finaleLines.map((line) => (
            <p key={line} className="text-pretty text-lg leading-relaxed text-foreground/90">
              {line}
            </p>
          ))}
        </div>

        <button
          type="button"
          onClick={onReplay}
          className="mt-10 rounded-full border-2 border-primary/30 bg-card px-6 py-2.5 font-display font-semibold text-primary shadow-sm transition-transform active:scale-95"
        >
          Watch it again
        </button>
      </section>
    </main>
  )
}
