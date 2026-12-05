import { useEffect } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'

const stops = [0, 0.2, 0.42, 0.62, 0.82, 1]
const base = ['#04020b', '#07030f', '#010709', '#09030c', '#02040d', '#040210']
const glowA = ['#b9a5ff', '#ff8fb1', '#8ef0d0', '#ffb88c', '#8ea8ff', '#ff8fb1']
const glowB = ['#ff8fb1', '#8ef0d0', '#b9a5ff', '#b9a5ff', '#ffb88c', '#8ef0d0']

/** Deep, colourful, slowly-shifting background with a soft light that follows the cursor. */
export default function Backdrop() {
  const { scrollYProgress } = useScroll()
  const bg = useTransform(scrollYProgress, stops, base)
  const a = useTransform(scrollYProgress, stops, glowA)
  const b = useTransform(scrollYProgress, stops, glowB)

  const mx = useMotionValue(-600)
  const my = useMotionValue(-600)
  const sx = useSpring(mx, { stiffness: 50, damping: 20 })
  const sy = useSpring(my, { stiffness: 50, damping: 20 })
  useEffect(() => {
    const move = (e) => {
      mx.set(e.clientX - 350)
      my.set(e.clientY - 350)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my])

  return (
    <motion.div style={{ backgroundColor: bg }} className="fixed inset-0 -z-10 overflow-hidden">
      {/* colour pockets: smaller and punchier so the dark stays dark */}
      <motion.div
        style={{ backgroundColor: a }}
        animate={{ x: ['-8%', '14%', '-8%'], y: ['-6%', '10%', '-6%'], scale: [1, 1.2, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-[12%] -top-[18%] h-[55vmax] w-[55vmax] rounded-full opacity-[0.16] blur-[120px]"
      />
      <motion.div
        style={{ backgroundColor: b }}
        animate={{ x: ['8%', '-14%', '8%'], y: ['6%', '-10%', '6%'], scale: [1.15, 0.95, 1.15] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-[22%] -right-[12%] h-[50vmax] w-[50vmax] rounded-full opacity-[0.13] blur-[130px]"
      />
      {/* cursor-following light */}
      <motion.div
        style={{ x: sx, y: sy, backgroundColor: a }}
        className="pointer-events-none absolute left-0 top-0 h-[700px] w-[700px] rounded-full opacity-[0.09] blur-[110px]"
      />
      {/* faint light beams */}
      <motion.div
        animate={{ opacity: [0.04, 0.09, 0.04], x: ['-4%', '4%', '-4%'] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0"
        style={{
          background:
            'conic-gradient(from 200deg at 50% -20%, transparent 0deg, rgba(185,165,255,0.5) 14deg, transparent 30deg, rgba(142,240,208,0.35) 48deg, transparent 66deg)',
          maskImage: 'linear-gradient(to bottom, #000, transparent 65%)',
          WebkitMaskImage: 'linear-gradient(to bottom, #000, transparent 65%)',
        }}
      />
      {/* vignette keeps the edges dark */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_35%,rgba(0,0,0,0.65)_100%)]" />
    </motion.div>
  )
}
