import { useRef, useEffect, useState, useCallback } from 'react'
import { useTransform, useMotionValue, animate, motion, MotionValue } from 'framer-motion'

const TOTAL_FRAMES = 290
const PX_PER_FRAME = 3
const PRELOAD_AHEAD = 20
const TRANSITION_PX = 100

const frameUrl = (n: number) => `/frames/image-${n}.jpg`

type OverlayPosition = 'bottom-center' | 'left-middle' | 'right-middle'

const OVERLAYS: { start: number; end: number; heading: string; sub: string; position: OverlayPosition }[] = [
  { start: 50,  end: 110, heading: 'Stay Connected on Any Road', sub: 'Real-time navigation wherever you ride.',      position: 'bottom-center' },
  { start: 130, end: 190, heading: 'Command at a Glance',        sub: 'Mounted perfectly within your line of sight.', position: 'bottom-center' },
  { start: 210, end: 265, heading: 'Your Route. Your Way.',      sub: 'ADV Navigation — precision for the wild.',     position: 'bottom-center' },
  { start: 270, end: 290, heading: 'Ride Further',               sub: 'More range, more adventure, more freedom.',    position: 'bottom-center' },
]

function TextOverlay({ heading, sub, progress, position = 'bottom-center' }: {
  heading: string
  sub: string
  progress: MotionValue<number>
  position?: OverlayPosition
}) {
  const opacity = useTransform(progress, [0, 0.15, 0.7, 1], [0, 1, 1, 0])
  const y = useTransform(progress, [0, 0.15], [24, 0])

  if (position === 'left-middle') {
    return (
      <motion.div
        className="absolute left-0 top-0 bottom-0 w-1/2 flex flex-col items-start justify-center pl-14 md:pl-20 pointer-events-none z-10"
        style={{ opacity }}
      >
        <motion.h2
          className="font-chillax font-semibold text-black text-left leading-tight"
          style={{ fontSize: 'clamp(1.75rem, 3.5vw, 3rem)', y }}
        >
          {heading}
        </motion.h2>
        <motion.p
          className="font-mono text-black/55 text-left mt-3 text-[clamp(13px,1.2vw,15px)]"
          style={{ y }}
        >
          {sub}
        </motion.p>
      </motion.div>
    )
  }

  if (position === 'right-middle') {
    return (
      <motion.div
        className="absolute right-0 top-0 bottom-0 w-1/2 flex flex-col items-start justify-center pl-10 md:pl-16 pointer-events-none z-10"
        style={{ opacity }}
      >
        <motion.h2
          className="font-chillax font-semibold text-black text-left leading-tight"
          style={{ fontSize: 'clamp(1.75rem, 3.5vw, 3rem)', y }}
        >
          {heading}
        </motion.h2>
        <motion.p
          className="font-mono text-black/55 text-left mt-3 text-[clamp(13px,1.2vw,15px)]"
          style={{ y }}
        >
          {sub}
        </motion.p>
      </motion.div>
    )
  }

  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-end pb-[12vh] pointer-events-none z-10" style={{ opacity }}>
      <motion.h2
        className="font-chillax font-semibold text-white text-center leading-tight"
        style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', y, textShadow: '0 2px 24px rgba(0,0,0,0.4)' }}
      >
        {heading}
      </motion.h2>
      <motion.p
        className="font-mono text-white/70 text-center mt-3 text-[clamp(13px,1.5vw,16px)]"
        style={{ y, textShadow: '0 1px 8px rgba(0,0,0,0.4)' }}
      >
        {sub}
      </motion.p>
    </motion.div>
  )
}

function ProgressPip({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.1, 0.9], [0.25, 1], { clamp: true })
  return <motion.div className="w-1 rounded-full bg-white" style={{ height: 24, opacity }} />
}

function Overlays({ frameIndex }: { frameIndex: MotionValue<number> }) {
  const p0 = useTransform(frameIndex, [OVERLAYS[0].start, OVERLAYS[0].end], [0, 1], { clamp: true })
  const p1 = useTransform(frameIndex, [OVERLAYS[1].start, OVERLAYS[1].end], [0, 1], { clamp: true })
  const p2 = useTransform(frameIndex, [OVERLAYS[2].start, OVERLAYS[2].end], [0, 1], { clamp: true })
  const p3 = useTransform(frameIndex, [OVERLAYS[3].start, OVERLAYS[3].end], [0, 1], { clamp: true })
  const progs = [p0, p1, p2, p3]
  return (
    <>
      {OVERLAYS.map((o, i) => (
        <TextOverlay key={i} heading={o.heading} sub={o.sub} progress={progs[i]} position={o.position} />
      ))}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1.5">
        {progs.map((p, i) => <ProgressPip key={i} progress={p} />)}
      </div>
    </>
  )
}


