/**
 * Listens to the microphone and calls onBlow() when it hears a sustained puff of air
 * (blowing into the mic is loud, broadband noise). Returns a stop function.
 * onError is called if there is no mic, or permission is denied.
 */
export function startBlowDetector(onBlow: () => void, onError: (e: unknown) => void): () => void {
  let stopped = false
  let stream: MediaStream | null = null
  let ctx: AudioContext | null = null
  let raf = 0

  function stop() {
    stopped = true
    cancelAnimationFrame(raf)
    stream?.getTracks().forEach((t) => t.stop())
    ctx?.close().catch(() => {})
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    onError(new Error("no microphone support"))
    return stop
  }

  navigator.mediaDevices
    .getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
    .then((s) => {
      if (stopped) {
        s.getTracks().forEach((t) => t.stop())
        return
      }
      stream = s
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new AC()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      ctx.createMediaStreamSource(s).connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      let baseline = 0.01
      let hot = 0
      const tick = () => {
        if (stopped) return
        analyser.getFloatTimeDomainData(buf)
        let sum = 0
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
        const rms = Math.sqrt(sum / buf.length)
        baseline = baseline * 0.98 + rms * 0.02
        if (rms > Math.max(0.08, baseline * 3)) hot++
        else hot = Math.max(0, hot - 1)
        if (hot > 9) {
          stop()
          onBlow()
          return
        }
        raf = requestAnimationFrame(tick)
      }
      tick()
    })
    .catch(onError)

  return stop
}
