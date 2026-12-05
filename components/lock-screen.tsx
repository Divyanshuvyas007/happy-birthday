"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronUp, Lock, MessageCircle } from "lucide-react"
import { herPhoto, lockMessage, lockSender, lockTitle } from "@/lib/media-config"

/**
 * The very first thing she sees: a phone lock screen with one new notification.
 * Tap the notification or swipe up to unlock. (The tap also lets the browser play sound later.)
 */
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [now, setNow] = useState<Date | null>(null)
  const [showNote, setShowNote] = useState(false)
  const [photoOk, setPhotoOk] = useState(true)
  const [dy, setDy] = useState(0)
  const [drag, setDrag] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const startY = useRef<number | null>(null)

  useEffect(() => {
    setNow(new Date())
    const clock = setInterval(() => setNow(new Date()), 10_000)
    const note = setTimeout(() => setShowNote(true), 1300) // (phones block vibration before the first tap)
    return () => {
      clearInterval(clock)
      clearTimeout(note)
    }
  }, [])

  function unlock() {
    if (leaving) return
    setLeaving(true)
    setDy(-window.innerHeight)
    setTimeout(onUnlock, 450)
  }

  const time = now?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }) ?? "--:--"
  const date = now?.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" }) ?? ""

  return (
    <main
      className="fixed inset-0 z-50 overflow-hidden bg-[#a78fe0] text-white"
      style={{ transform: `translateY(${dy}px)`, transition: drag ? "none" : "transform .45s cubic-bezier(.2,.7,.2,1)" }}
    >
      <style>{`@keyframes ls-shake{0%,100%{transform:translateX(0)}15%{transform:translateX(-7px) rotate(-1deg)}30%{transform:translateX(6px) rotate(1deg)}45%{transform:translateX(-5px)}60%{transform:translateX(4px)}}`}</style>

      {photoOk && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={herPhoto} alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-md" onError={() => setPhotoOk(false)} />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#6f52b5]/85 via-[#9a80dc]/70 to-[#c4b0ec]/80" />
      <div aria-hidden="true" className="absolute -left-16 top-1/4 size-64 rounded-full bg-[#e6d8f5]/40 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-20 bottom-1/4 size-72 rounded-full bg-[#f2e8da]/25 blur-3xl" />

      <div className="relative flex h-full flex-col items-center px-5 pt-[11dvh]">
        <Lock className="size-5 opacity-80" />
        <p className="mt-3 text-[5.5rem] font-light leading-none tabular-nums tracking-tight">{time}</p>
        <p className="mt-2 text-lg opacity-90">{date}</p>

        <button
          type="button"
          onClick={unlock}
          aria-label={`Open notification: ${lockTitle}`}
          className={`mt-12 w-full max-w-sm rounded-3xl bg-white/15 p-4 text-left shadow-xl ring-1 ring-white/25 backdrop-blur-xl transition-all duration-500 ${
            showNote ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
          style={showNote ? { animation: "ls-shake .7s ease-in-out 1" } : undefined}
        >
          <span className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <MessageCircle className="size-5" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider opacity-85">{lockSender}</span>
            <span className="ml-auto text-xs opacity-75">now</span>
          </span>
          <span className="mt-2 block font-semibold">{lockTitle}</span>
          <span className="block text-sm opacity-90">{lockMessage}</span>
        </button>

        {/* swipe up to unlock */}
        <div
          className="absolute inset-x-0 bottom-0 flex h-44 touch-none select-none flex-col items-center justify-end pb-7"
          onPointerDown={(e) => {
            startY.current = e.clientY
            setDrag(true)
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (startY.current !== null) setDy(Math.min(0, e.clientY - startY.current))
          }}
          onPointerUp={() => {
            if (startY.current === null) return
            startY.current = null
            setDrag(false)
            if (dy < -110) unlock()
            else setDy(0)
          }}
          onPointerCancel={() => {
            startY.current = null
            setDrag(false)
            setDy(0)
          }}
        >
          <ChevronUp className="size-6 animate-float opacity-90" />
          <p className="mt-1 text-sm tracking-wide opacity-90">Swipe up to open</p>
          <div className="mt-4 h-1.5 w-32 rounded-full bg-white/70" />
        </div>
      </div>
    </main>
  )
}
