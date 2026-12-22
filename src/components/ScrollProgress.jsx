import { motion, useScroll, useSpring, useTransform } from 'motion/react'

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, restDelta: 0.001 })
  const left = useTransform(scaleX, (v) => `${v * 100}%`)
  const spin = useTransform(scaleX, (v) => v * 1440)
  return (
    <>
      <motion.div
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-[90] h-[3px] origin-left bg-gradient-to-r from-peach via-mint to-rose"
      />
      {/* a little star rides the end of the bar */}
      <motion.span
        aria-hidden
        style={{ left, rotate: spin, textShadow: '0 0 10px rgba(255,185,213,.9)' }}
        className="pointer-events-none fixed top-[-7px] z-[91] -ml-2 text-[16px] leading-none text-[#fff0df]"
      >
        ✦
      </motion.span>
    </>
  )
}
