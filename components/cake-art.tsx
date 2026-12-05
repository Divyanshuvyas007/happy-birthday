/**
 * The birthday cake drawing. Pure artwork (no state).
 * Bright candles, fuchsia and coral icing, cherries and sprinkles, so it pops
 * in front of lavender and beige. Each candle has a flame, a glow and a puff of smoke.
 */

const CANDLE_COLORS = ["#00c2b8", "#ffd23a", "#ff7b2e", "#f2379b", "#7a2aa8"]
const SPRINKLES = ["#ffd23a", "#00c2b8", "#ff7b2e", "#ffffff", "#7a2aa8", "#d6203f"]
const SCRIPT = "'Segoe Script','Bradley Hand','Snell Roundhand','Apple Chancery','Comic Sans MS',cursive"

function candleXs(n: number) {
  if (n <= 1) return [160]
  const from = 112
  const to = 208
  return Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1))
}

function Drips({ x0, x1, y, color, lens }: { x0: number; x1: number; y: number; color: string; lens: number[] }) {
  const n = lens.length
  const step = (x1 - x0) / n
  return (
    <g>
      <rect x={x0} y={y - 6} width={x1 - x0} height="14" rx="7" fill={color} />
      {lens.map((len, i) => (
        <g key={i}>
          <rect x={x0 + step * i + step * 0.18} y={y} width={step * 0.64} height={len} rx={step * 0.32} fill={color} />
          <rect x={x0 + step * i + step * 0.3} y={y + 2} width="2.5" height={len * 0.55} rx="1.2" fill="rgba(255,255,255,.4)" />
        </g>
      ))}
    </g>
  )
}

