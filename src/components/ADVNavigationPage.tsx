import { useRef, useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence, useTransform, MotionValue } from 'framer-motion'

const BRANDS = [
  'KTM', 'Suzuki', 'SYM Motors', 'Triumph', 'Yamaha',
  'Aprilia', 'BMW Motorrad', 'Ducati', 'Husqvarna', 'Kawasaki',
  'Honda', 'Royal Enfield', 'Harley-Davidson',
]

const MODELS = [
  'WR125R', 'XTZ 250Z ADV', 'Tenere World Raid', 'Tenere 700',
  'Tenere 700 Rally', 'Super Tenere', 'XTZ 660', 'Tracer 9',
]

const ITEM_H = 58

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay },
})


function ArrowRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

interface ScrollSelectorProps {
  items: string[]
  selectedIndex: number
  onIndexChange: (i: number) => void
  confirmed: boolean
  onConfirm: () => void
}

function ScrollSelector({ items, selectedIndex, onIndexChange, confirmed, onConfirm }: ScrollSelectorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isScrolling = useRef(false)
  const scrollTimeout = useRef<ReturnType<typeof setTimeout>>()
  const [hovered, setHovered] = useState(false)

  const scrollToIndex = useCallback((idx: number, smooth = true) => {
    const el = containerRef.current
    if (!el) return
    el.scrollTo({ top: idx * ITEM_H, behavior: smooth ? 'smooth' : 'instant' })
  }, [])

  useEffect(() => {
    scrollToIndex(selectedIndex, false)
  }, [])

  const handleScroll = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    isScrolling.current = true
    clearTimeout(scrollTimeout.current)
    scrollTimeout.current = setTimeout(() => {
      const raw = el.scrollTop / ITEM_H
      const snapped = Math.round(raw)
      const clamped = Math.max(0, Math.min(items.length - 1, snapped))
      scrollToIndex(clamped)
      onIndexChange(clamped)
      isScrolling.current = false
    }, 80)
  }, [items.length, onIndexChange, scrollToIndex])

  const VISIBLE = 5
  const PAD = Math.floor(VISIBLE / 2) * ITEM_H

  return (
    <div className="relative w-[286px]" style={{ height: VISIBLE * ITEM_H }}>
      <div className="absolute inset-0 overflow-hidden rounded-[44px]">
        <div className="absolute rounded-[44px] bg-white/30" style={{ inset: '0 12px' }} />
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background: 'linear-gradient(to bottom, #f1eff0 0%, transparent 35%, transparent 65%, #f1eff0 100%)',
          }}
        />
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="absolute inset-0 overflow-y-scroll"
          style={{ scrollbarWidth: 'none' }}
        >
          <div style={{ paddingTop: PAD, paddingBottom: PAD }}>
            {items.map((item, i) => {
              const dist = Math.abs(i - selectedIndex)
              const opacity = dist === 0 ? 0.12 : dist === 1 ? 0.35 : dist === 2 ? 0.18 : 0.08
              return (
                <div
                  key={item}
                  style={{ height: ITEM_H, paddingLeft: '2.0rem' }}
                  className="flex items-center justify-start cursor-pointer select-none"
                  onClick={() => { onIndexChange(i); scrollToIndex(i) }}
                >
                  <span
                    className="font-chillax font-semibold text-2xl text-black transition-opacity duration-200 whitespace-nowrap"
                    style={{ opacity, letterSpacing: '0', lineHeight: '2rem' }}
                  >
                    {item}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="absolute left-0 right-0 z-20 pointer-events-none" style={{ top: PAD, height: ITEM_H }}>
        <div
          className="mx-0 h-full rounded-[44px] flex items-center justify-between px-6 cursor-pointer pointer-events-auto transition-all duration-300 relative overflow-hidden"
          style={{
            backdropFilter: 'blur(4px) saturate(160%)',
            WebkitBackdropFilter: 'blur(4px) saturate(160%)',
            background: confirmed
              ? 'linear-gradient(160deg, rgba(255,255,255,0.33) 0%, rgba(220,220,220,0.15) 100%)'
              : hovered
              ? 'rgba(255,255,255,1)'
              : 'linear-gradient(160deg, rgb(171 171 171 / 50%) 0%, rgb(255 255 255 / 0%) 100%)',
            border: '1px solid #D0D0D0',
            boxShadow: hovered
              ? '0px 3px 6px rgba(0,0,0,0.07), 0px 11px 11px rgba(0,0,0,0.05), 0px 26px 15px rgba(0,0,0,0.04), inset 0px 1px 0px rgba(255,255,255,1)'
              : '0px 3px 6px rgba(0,0,0,0.05), 0px 11px 11px rgba(0,0,0,0.04), 0px 26px 15px rgba(0,0,0,0.03), inset 0px 1px 0px rgba(255,255,255,0.9)',
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={onConfirm}
        >
          <div className="absolute inset-x-0 top-0 h-1/2 rounded-t-[44px] pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.55), transparent)' }} />
          <span className="font-chillax font-semibold text-2xl text-black whitespace-nowrap" style={{ letterSpacing: '0' }}>
            {items[selectedIndex]}
          </span>
          <ArrowRight />
        </div>
      </div>
    </div>
  )
}

interface Step3ScreenProps {
  confirmedModel: string
  contentOpacity: MotionValue<number>
  scrollIndicatorOpacity: MotionValue<number>
}

function Step3Screen({ confirmedModel, contentOpacity, scrollIndicatorOpacity }: Step3ScreenProps) {
  return (
    <motion.div
      key="step3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 flex flex-col"
    >
      <motion.div
        className="flex flex-col items-center pt-[clamp(56px,9vh,128px)]"
        style={{ opacity: contentOpacity }}
      >
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="font-mono text-[14px] text-black text-center"
        >
          Let's see how it fits the
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="font-chillax font-semibold text-[clamp(2.5rem,7vw,4.5rem)] text-black text-center leading-tight"
        >
          {confirmedModel}
        </motion.h1>
      </motion.div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{ opacity: scrollIndicatorOpacity }}
      >
        <motion.div
          className="flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          <p className="font-mono text-[13px] text-black/40">Scroll</p>
          <svg width="10" height="18" viewBox="0 0 10 18" fill="none" className="text-black/40">
            <path d="M5 1v16M1 13l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

type Step = 1 | 2 | 3

interface Props {
  scrollY: MotionValue<number>
  onStep3: () => void
}

export default function ADVNavigationPage({ scrollY, onStep3 }: Props) {
  const [step, setStep] = useState<Step>(1)
  const [brandIndex, setBrandIndex] = useState(4)
  const [modelIndex, setModelIndex] = useState(4)
  const [confirmedBrand, setConfirmedBrand] = useState<string | null>(null)
  const [confirmedModel, setConfirmedModel] = useState<string | null>(null)
  const [brandConfirmed, setBrandConfirmed] = useState(false)
  const [modelConfirmed, setModelConfirmed] = useState(false)

  const contentOpacity         = useTransform(scrollY, [0, 150], [1, 0])
  const heroBgOpacity          = useTransform(scrollY, [0, 280], [1, 0])
  const scrollIndicatorOpacity = useTransform(scrollY, [0, 80], [1, 0])

  const handleConfirmBrand = () => {
    const brand = BRANDS[brandIndex]
    setBrandConfirmed(true)
    setConfirmedBrand(brand)
    setTimeout(() => { setBrandConfirmed(false); setStep(2) }, 600)
  }

  const handleConfirmModel = () => {
    const model = MODELS[modelIndex]
    setModelConfirmed(true)
    setConfirmedModel(model)
    setTimeout(() => {
      setModelConfirmed(false)
      setStep(3)
      onStep3()
    }, 600)
  }

  const selectorLabel = step === 1 ? 'Select Your Brand' : 'Select Your Model'

  return (
    <div className="absolute inset-0 flex flex-col">

      <motion.div
        className="absolute inset-0 bg-[#f1eff0]"
        style={{ opacity: step === 3 ? heroBgOpacity : 1 }}
      />

      <div
        className="hidden md:block absolute left-0 top-0 bottom-0 pointer-events-none"
        style={{
          width: '250px', zIndex: 30,
          backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
          background: 'linear-gradient(to right, rgba(241,239,240,0.5) 0%, transparent 100%)',
          maskImage: 'linear-gradient(to right, black 45%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, black 45%, transparent 100%)',
        }}
      />
      <div
        className="hidden md:block absolute right-0 top-0 bottom-0 pointer-events-none"
        style={{
          width: '250px', zIndex: 30,
          backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
          background: 'linear-gradient(to left, rgba(241,239,240,0.5) 0%, transparent 100%)',
          maskImage: 'linear-gradient(to left, black 45%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to left, black 45%, transparent 100%)',
        }}
      />

      <div className="flex-1 relative z-20">
        <AnimatePresence mode="wait">
          {step === 3 ? (
            <Step3Screen
              key="step3"
              confirmedModel={confirmedModel ?? MODELS[modelIndex]}
              contentOpacity={contentOpacity}
              scrollIndicatorOpacity={scrollIndicatorOpacity}
            />
          ) : (
            <motion.div
              key="steps-1-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 flex flex-col items-center justify-center px-4 gap-10"
            >
              {/* Top text — fades per step, typewriter on step 2 heading */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`top-${step}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center"
                >
                  <p className="font-mono text-[14px] text-black text-center mb-1">
                    {step === 1 ? "Let's personalize your experience" : 'Great choice!'}
                  </p>
                  <h1 className="font-chillax font-semibold text-[clamp(2.5rem,8vw,4.5rem)] text-black text-center leading-tight">
                    {step === 1 ? 'ADV Navigation' : 'Love that brand'}
                  </h1>
                </motion.div>
              </AnimatePresence>

              {/* Selector row — persists across step 1→2, so counter and label animate in place */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                className="flex flex-col md:flex-row items-center gap-6 md:gap-10"
              >
                <div className="flex flex-col items-center md:items-start gap-1 order-first md:order-none" style={{ minWidth: 170, whiteSpace: 'nowrap' }}>
                  <p className="font-mono text-[13px] text-black/30">
                    {'Step '}
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={step}
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.18 }}
                        style={{ display: 'inline-block', verticalAlign: 'baseline' }}
                      >
                        {step}
                      </motion.span>
                    </AnimatePresence>
                    {' / 3'}
                  </p>
                  <p className="font-sans text-[18px] text-black">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={selectorLabel}
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.18 }}
                        style={{ display: 'inline-block', verticalAlign: 'baseline' }}
                      >
                        {selectorLabel}
                      </motion.span>
                    </AnimatePresence>
                  </p>
                </div>
                {step === 1 ? (
                  <ScrollSelector items={BRANDS} selectedIndex={brandIndex} onIndexChange={setBrandIndex} confirmed={brandConfirmed} onConfirm={handleConfirmBrand} />
                ) : (
                  <ScrollSelector items={MODELS} selectedIndex={modelIndex} onIndexChange={setModelIndex} confirmed={modelConfirmed} onConfirm={handleConfirmModel} />
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.footer
        {...fadeUp(0.65)}
        className="z-20 border-t border-black/10 flex items-center justify-between px-6 md:px-[184px] py-5"
      >
        <p className="font-mono text-[13px] text-black/60">ADV Navigation 2026©. All rights reserved.</p>
        <div className="flex gap-6">
          {['About', 'Invite', 'Help'].map((link) => (
            <a key={link} href="#" className="font-mono text-[13px] text-black/60 hover:text-black transition-colors">{link}</a>
          ))}
        </div>
      </motion.footer>
    </div>
  )
}
