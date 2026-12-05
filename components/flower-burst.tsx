"use client"

import { useEffect, useRef } from "react"
import { startFlowerShow, type FlowerShow } from "@/lib/flower-engine"

/**
 * A full-screen layer that is empty until `fireKey` changes.
 * Each time it goes up, flowers explode out of `origin` (screen pixels) and float down.
 */
export function FlowerBurst({
  fireKey,
  origin,
  amount = 90,
}: {
  fireKey: number
  origin: { x: number; y: number } | null
  amount?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const show = useRef<FlowerShow | null>(null)

  useEffect(() => {
    if (!ref.current) return
    show.current = startFlowerShow(ref.current, { rain: false, gentle: true })
    return () => show.current?.stop()
  }, [])

  useEffect(() => {
    if (fireKey > 0 && origin) show.current?.burst(origin.x, origin.y, amount)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fireKey])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />
}