export function CakeArt({
  lit,
  onCandle,
  label = "Happy Birthday",
}: {
  lit: boolean[]
  onCandle?: (i: number) => void
  label?: string
}) {
  const xs = candleXs(lit.length)
  return (
    <svg viewBox="0 0 320 350" width="320" height="350" style={{ maxWidth: "100%", height: "auto", overflow: "visible", display: "block" }}>
      <style>{`@keyframes ck-flick{0%,100%{transform:scale(1,1) rotate(-2deg)}25%{transform:scale(.92,1.1) rotate(2.5deg)}50%{transform:scale(1.05,.93) rotate(-1deg)}75%{transform:scale(.94,1.07) rotate(1.5deg)}}@keyframes ck-smoke{0%{opacity:.9;transform:translateY(0)}100%{opacity:0;transform:translateY(-30px)}}`}</style>
      <defs>
        <linearGradient id="ck-cream" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="1" stopColor="#f3e2c6" />
        </linearGradient>
        <linearGradient id="ck-plate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6dcec" />
        </linearGradient>
        <radialGradient id="ck-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="rgba(255,205,70,.6)" />
          <stop offset="1" stopColor="rgba(255,205,70,0)" />
        </radialGradient>
        <linearGradient id="ck-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff8a1f" />
          <stop offset="1" stopColor="#ffe066" />
        </linearGradient>
        <clipPath id="ck-bot"><rect x="36" y="222" width="248" height="90" rx="16" /></clipPath>
        <clipPath id="ck-top"><rect x="80" y="148" width="160" height="78" rx="14" /></clipPath>
      </defs>

      {/* plate and shadow */}
      <ellipse cx="160" cy="324" rx="146" ry="20" fill="rgba(40,20,70,.28)" />
      <ellipse cx="160" cy="314" rx="146" ry="22" fill="url(#ck-plate)" stroke="rgba(0,0,0,.1)" />

      {/* bottom tier */}
      <g clipPath="url(#ck-bot)">
        <rect x="36" y="222" width="248" height="90" fill="url(#ck-cream)" />
        <rect x="36" y="262" width="248" height="10" fill="#f2379b" />
        <rect x="36" y="262" width="248" height="3" fill="rgba(255,255,255,.35)" />
        <text x="160" y="298" textAnchor="middle" fontFamily={SCRIPT} fontSize="21" fill="#cf1236">{label}</text>
        {Array.from({ length: 18 }, (_, i) => (
          <rect key={i} x={44 + ((i * 41) % 226)} y={236 + ((i * 17) % 20)} width="9" height="3.4" rx="1.7"
            fill={SPRINKLES[i % SPRINKLES.length]} transform={`rotate(${(i * 53) % 180} ${48 + ((i * 41) % 226)} ${238 + ((i * 17) % 20)})`} />
        ))}
      </g>
      <rect x="36" y="222" width="248" height="90" rx="16" fill="none" stroke="rgba(120,80,40,.25)" />
      <Drips x0={36} x1={284} y={224} color="#f2379b" lens={[16, 28, 12, 24, 18, 30, 14, 22, 16, 26, 12, 20]} />
      <ellipse cx="160" cy="222" rx="124" ry="17" fill="#fffdf8" stroke="rgba(120,80,40,.2)" />

      {/* top tier */}
      <g clipPath="url(#ck-top)">
        <rect x="80" y="148" width="160" height="78" fill="url(#ck-cream)" />
        <rect x="80" y="188" width="160" height="9" fill="#ff7b2e" />
        <rect x="80" y="188" width="160" height="3" fill="rgba(255,255,255,.35)" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={86 + ((i * 47) % 146)} y={202 + ((i * 13) % 16)} width="9" height="3.4" rx="1.7"
            fill={SPRINKLES[(i + 2) % SPRINKLES.length]} transform={`rotate(${(i * 71) % 180} ${90 + ((i * 47) % 146)} ${204 + ((i * 13) % 16)})`} />
        ))}
      </g>
      <rect x="80" y="148" width="160" height="78" rx="14" fill="none" stroke="rgba(120,80,40,.25)" />
      <Drips x0={80} x1={240} y={150} color="#ff7b2e" lens={[14, 24, 10, 20, 16, 26, 12, 18]} />
      <ellipse cx="160" cy="148" rx="80" ry="13" fill="#fffdf8" stroke="rgba(120,80,40,.2)" />

      {/* cherries */}
      {[58, 108, 212, 262].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 222 : 220})`}>
          <path d="M0 -6 Q4 -22 12 -26" fill="none" stroke="#3b7a2a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="0" r="9" fill="#d6203f" />
          <circle cx="-3" cy="-3" r="2.6" fill="rgba(255,255,255,.7)" />
        </g>
      ))}

      {/* candles */}
      {xs.map((x, i) => (
        <g key={i} transform={`translate(${x} 152)`}>
          <ellipse cx="0" cy="1" rx="8" ry="3" fill="rgba(0,0,0,.18)" />
          <rect x="-5" y="-50" width="10" height="50" rx="2.5" fill={CANDLE_COLORS[i % CANDLE_COLORS.length]} />
          {[-38, -26, -14].map((y) => (
            <path key={y} d={`M-5 ${y + 6} L5 ${y - 2}`} stroke="rgba(255,255,255,.75)" strokeWidth="3" />
          ))}
          <rect x="-3.5" y="-50" width="2" height="50" rx="1" fill="rgba(255,255,255,.35)" />
          <line x1="0" y1="-50" x2="0" y2="-56" stroke="#3a2a22" strokeWidth="1.6" strokeLinecap="round" />

          <g transform="translate(0 -56)">
            <g style={{ opacity: lit[i] ? 1 : 0, transition: "opacity .35s" }}>
              <circle cx="0" cy="-13" r="20" fill="url(#ck-glow)" />
              <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%", animation: `ck-flick ${0.9 + (i % 3) * 0.15}s ease-in-out ${i * 0.17}s infinite` }}>
                <path d="M0 0 C8 -6 7 -17 0 -30 C-7 -17 -8 -6 0 0Z" fill="url(#ck-flame)" />
                <path d="M0 -1 C3.4 -5 3.4 -11 0 -18 C-3.4 -11 -3.4 -5 0 -1Z" fill="#fff6c7" />
              </g>
            </g>
            <path d="M0 -4 C-7 -16 7 -28 0 -40 C-5 -50 5 -58 0 -68" fill="none" stroke="rgba(255,255,255,.85)" strokeWidth="2.2" strokeLinecap="round"
              style={{ opacity: 0, animation: lit[i] ? "none" : "ck-smoke 2.2s ease-out forwards" }} />
          </g>

          <rect x="-16" y="-92" width="32" height="104" fill="transparent" style={{ cursor: lit[i] ? "pointer" : "default" }} onClick={() => onCandle?.(i)} />
        </g>
      ))}
    </svg>
  )
}