interface Props {
  scrollY: MotionValue<number>
  canvasVisible: boolean
}

export default function ScrollSection({ scrollY, canvasVisible }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imagesRef = useRef<(HTMLImageElement | null)[]>(Array(TOTAL_FRAMES + 1).fill(null))
  const currentFrameRef = useRef(1)
  const rafRef = useRef<number>()
  const [ready, setReady] = useState(false)

  // Fades the canvas in once when step 3 starts, with a brief delay so the
  // model name text is readable before the first scroll frame takes over.
  const canvasOpacity = useMotionValue(0)
  useEffect(() => {
    if (canvasVisible) animate(canvasOpacity, 1, { duration: 0.7, ease: 'easeOut', delay: 0.8 })
  }, [canvasVisible])

  const frameIndex = useTransform(
    scrollY,
    [TRANSITION_PX, TRANSITION_PX + TOTAL_FRAMES * PX_PER_FRAME],
    [1, TOTAL_FRAMES],
    { clamp: true },
  )

  const drawFrame = useCallback((n: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const img = imagesRef.current[n]
    if (!img?.complete) return

    const cw = canvas.width, ch = canvas.height
    const sw0 = img.naturalWidth, sh0 = img.naturalHeight
    const srcAspect = sw0 / sh0, dstAspect = cw / ch
    let sx = 0, sy = 0, sw = sw0, sh = sh0
    if (dstAspect > srcAspect) { sh = sw0 / dstAspect; sy = (sh0 - sh) / 2 }
    else { sw = sh0 * dstAspect; sx = (sw0 - sw) / 2 }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch)
  }, [])

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const { clientWidth, clientHeight } = canvas
    if (canvas.width !== clientWidth || canvas.height !== clientHeight) {
      canvas.width = clientWidth
      canvas.height = clientHeight
      drawFrame(currentFrameRef.current)
    }
  }, [drawFrame])

  useEffect(() => {
    const img = new Image()
    img.src = frameUrl(1)
    img.onload = () => { imagesRef.current[1] = img; resizeCanvas(); drawFrame(1); setReady(true) }
  }, [drawFrame, resizeCanvas])

  useEffect(() => {
    const obs = new ResizeObserver(resizeCanvas)
    if (canvasRef.current) obs.observe(canvasRef.current)
    return () => obs.disconnect()
  }, [resizeCanvas])

  useEffect(() => {
    if (!ready) return
    let i = 2
    const tick = () => {
      if (i > TOTAL_FRAMES) return
      const idx = i
      if (!imagesRef.current[idx]) {
        const img = new Image()
        img.src = frameUrl(idx)
        img.onload = () => {
          imagesRef.current[idx] = img
          if (idx === currentFrameRef.current) drawFrame(idx)
        }
        imagesRef.current[idx] = img
      }
      i++
      setTimeout(tick, 4)
    }
    tick()
  }, [ready, drawFrame])

  useEffect(() => {
    return frameIndex.on('change', (raw) => {
      const n = Math.round(Math.max(1, Math.min(TOTAL_FRAMES, raw)))
      if (n === currentFrameRef.current) return
      currentFrameRef.current = n

      for (let j = n; j <= Math.min(n + PRELOAD_AHEAD, TOTAL_FRAMES); j++) {
        if (!imagesRef.current[j]) {
          const img = new Image()
          img.src = frameUrl(j)
          img.onload = () => {
            imagesRef.current[j] = img
            if (j === currentFrameRef.current) drawFrame(j)
          }
          imagesRef.current[j] = img
        }
      }

      cancelAnimationFrame(rafRef.current!)
      rafRef.current = requestAnimationFrame(() => drawFrame(n))
    })
  }, [frameIndex, drawFrame])

  return (
    <motion.div className="absolute inset-0" style={{ opacity: canvasOpacity }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ display: ready ? 'block' : 'none' }}
      />
      {!ready && <div className="absolute inset-0 bg-[#1a1a1a]" />}
      <div
        className="absolute inset-0 pointer-events-none z-[5]"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 40%, transparent 60%, rgba(0,0,0,0.18) 100%)' }}
      />
      <Overlays frameIndex={frameIndex} />
    </motion.div>
  )
}
