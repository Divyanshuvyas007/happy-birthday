// ──────────────────────────────────────────────────────────────
//  Everything you need to swap lives here. Replace the dummy
//  paths with your real files (put them inside /public).
// ──────────────────────────────────────────────────────────────

export const friendName = "Her Name"

// The day you two became friends (YYYY-MM-DD). Approximate is fine!
export const friendshipStart = "2016-06-01"

// ── Lock screen (the very first thing she sees) ─────────────
export const lockTitle = "1 new surprise"
export const lockSender = "Messages"
export const lockMessage = "Open this when nobody is watching..."

// ── Her photo on the first page ──────────────────────────────
export const herPhoto = "/photos/her.jpg" // public/photos/her.jpg (a square-ish photo works best)

// ── Make a wish (birthday cake) ──────────────────────────────
export const cakeCandles = 5 // her age, or any number from 1 to 7
export const wishTitle = "Make a wish..."
export const wishHint = "Close your eyes, think of something you really want, then blow on your phone. Or just tap the candles."
export const wishDone = "Your wish is on its way. Happy birthday!"

// ── Best eight photos (one page) ─────────────────────────────
export const bestHeading = "Some of my favorite moments"
// "carousel" = one photo at a time with arrows (like last time) | "grid" = all eight at once
export const bestLayout: "carousel" | "grid" = "carousel"
export const bestMoreLabel = "wanna see more hehah"
export type BestPhoto = { src: string; caption: string }
export const bestPhotos: BestPhoto[] = [
  { src: "/photos/best-1.jpg", caption: "Day one" },
  { src: "/photos/best-2.jpg", caption: "Our first trip" },
  { src: "/photos/best-3.jpg", caption: "That terrible haircut" },
  { src: "/photos/best-4.jpg", caption: "Exam week survivors" },
  { src: "/photos/best-5.jpg", caption: "Matching outfits, again" },
  { src: "/photos/best-6.jpg", caption: "Your 18th" },
  { src: "/photos/best-7.jpg", caption: "Late night talks" },
  { src: "/photos/best-8.jpg", caption: "Us, always" },
]

// ── The rest of the photos: a collage built one by one ───────
// text shown on the starry-night page before the collage starts building
export const collageIntro = "After this even the therapist will need therapy... And we need MORE pictures. Anyways, enjoy 👉👈"
export const collageSong = "/audio/collage-song.mp3" // public/audio/collage-song.mp3
export const collageIntervalMs = 2200 // time between each new photo
// add as many as you like: public/photos/collage-1.jpg, collage-2.jpg ...
export const collagePhotos: string[] = Array.from({ length: 24 }, (_, i) => `/photos/collage-${i + 1}.jpg`)

// ── Video messages page ──────────────────────────────────────
export const videosHeading = "People who love you sent a few words"
export const videosSubheading =
  "Tap a video to play it. Turn your sound on."

export type VideoMessage = {
  name: string
  relation: string
  src: string // public/videos/...
  poster: string // public/videos/... (a still image of the video, optional)
}

export const videoMessages: VideoMessage[] = [
  { name: "Person One", relation: "Cousin", src: "/videos/message-1.mp4", poster: "/videos/poster-1.jpg" },
  { name: "Person Two", relation: "Classmate", src: "/videos/message-2.mp4", poster: "/videos/poster-2.jpg" },
  { name: "Person Three", relation: "Sister", src: "/videos/message-3.mp4", poster: "/videos/poster-3.jpg" },
  { name: "Person Four", relation: "Friend", src: "/videos/message-4.mp4", poster: "/videos/poster-4.jpg" },
  { name: "Me", relation: "Your oldest friend", src: "/videos/message-me.mp4", poster: "/videos/poster-me.jpg" },
]

// ── Last page ────────────────────────────────────────────────
export const finaleTitle = "type your message"
export const finaleLines = [
  "type your message",
  "type your message",
  "type your message",
]
