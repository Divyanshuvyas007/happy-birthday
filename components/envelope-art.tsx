import type { CSSProperties } from "react"

/**
 * The envelope drawing. Pure artwork (no state), so the letter component stays simple.
 * Cream paper with grain and folds, a floral lining, a wax seal that cracks in two,
 * a hand-tied tag, and pressed flowers tucked into the corner.
 */

const W = 320
const H = 220
const CX = 160
const CY = 116 // where the folds meet
const SCRIPT = "'Segoe Script','Bradley Hand','Snell Roundhand','Apple Chancery','Comic Sans MS',cursive"

export type EnvelopePics = { rose: string; daisy: string; sunflower: string } | null

function wax(cx: number, cy: number, r: number) {
  const n = 14
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const rr = r * (1 + 0.07 * Math.sin(i * 2.3) + 0.05 * Math.cos(i * 3.7))
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]
  })
  let d = ""
  for (let i = 0; i < n; i++) {
    const p0 = pts[i]
    const p1 = pts[(i + 1) % n]
    if (i === 0) {
      const pl = pts[n - 1]
      d += `M${(pl[0] + p0[0]) / 2},${(pl[1] + p0[1]) / 2}`
    }
    d += ` Q${p0[0]},${p0[1]} ${(p0[0] + p1[0]) / 2},${(p0[1] + p1[1]) / 2}`
  }
  return d + "Z"
}

const HEART = "M0 7 C-14 -3 -7 -14 0 -6 C7 -14 14 -3 0 7Z"

