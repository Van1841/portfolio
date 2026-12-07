import { motion } from 'motion/react'

const SOFT = (stop) => ({
  WebkitMaskImage: `radial-gradient(closest-side, #000 ${stop}%, transparent 100%)`,
  maskImage: `radial-gradient(closest-side, #000 ${stop}%, transparent 100%)`,
})

/**
 * Loud pop-colour light behind a window or phone: two rainbows turning in opposite directions plus a pulse
 * tinted by `tint`. Only transforms move, so it stays cheap. Place it inside a `relative` box; it spills past the edges.
 */
export default function Aura({ tint = '#ff5fa2', on = true, spread = '-inset-24', className = '' }) {
  return (
    <motion.div aria-hidden className={`pointer-events-none absolute ${spread} ${className}`} animate={{ opacity: on ? 1 : 0.3 }} transition={{ duration: 0.8 }}>
      <motion.div
        className="absolute inset-0 rounded-full will-change-transform"
        style={{ background: 'conic-gradient(from 0deg, #ff2d87, #ffb800, #2dffb3, #2d8bff, #b14dff, #ff2d87)', opacity: 0.95, ...SOFT(42) }}
        animate={{ rotate: 360 }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute inset-[12%] rounded-full will-change-transform"
        style={{ background: 'conic-gradient(from 90deg, #00f0ff, #ff3d81, #ffe14d, #8b5cff, #00f0ff)', opacity: 0.75, mixBlendMode: 'screen', ...SOFT(30) }}
        animate={{ rotate: -360 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute inset-[25%] rounded-full"
        style={SOFT(15)}
        animate={{ backgroundColor: tint, scale: [1, 1.14, 1], opacity: [0.6, 0.95, 0.6] }}
        transition={{ backgroundColor: { duration: 0.6 }, scale: { duration: 4, repeat: Infinity }, opacity: { duration: 4, repeat: Infinity } }}
      />
    </motion.div>
  )
}
