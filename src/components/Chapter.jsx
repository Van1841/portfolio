import { motion } from 'motion/react'

/** Minimal editorial chapter marker with scroll-drawn hairline rule. */
export default function Chapter({ num, title }) {
  return (
    <div className="flex items-center gap-3.5 text-xs tracking-[0.08em] text-[var(--fg-subtle)]">
      <span className="font-mono tabular-nums text-[var(--accent-warm)]">{num}</span>
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-8% 0px' }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ originX: 0 }}
        className="h-px w-12 bg-[var(--line-strong)]"
      />
      <motion.span
        initial={{ opacity: 0, x: -8 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-8% 0px' }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="font-medium uppercase text-[var(--fg-muted)]"
      >
        {title}
      </motion.span>
    </div>
  )
}
