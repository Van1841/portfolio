import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import BlinkingAvatar from './BlinkingAvatar'

const POKE_MS = 2200 // how long that lasts before she goes back to tracking scroll

const lerp = (a, b, t) => a + (b - a) * t
const clamp01 = (v) => Math.max(0, Math.min(1, v))
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

/**
 * One avatar photo that lives pinned small over the nav's (invisible) anchor button at rest,
 * then flies down to settle into the Contact widget's header badge as that section comes into
 * view. Driven every frame off the real screen positions of those two anchors, so it tracks
 * resizes/layout shifts instead of a fixed scroll-percentage guess.
 * Click her while she's small and idle, and she pops up big and blinks for a couple seconds.
 * (The About section has its own separate, static copy of her — see About.jsx.)
 */
export default function FloatingAvatar() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const size = useMotionValue(36)
  const opacity = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 120, damping: 20, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 120, damping: 20, mass: 0.6 })
  const ssize = useSpring(size, { stiffness: 140, damping: 16 })
  const sopacity = useSpring(opacity, { stiffness: 170, damping: 26 })
  const [big, setBig] = useState(false)
  const bigRef = useRef(false)
  const idleRef = useRef(false)
  const [clickable, setClickable] = useState(false)
  const pokedRef = useRef(false)
  const pokeTimeout = useRef(null)
  const landedRef = useRef(false)

  useEffect(() => {
    let raf
    const tick = () => {
      const navEl = document.getElementById('nav-avatar-anchor')
      if (!navEl) {
        raf = requestAnimationFrame(tick)
        return
      }

      let target
      let nowBig
      let fade = 1
      let idle = false

      if (pokedRef.current) {
        // fills the actual empty gap between the nav and the "Building at..." tagline line,
        // so she lands above it instead of overlapping the headline or that text
        const tagEl = document.getElementById('hero-tagline')
        const navBottom = navEl.getBoundingClientRect().bottom
        const gapTop = navBottom + 20
        const gapBottom = tagEl ? tagEl.getBoundingClientRect().top - 16 : window.innerHeight * 0.5
        const gapHeight = Math.max(80, gapBottom - gapTop)

        const pokeSize = clamp(Math.min(gapHeight, window.innerWidth * 0.46), 120, 320)
        const cx = clamp(window.innerWidth * 0.22, pokeSize / 2 + 12, window.innerWidth - pokeSize / 2 - 12)
        const cyMin = gapTop + pokeSize / 2
        const cyMax = Math.max(cyMin, gapBottom - pokeSize / 2)
        const cy = clamp(gapTop + gapHeight / 2, cyMin, cyMax)
        target = { x: cx, y: cy, size: pokeSize }
        nowBig = true
      } else {
        const vh = window.innerHeight
        const navR = navEl.getBoundingClientRect()
        target = { x: navR.left + navR.width / 2, y: navR.top + navR.height / 2, size: navR.width }
        nowBig = false
        let contactT = 0

        const contactEl = document.getElementById('contact-avatar-anchor')
        if (contactEl) {
          const cR = contactEl.getBoundingClientRect()
          if (cR.top < vh * 1.15 && cR.bottom > -vh * 0.2) {
            // starts the approach while the badge is still below the fold, so the flight
            // across the screen is long enough to actually notice before she lands
            contactT = clamp01(1 - (cR.top - vh * 0.35) / (vh * 1.1))
            target = {
              x: lerp(target.x, cR.left + cR.width / 2, contactT),
              y: lerp(target.y, cR.top + cR.height / 2, contactT),
              size: lerp(target.size, cR.width, contactT),
            }
            nowBig = false
            // fades out right as she lands — ContactChat reveals its own badge photo the instant this fires
            fade = 1 - clamp01((contactT - 0.93) / 0.07)
            const landed = contactT > 0.9
            if (landed !== landedRef.current) {
              landedRef.current = landed
              window.dispatchEvent(new CustomEvent('avatar-landed', { detail: landed }))
            }
          }
        }

        idle = contactT < 0.05
      }

      x.set(target.x - target.size / 2)
      y.set(target.y - target.size / 2)
      size.set(target.size)
      opacity.set(fade)
      if (nowBig !== bigRef.current) {
        bigRef.current = nowBig
        setBig(nowBig)
      }
      if (idle !== idleRef.current) {
        idleRef.current = idle
        setClickable(idle)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [x, y, size, opacity])

  useEffect(() => () => clearTimeout(pokeTimeout.current), [])

  const poke = () => {
    if (!idleRef.current || pokedRef.current) return
    pokedRef.current = true
    clearTimeout(pokeTimeout.current)
    pokeTimeout.current = setTimeout(() => {
      pokedRef.current = false
    }, POKE_MS)
  }

  return (
    <motion.div
      onClick={poke}
      style={{ x: sx, y: sy, width: ssize, height: ssize, opacity: sopacity, pointerEvents: clickable ? 'auto' : 'none' }}
      whileHover={clickable ? { scale: 1.08 } : undefined}
      whileTap={clickable ? { scale: 0.94 } : undefined}
      className={`fixed left-0 top-0 z-[90] overflow-hidden rounded-full shadow-xl ring-1 ring-white/25 ${clickable ? 'cursor-pointer' : ''}`}
    >
      <BlinkingAvatar autoBlinkEnabled={big} />
    </motion.div>
  )
}
