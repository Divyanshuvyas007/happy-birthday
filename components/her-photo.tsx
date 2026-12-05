"use client"

import { useEffect, useState } from "react"
import { flowerDataURL } from "@/lib/flower-engine"
import { friendName, herPhoto } from "@/lib/media-config"

/** Her photo in a round frame, wrapped in a dashed ring and tucked-in flowers. Replaces the mascot. */
export function HerPhoto() {
  const [failed, setFailed] = useState(false)
  const [f, setF] = useState<{ sun: string; rose: string; daisy: string } | null>(null)

  useEffect(() => {
    setF({ sun: flowerDataURL("sunflower"), rose: flowerDataURL("rose"), daisy: flowerDataURL("daisy") })
  }, [])

  return (
    <div className="relative mb-14 size-44 animate-float">
      <div aria-hidden="true" className="absolute -inset-3 animate-[spin_40s_linear_infinite] rounded-full border-2 border-dashed border-primary/45" />
      <div className="size-full overflow-hidden rounded-full border-4 border-card bg-secondary shadow-xl ring-4 ring-primary/30">
        {failed ? (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-accent via-secondary to-muted font-display text-6xl font-bold text-primary/70">
            {friendName.charAt(0)}
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={herPhoto} alt={friendName} className="size-full object-cover" onError={() => setFailed(true)} />
        )}
      </div>
      {f && (
        <>
          {/* eslint-disable @next/next/no-img-element */}
          <img alt="" src={f.sun} className="pointer-events-none absolute -left-9 -top-6 w-20 -rotate-12 drop-shadow-lg" />
          <img alt="" src={f.daisy} className="pointer-events-none absolute -right-7 top-1 w-14 rotate-[20deg] drop-shadow-lg" />
          <img alt="" src={f.rose} className="pointer-events-none absolute -bottom-7 -right-8 w-[5.5rem] rotate-12 drop-shadow-lg" />
          {/* eslint-enable @next/next/no-img-element */}
        </>
      )}
    </div>
  )
}
