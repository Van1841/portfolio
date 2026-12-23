import { useEffect } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { useTheme } from '../lib/ThemeContext'

/**
 * Seasonal ambient backdrop: softer, lighter-feeling color gradients with zero blur filter repainting.
 * Winter Dusk (dark): velvet plum-slate with muted lavender, rose-quartz & pale sage aurora mist.
 * Spring Morning (light): warm alabaster-linen with soft blossom, periwinkle & sunlit sage washes.
 */
const glow = (a, b, alphaA, alphaB) =>
  `radial-gradient(66vmax 62vmax at 12% 10%, ${a}${alphaA}, transparent 68%), radial-gradient(60vmax 58vmax at 90% 94%, ${b}${alphaB}, transparent 68%)`

const WINTER_SETS = [
  `radial-gradient(52vmax 42vmax at 52% 20%, #e076a62e, transparent 70%), ${glow('#8f6ae8', '#f59f7a', '3a', '2d')}`,
  glow('#e0689f', '#6b8ee6', '36', '32'),
  glow('#4fd1b5', '#9278e8', '2c', '34'),
  glow('#f09d78', '#b978e8', '32', '30'),
]

const SPRING_SETS = [
  `radial-gradient(58vmax 46vmax at 54% 16%, #ffc7da99, transparent 68%), ${glow('#ffcfb0', '#d8c7ff', '88', '85')}`,
  glow('#ffb8d2', '#b9dcff', '80', '78'),
  glow('#b3e9d8', '#d9c6ff', '76', '80'),
  glow('#ffcfb2', '#f8bad4', '82', '76'),
]

const MOTES = Array.from({ length: 20 }, (_, i) => ({
  x: (i * 39 + 9) % 100,
  y: (i * 57 + 7) % 100,
  s: 1 + (i % 3),
  d: 3.5 + (i % 4),
  t: -((i * 11) % 7),
  winter: ['#ffc696', '#ff99be', '#c9abff', '#80ecd4', '#fff0e5'][i % 5],
  spring: ['#e8689b', '#8e6ce0', '#38a88c', '#e68452', '#c873b8'][i % 5],
}))

export default function Backdrop() {
  const { isDark } = useTheme()
  const sets = isDark ? WINTER_SETS : SPRING_SETS
  const { scrollYProgress } = useScroll()
  const o0 = useTransform(scrollYProgress, [0, 0.28, 0.52], [1, 0, 0])
  const o1 = useTransform(scrollYProgress, [0, 0.28, 0.52, 0.72], [0, 1, 0, 0])
  const o2 = useTransform(scrollYProgress, [0.28, 0.52, 0.76, 0.92], [0, 1, 0, 0])
  const o3 = useTransform(scrollYProgress, [0.54, 0.82, 1], [0, 1, 1])
  const ops = [o0, o1, o2, o3]

  const mx = useMotionValue(-600)
  const my = useMotionValue(-600)
  const sx = useSpring(mx, { stiffness: 45, damping: 22 })
  const sy = useSpring(my, { stiffness: 45, damping: 22 })

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const move = (e) => {
      mx.set(e.clientX - 360)
      my.set(e.clientY - 360)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my])

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
      style={{ background: isDark ? '#0e0a1a' : '#fcf4ee' }}
    >
      {sets.map((bg, i) => (
        <motion.div key={`${isDark ? 'w' : 's'}-${i}`} style={{ background: bg, opacity: ops[i], willChange: 'opacity' }} className="absolute inset-0" />
      ))}

      {/* Subtle architectural paper/grain dot texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(255,240,255,0.05) 1px, transparent 1px)'
            : 'radial-gradient(rgba(110,48,80,0.07) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Cursor-following soft light halo */}
      <motion.div
        style={{
          x: sx,
          y: sy,
          background: isDark
            ? 'radial-gradient(closest-side, rgba(255,168,204,0.16), transparent)'
            : 'radial-gradient(closest-side, rgba(255,255,255,0.68), transparent)',
          willChange: 'transform',
        }}
        className="pointer-events-none absolute left-0 top-0 hidden h-[720px] w-[720px] md:block"
      />

      {MOTES.map((st, i) => (
        <span
          key={i}
          aria-hidden
          className="bd-star"
          style={{
            left: `${st.x}%`,
            top: `${st.y}%`,
            width: st.s * 2,
            height: st.s * 2,
            background: isDark ? st.winter : st.spring,
            boxShadow: isDark ? `0 0 ${st.s * 6}px ${st.winter}` : `0 0 ${st.s * 3}px ${st.spring}55`,
            animationDuration: `${st.d}s`,
            animationDelay: `${st.t}s`,
          }}
        />
      ))}

      {/* Warm edge framing vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 44%, transparent 36%, rgba(8,5,16,0.52) 100%)'
            : 'radial-gradient(ellipse at 50% 42%, transparent 48%, rgba(212,162,172,0.22) 100%)',
        }}
      />
    </div>
  )
}
