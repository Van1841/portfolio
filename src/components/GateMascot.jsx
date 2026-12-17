import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

// Real, separately-illustrated expression/pose frames (same set finalized in the
// standalone mascot project) — cross-faded, never faked with CSS on one flat image.
const FRAMES = Array.from({ length: 9 }, (_, i) => `/frames/f0${i}.png`)

const NEUTRAL = 0
const UP = 3 // cursor above her — surprised, eyebrows up
const DOWN = 5 // cursor below her — shy, looking down
const LEFT = 4 // cursor to her left — wink, hand on cheek
const RIGHT = 6 // cursor to her right — laughing, waving
const CLOSE = 8 // cursor right on top of her — big laugh

const REACTION_FRAMES = [4, 6, 8, 3]
const REACTION_HOLD_MS = 1300
const CLOSE_RADIUS_FACTOR = 0.35
const FADE_S = 0.6

/**
 * The fully-formed mascot: her real artwork, reacting to where the cursor actually is.
 * `frozen` holds her on the neutral frame and ignores the cursor — used while the gate
 * is zooming into her laptop, so the screen overlay stays aligned and nothing distracts.
 */
export default function GateMascot({ frozen = false }) {
  const wrapRef = useRef(null)
  const [frame, setFrame] = useState(NEUTRAL)
  const frameRef = useRef(NEUTRAL)
  const reactingUntilRef = useRef(0)

  useEffect(() => {
    FRAMES.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  const goTo = (next) => {
    if (next !== frameRef.current) {
      frameRef.current = next
      setFrame(next)
    }
  }

  useEffect(() => {
    if (frozen) goTo(NEUTRAL)
  }, [frozen])

  useEffect(() => {
    const handleMove = (e) => {
      if (frozen) return
      if (Date.now() < reactingUntilRef.current) return
      const el = wrapRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const dist = Math.hypot(dx, dy)
      const closeRadius = r.width * CLOSE_RADIUS_FACTOR

      if (dist < closeRadius) {
        goTo(CLOSE)
      } else if (Math.abs(dy) > Math.abs(dx)) {
        goTo(dy < 0 ? UP : DOWN)
      } else {
        goTo(dx < 0 ? LEFT : RIGHT)
      }
    }
    window.addEventListener('pointermove', handleMove)
    return () => window.removeEventListener('pointermove', handleMove)
  }, [frozen])

  const handleClick = () => {
    if (frozen) return
    const pick = REACTION_FRAMES[Math.floor(Math.random() * REACTION_FRAMES.length)]
    reactingUntilRef.current = Date.now() + REACTION_HOLD_MS
    goTo(pick)
    setTimeout(() => {
      reactingUntilRef.current = 0
    }, REACTION_HOLD_MS)
  }

  return (
    <div ref={wrapRef} onClick={handleClick} className="absolute inset-0" style={{ cursor: 'pointer' }}>
      <AnimatePresence>
        <motion.img
          key={frame}
          src={FRAMES[frame]}
          draggable={false}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: FADE_S, ease: [0.4, 0, 0.2, 1] }}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </AnimatePresence>
    </div>
  )
}
