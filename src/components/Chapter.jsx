import { motion } from 'motion/react'

/** Section label ("01 — About"). Voice for the section plays automatically when you scroll to it. */
export default function Chapter({ num, title }) {
  return (
    <div className="flex items-center gap-4 text-xs tracking-wide text-white/60">
      <span className="text-peach">{num}</span>
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        style={{ originX: 0 }}
        className="h-px w-14 bg-white/30"
      />
      <motion.span
        initial={{ opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ delay: 0.25, duration: 0.7 }}
      >
        {title}
      </motion.span>
      <motion.span
        aria-hidden
        initial={{ opacity: 0, scale: 0, rotate: -90 }}
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 220, damping: 12 }}
        className="text-rose"
      >
        ✦
      </motion.span>
    </div>
  )
}
