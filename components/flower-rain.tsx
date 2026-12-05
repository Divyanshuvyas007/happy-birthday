"use client"

import { useEffect, useRef } from "react"
import { startFlowers } from "@/lib/flower-engine"

/** Flowers drifting down behind the content. Use it on the first page only. */
export function FlowerRain({ count = 30 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!ref.current) return
    return startFlowers(ref.current, { count, gentle: true })
  }, [count])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] h-full w-full" />
}
