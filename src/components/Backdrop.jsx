import { useEffect } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'

/**
 * Deep, colourful background. Only cheap, GPU-friendly things animate here
 * (opacity + transform on pre-painted gradient layers: no blur filters, no repainting while scrolling).
 */
const glow = (a, b) =>
  `radial-gradient(60vmax 60vmax at 8% 6%, ${a}2b, transparent 70%), radial-gradient(55vmax 55vmax at 95% 100%, ${b}22, transparent 70%)`

const SETS = [
  // Lavender + peach for the opening, then blush, mint, and buttercream in a
  // slow scroll-linked sequence. Muted enough to sit behind the dark content.
  glow('#c6a9ff', '#ffd0ad'),
  glow('#ffb9d5', '#c6a9ff'),
  glow('#9cebd9', '#b7c8ff'),
  glow('#ffd0ad', '#c6a9ff'),
]

export default function Backdrop() {
  const { scrollYProgress } = useScroll()
  const o0 = useTransform(scrollYProgress, [0, 0.25, 0.5], [1, 0, 0])
  const o1 = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.7], [0, 1, 0, 0])
  const o2 = useTransform(scrollYProgress, [0.25, 0.5, 0.75, 0.9], [0, 1, 0, 0])
  const o3 = useTransform(scrollYProgress, [0.5, 0.8, 1], [0, 1, 1])
  const ops = [o0, o1, o2, o3]

  const mx = useMotionValue(-600)
  const my = useMotionValue(-600)
  const sx = useSpring(mx, { stiffness: 50, damping: 20 })
  const sy = useSpring(my, { stiffness: 50, damping: 20 })
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const move = (e) => {
      mx.set(e.clientX - 350)
      my.set(e.clientY - 350)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my])

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#05030c]">
      {SETS.map((bg, i) => (
        <motion.div key={i} style={{ background: bg, opacity: ops[i], willChange: 'opacity' }} className="absolute inset-0" />
      ))}
      {/* cursor-following light (a plain gradient moved with transform) */}
      <motion.div
        style={{
          x: sx,
          y: sy,
          background: 'radial-gradient(closest-side, rgba(255,222,230,0.16), transparent)',
          willChange: 'transform',
        }}
        className="pointer-events-none absolute left-0 top-0 hidden h-[700px] w-[700px] md:block"
      />
      {/* vignette keeps the edges dark */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_35%,rgba(0,0,0,0.65)_100%)]" />
    </div>
  )
}
