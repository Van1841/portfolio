import { motion, useScroll, useSpring, useTransform } from 'motion/react'

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, restDelta: 0.001 })
  const left = useTransform(scaleX, (v) => `${v * 100}%`)
  return (
    <>
      <motion.div
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-[90] h-[2.5px] origin-left bg-gradient-to-r from-[var(--color-peach)] via-[var(--color-rose)] to-[var(--color-lilac)]"
      />
      <motion.span
        aria-hidden
        style={{ left }}
        className="pointer-events-none fixed top-[-3px] z-[91] -ml-1 h-2 w-2 rounded-full bg-[var(--accent-warm)]"
      />
    </>
  )
}
