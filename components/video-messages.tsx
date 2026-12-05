"use client"

import { useCallback, useEffect, useState } from "react"
import { Check, ChevronRight, Play, X } from "lucide-react"
import { videoMessages, videosHeading, videosSubheading } from "@/lib/media-config"

function Poster({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/30 via-secondary to-accent/40">
        <span className="font-display text-6xl font-bold text-primary/70">{name.charAt(0)}</span>
      </div>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
  )
}

function Lightbox({
  index,
  onClose,
  onChange,
  onWatched,
}: {
  index: number
  onClose: () => void
  onChange: (i: number) => void
  onWatched: (i: number) => void
}) {
  const m = videoMessages[index]
  const [ended, setEnded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setEnded(false)
    setFailed(false)
  }, [index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const hasNext = index < videoMessages.length - 1

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video message from ${m.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close video"
        className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/15 text-white"
      >
        <X className="size-6" />
      </button>
      <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="aspect-[9/16] h-[min(76dvh,640px)] max-w-full overflow-hidden rounded-3xl bg-black">
          {failed ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-white/80">
              This video isn&apos;t added yet. Put the file at {m.src}
            </div>
          ) : (
            <video
              key={m.src}
              src={m.src}
              poster={m.poster}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
              onPlay={() => onWatched(index)}
              onEnded={() => setEnded(true)}
              onError={() => setFailed(true)}
            />
          )}
        </div>
        <p className="font-display text-lg font-semibold text-white">
          {m.name} <span className="font-normal text-white/70">{m.relation}</span>
        </p>
        {hasNext && (ended || failed) && (
          <button
            type="button"
            onClick={() => onChange(index + 1)}
            className="flex items-center gap-1 rounded-full bg-primary px-5 py-2.5 font-display font-semibold text-primary-foreground"
          >
            Next message <ChevronRight className="size-5" />
          </button>
        )}
      </div>
    </div>
  )
}

export function VideoMessages({ onNext }: { onNext: () => void }) {
  const [active, setActive] = useState<number | null>(null)
  const [watched, setWatched] = useState<Set<number>>(new Set())
  const close = useCallback(() => setActive(null), [])
  const markWatched = useCallback(
    (i: number) => setWatched((prev) => new Set(prev).add(i)),
    [],
  )

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-gradient-to-b from-background via-secondary/30 to-background px-6 py-12">
      <section className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <h1 className="text-balance font-display text-3xl font-bold leading-tight text-primary sm:text-4xl">
          {videosHeading}
        </h1>
        <p className="mt-3 text-pretty text-base text-muted-foreground">{videosSubheading}</p>


        <ul className="-mx-6 mt-8 flex w-[calc(100%+3rem)] snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none]">
          {videoMessages.map((m, i) => (
            <li key={m.src} className="w-[68%] max-w-[250px] shrink-0 snap-center">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Play video message from ${m.name}`}
                className="group relative block aspect-[9/16] w-full overflow-hidden rounded-3xl border-2 border-primary/20 shadow-lg"
              >
                <Poster src={m.poster} name={m.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-primary shadow-lg transition-transform group-active:scale-90">
                  <Play className="ml-0.5 size-6" />
                </span>
                {watched.has(i) && (
                  <span className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-4" />
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 p-4 text-left">
                  <span className="block font-display text-lg font-semibold text-white">{m.name}</span>
                  <span className="block text-sm text-white/80">{m.relation}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <p className="mt-1 text-sm text-muted-foreground">
          {watched.size} of {videoMessages.length} watched
        </p>

        <button
          type="button"
          onClick={onNext}
          className="mt-8 flex items-center gap-1 rounded-full bg-primary px-8 py-3.5 font-display text-lg font-semibold text-primary-foreground shadow-lg transition-transform active:scale-95"
        >
          One last thing <ChevronRight className="size-5" />
        </button>
      </section>

      {active !== null && (
        <Lightbox index={active} onClose={close} onChange={setActive} onWatched={markWatched} />
      )}
    </main>
  )
}
