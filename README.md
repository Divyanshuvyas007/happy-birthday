# Setup: new birthday site pieces

## 1. Colours (lavender, lilac, beige)
Open theme-lavender.css. In app/globals.css, replace the values of the same variable names
inside your existing  :root { }  and  .dark { }  blocks (background, foreground, card, primary,
secondary, muted, accent, border, ring ...). Everything else follows automatically.
The flowers, the cake and the confetti use bright red, orange, hot pink, yellow, white and teal
so they pop in front of the purple and beige.

## 2. Copy the files into your project (same paths)
lib/
  flower-engine.ts      realistic flowers + burst
  confetti.ts           NEW
  blow-detector.ts      NEW  (mic "blow out the candles")
  media-config.ts       NEW  every dummy path / name / line to swap
components/
  lock-screen.tsx       NEW  first page: phone lock screen
  her-photo.tsx         NEW  her photo in a ring with flowers (replaces the mascot)
  flower-rain.tsx       replaces yours
  flower-burst.tsx      NEW
  envelope-art.tsx      NEW
  envelope-letter.tsx   replaces yours
  cake-art.tsx          NEW
  wish-cake.tsx         NEW  make a wish: blow with the mic or tap the candles, then confetti
  best-eight.tsx        NEW
  memory-collage.tsx    NEW
  video-messages.tsx    NEW
  finale.tsx            NEW
Your lib/birthday-content.ts stays as it is (the letter still reads letterHeading,
letterParagraphs (string[]), letterSignoff, letterSignature).

## 3. Replace birthday.tsx
Replace your old birthday.tsx (the one that exports `Birthday`) with components/birthday.tsx from
this package. It already contains the whole flow:
lock → question → letter → wish → best photos → collage → videos → finale
(flowers only on the question page; the burst happens when the envelope seal is tapped).
It still reads `question` from your lib/birthday-content.ts, and the letter still reads
letterHeading, letterParagraphs (string[]), letterSignoff, letterSignature from the same file.
If `Yes!` / `No` look slightly different from before, tweak their classNames inside that file.

You do NOT need to touch app/page.tsx or app/layout.tsx.

## 4. Media to add inside /public
- photos/her.jpg                                   her photo (first page + lock screen background)
- photos/best-1.jpg ... best-8.jpg                 your 8 best
- photos/collage-1.jpg ... collage-N.jpg           the rest (set N in media-config)
- audio/collage-song.mp3
- videos/message-1.mp4 ... message-4.mp4, message-me.mp4 (+ poster-1.jpg ...)  PORTRAIT videos
  (5 videos: 4 people + you. Edit names in media-config.ts)
Then edit lib/media-config.ts: her name, the date you met, the notification text,
number of candles (her age), captions, closing lines.

## 5. Notes
- The wish page asks for the microphone only when she taps "Blow with the mic". If she says no
  (or the mic is quiet), tapping the candles works too. The mic needs the site on https (Vercel is).
- Phones only allow sound after a tap: the lock screen tap, the collage "Start" button and the
  mic button cover that.
- Compress photos (~300 KB each) and videos (under ~15 MB) or the pages will be slow.
