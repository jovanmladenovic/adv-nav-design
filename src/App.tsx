import { useState, useEffect, useRef } from 'react'
import { useMotionValue, MotionValue } from 'framer-motion'
import ADVNavigationPage from './components/ADVNavigationPage'
import ScrollSection from './components/ScrollSection'

const TOTAL_FRAMES = 290
const PX_PER_FRAME = 3
const TRANSITION_PX = 100
const MAX_SCROLL = TRANSITION_PX + TOTAL_FRAMES * PX_PER_FRAME + 200  // 1170

export interface SharedScrollY {
  scrollY: MotionValue<number>
}

export default function App() {
  const scrollY = useMotionValue(0)
  const step3Active = useRef(false)
  const touchStartY = useRef(0)
  const [canvasVisible, setCanvasVisible] = useState(false)

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!step3Active.current) return
      e.preventDefault()
      scrollY.set(Math.max(0, Math.min(MAX_SCROLL, scrollY.get() + e.deltaY)))
    }

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!step3Active.current) return
      e.preventDefault()
      const delta = touchStartY.current - e.touches[0].clientY
      touchStartY.current = e.touches[0].clientY
      scrollY.set(Math.max(0, Math.min(MAX_SCROLL, scrollY.get() + delta)))
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [scrollY])

  const handleStep3 = () => { step3Active.current = true; setCanvasVisible(true) }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <ADVNavigationPage scrollY={scrollY} onStep3={handleStep3} />
      <ScrollSection scrollY={scrollY} canvasVisible={canvasVisible} />
    </div>
  )
}