function Seal() {
  return (
    <svg width="80" height="80" viewBox="0 0 80 80" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id="ea-wax" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#f0707b" />
          <stop offset="0.5" stopColor="#c42d44" />
          <stop offset="1" stopColor="#7e0f23" />
        </radialGradient>
        <filter id="ea-wsh" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#3b0610" floodOpacity="0.5" />
        </filter>
      </defs>
      <path d={wax(40, 40, 30)} fill="url(#ea-wax)" filter="url(#ea-wsh)" />
      <ellipse cx="46" cy="70" rx="5" ry="6" fill="#8f1428" opacity="0.9" />
      <circle cx="40" cy="40" r="21.5" fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="2" />
      <circle cx="40" cy="41" r="21.5" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <g transform="translate(40 40) scale(1.15)">
        <path d={HEART} transform="translate(1 1.4)" fill="rgba(0,0,0,0.38)" />
        <path d={HEART} transform="translate(-0.7 -0.9)" fill="rgba(255,255,255,0.32)" />
        <path d={HEART} fill="#b01f38" />
      </g>
      <path d="M20 30 Q26 16 42 13" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function Leaf({ style }: { style: CSSProperties }) {
  return (
    <svg width="64" height="34" viewBox="0 0 64 34" style={{ position: "absolute", ...style }}>
      <defs>
        <linearGradient id="ea-leaf" x1="0" x2="1">
          <stop offset="0" stopColor="#4f7a3a" />
          <stop offset="1" stopColor="#8fb560" />
        </linearGradient>
      </defs>
      <path d="M2 17 C14 -2 46 -2 62 17 C46 36 14 36 2 17Z" fill="url(#ea-leaf)" />
      <path d="M4 17 H58" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
    </svg>
  )
}

export function EnvelopeArt({
  open,
  flapBehind,
  pics,
}: {
  open: boolean
  flapBehind: boolean
  pics: EnvelopePics
}) {
  const fill = { position: "absolute", left: 0, top: 0 } as const
  const eo = "cubic-bezier(.2,.7,.2,1)"
  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: H,
        perspective: 1100,
        animation: open ? "none" : "ea-float 3.4s ease-in-out infinite",
      }}
    >
      <style>{`@keyframes ea-float{50%{transform:translateY(-9px)}}@keyframes ea-ping{0%{transform:scale(.8);opacity:.8}100%{transform:scale(1.7);opacity:0}}`}</style>

      {/* soft shadow on the ground */}
      <div style={{ position: "absolute", left: 24, right: 24, bottom: -22, height: 22, borderRadius: "50%", background: "radial-gradient(closest-side,rgba(40,20,70,.35),transparent)", filter: "blur(3px)" }} />

      {/* inside of the envelope */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ ...fill, zIndex: 0 }}>
        <defs>
          <pattern id="ea-lin" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="14" height="14" fill="#5b3a9a" />
            <circle cx="7" cy="7" r="1.7" fill="#d5c4f2" />
            <circle cx="0" cy="0" r="1.2" fill="#d5c4f2" />
            <circle cx="14" cy="0" r="1.2" fill="#d5c4f2" />
            <circle cx="0" cy="14" r="1.2" fill="#d5c4f2" />
            <circle cx="14" cy="14" r="1.2" fill="#d5c4f2" />
          </pattern>
          <linearGradient id="ea-inshade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(20,0,50,.55)" />
            <stop offset="0.6" stopColor="rgba(20,0,50,.1)" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} rx="9" fill="url(#ea-lin)" />
        <rect width={W} height={H} rx="9" fill="url(#ea-inshade)" />
      </svg>

      {/* the letter, rising out */}
      <div
        style={{
          position: "absolute", left: 20, right: 20, top: 12, bottom: 12, zIndex: 2, borderRadius: 4,
          background: "linear-gradient(#fffdf6,#fff6e4)", boxShadow: "0 1px 4px rgba(60,30,20,.3)",
          transform: open ? "translateY(-132px)" : "none",
          transition: `transform 1.1s ${eo} .55s`,
        }}
      >
        <div style={{ fontFamily: SCRIPT, fontSize: 17, color: "#5b3a9a", textAlign: "center", marginTop: 12 }}>for you</div>
        <div style={{ margin: "10px 22px 0", height: 3, borderRadius: 2, background: "#e3d8f5" }} />
        <div style={{ margin: "8px 22px 0", height: 3, width: "62%", borderRadius: 2, background: "#e3d8f5" }} />
      </div>

      {/* front pocket: three folded flaps of paper */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ ...fill, zIndex: 3 }}>
        <defs>
          <clipPath id="ea-clip"><rect width={W} height={H} rx="9" /></clipPath>
          <linearGradient id="ea-pl" x1="0" x2="1"><stop offset="0" stopColor="#efe0c4" /><stop offset="1" stopColor="#e3cfa9" /></linearGradient>
          <linearGradient id="ea-pr" x1="1" x2="0"><stop offset="0" stopColor="#efe0c4" /><stop offset="1" stopColor="#e3cfa9" /></linearGradient>
          <linearGradient id="ea-pb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8eedb" /><stop offset="1" stopColor="#ebd9b8" /></linearGradient>
          <filter id="ea-ds" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="-1.5" stdDeviation="2.2" floodColor="#5a3a14" floodOpacity="0.28" /></filter>
          <filter id="ea-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.26  0 0 0 0 0.12  0 0 0 0.2 0" />
          </filter>
        </defs>
        <g clipPath="url(#ea-clip)">
          <path d={`M0 0 L${CX} ${CY} L0 ${H}Z`} fill="url(#ea-pl)" />
          <path d={`M${W} 0 L${CX} ${CY} L${W} ${H}Z`} fill="url(#ea-pr)" />
          <path d={`M0 ${H} L${CX} ${CY} L${W} ${H}Z`} fill="url(#ea-pb)" filter="url(#ea-ds)" />
          <path d={`M0 ${H} L${CX} ${CY} L${W} ${H}`} fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1.2" transform="translate(0 1)" />
          <path d={`M0 ${H} L${CX} ${CY} L${W} ${H}`} fill="none" stroke="rgba(110,80,40,.3)" strokeWidth="1" />
          <rect width={W} height={H} filter="url(#ea-grain)" />
        </g>
        <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="9" fill="none" stroke="rgba(110,80,40,.35)" />
      </svg>

      {/* the flap that opens (outside: paper, inside: floral lining) */}
      <div
        style={{
          position: "absolute", left: 0, top: 0, width: W, height: 130,
          transformOrigin: "50% 0", transformStyle: "preserve-3d", zIndex: flapBehind ? 1 : 4,
          transform: open ? "rotateX(180deg)" : "none",
          transition: "transform .85s cubic-bezier(.4,.1,.2,1) .2s",
        }}
      >
        <svg width={W} height="130" viewBox="0 0 320 130" style={{ ...fill, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", overflow: "visible" }}>
          <defs>
            <linearGradient id="ea-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6ecd8" /><stop offset="1" stopColor="#e6d2ac" /></linearGradient>
            <filter id="ea-fds" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#4a2c10" floodOpacity="0.35" /></filter>
          </defs>
          <path d={`M0 0 H${W} L${CX + 7} ${CY + 3} Q${CX} ${CY + 9} ${CX - 7} ${CY + 3}Z`} fill="url(#ea-fl)" filter="url(#ea-fds)" />
          <path d={`M0 0 H${W} L${CX + 7} ${CY + 3} Q${CX} ${CY + 9} ${CX - 7} ${CY + 3}Z`} fill="none" stroke="rgba(110,80,40,.35)" />
          <path d={`M10 2 L${CX} ${CY - 6} L${W - 10} 2`} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1.2" />
        </svg>
        <svg width={W} height="130" viewBox="0 0 320 130" style={{ ...fill, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg)", overflow: "visible" }}>
          <path d={`M0 0 H${W} L${CX + 7} ${CY + 3} Q${CX} ${CY + 9} ${CX - 7} ${CY + 3}Z`} fill="url(#ea-lin)" />
          <path d={`M0 0 H${W} L${CX + 7} ${CY + 3} Q${CX} ${CY + 9} ${CX - 7} ${CY + 3}Z`} fill="none" stroke="rgba(30,10,70,.5)" />
        </svg>
      </div>

      {/* wax seal: cracks into two halves */}
      <div style={{ position: "absolute", left: CX - 40, top: CY - 40, width: 80, height: 80, zIndex: 5 }}>
        <div style={{ position: "absolute", inset: 8, borderRadius: "50%", border: "2px solid rgba(200,45,70,.6)", animation: "ea-ping 1.9s ease-out infinite", visibility: open ? "hidden" : "visible" }} />
        {[0, 1].map((half) => (
          <div
            key={half}
            style={{
              position: "absolute", inset: 0,
              clipPath: half === 0 ? "inset(0 49.5% 0 0)" : "inset(0 0 0 49.5%)",
              transformOrigin: half === 0 ? "20% 60%" : "80% 60%",
              transform: open ? `translate(${half ? 30 : -30}px,46px) rotate(${half ? 28 : -28}deg)` : "none",
              opacity: open ? 0 : 1,
              transition: "transform .8s cubic-bezier(.5,0,.9,.5), opacity .6s ease .2s",
            }}
          >
            <Seal />
          </div>
        ))}
      </div>

      {/* hand-tied tag */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ ...fill, zIndex: 6, pointerEvents: "none", opacity: open ? 0 : 1, transition: "opacity .4s" }}>
        <path d="M166 144 C 190 172, 238 150, 262 161" fill="none" stroke="#c9a46a" strokeWidth="2" strokeLinecap="round" />
        <g transform="translate(252 150) rotate(14)">
          <path d="M-4 0 L28 0 L38 12 L38 54 L-14 54 L-14 12Z" fill="#dfc08e" stroke="rgba(90,60,20,.45)" />
          <circle cx="12" cy="8" r="3" fill="#f3e4c6" stroke="rgba(90,60,20,.5)" />
          <text x="12" y="34" textAnchor="middle" fontFamily={SCRIPT} fontSize="12.5" fill="#6b4220">open</text>
          <text x="12" y="48" textAnchor="middle" fontFamily={SCRIPT} fontSize="12.5" fill="#6b4220">me</text>
        </g>
      </svg>

      {/* pressed flowers tucked into the corner */}
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 140, height: 120, zIndex: 6, pointerEvents: "none" }}>
        <Leaf style={{ left: 54, bottom: 40, transform: "rotate(-28deg)" }} />
        <Leaf style={{ left: 8, bottom: 6, transform: "rotate(-70deg)" }} />
        {pics && (
          <>
            <img alt="" src={pics.sunflower} style={{ position: "absolute", left: -26, bottom: 2, width: 92, filter: "drop-shadow(0 3px 4px rgba(50,20,20,.4))", transform: "rotate(-14deg)" }} />
            <img alt="" src={pics.rose} style={{ position: "absolute", left: 44, bottom: -22, width: 80, filter: "drop-shadow(0 3px 4px rgba(50,20,20,.4))", transform: "rotate(18deg)" }} />
            <img alt="" src={pics.daisy} style={{ position: "absolute", left: 14, bottom: -26, width: 58, filter: "drop-shadow(0 3px 4px rgba(50,20,20,.4))", transform: "rotate(-30deg)" }} />
          </>
        )}
      </div>
    </div>
  )
}
