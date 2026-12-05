import { motion } from 'motion/react'
import { marqueeItems, skills } from '../data'
import { spotlight } from '../lib/spotlight'
import Chapter from './Chapter'
import HoverText from './HoverText'
import Tilt from './Tilt'
import Marquee from './Marquee'

const ACCENTS = ['#ffb88c', '#b9a5ff', '#8ef0d0', '#ff8fb1', '#8ea8ff', '#ffd27a']

export default function Skills() {

  return (
    <section id="skills" className="relative py-12 md:py-16">
      <div className="px-5 md:px-10">
        <Chapter id="skills" num="04" title="Toolkit" />
        <h2 className="mt-8 font-display text-[clamp(2.2rem,5vw,4.4rem)] font-medium leading-[1.05] tracking-tight">
          <HoverText>Things I </HoverText>
          <HoverText className="stroke-text">build with</HoverText>
        </h2>
      </div>

      <div className="mt-8 grid gap-4 px-5 sm:grid-cols-2 md:px-10 lg:grid-cols-3">
        {skills.map((g, gi) => (
          <motion.div
            key={g.group}
            initial={{ opacity: 0, y: 50, rotateX: -12 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '-8%' }}
            transition={{ delay: (gi % 3) * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <Tilt max={5}>
            <div onMouseMove={spotlight} className="glass spot glow-border h-full rounded-3xl p-6">
            <div className="flex items-center gap-2 text-sm" style={{ color: ACCENTS[gi % ACCENTS.length] }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENTS[gi % ACCENTS.length] }} />
              {g.group}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <motion.span
                  key={s}
                  whileHover={{ y: -4, scale: 1.06 }}
                  style={{ "--c": ACCENTS[gi % ACCENTS.length] }}
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85 transition-colors hover:border-[var(--c)] hover:text-[var(--c)]"
                >
                  {s}
                </motion.span>
              ))}
            </div>
            </div>
            </Tilt>
          </motion.div>
        ))}
      </div>

      <div className="mt-10 space-y-2">
        <Marquee items={marqueeItems} baseVelocity={-1} className="text-[clamp(1rem,1.8vw,1.4rem)] font-normal leading-none text-white/40" />
        <Marquee items={[...marqueeItems].reverse()} baseVelocity={1} className="text-[clamp(1rem,1.8vw,1.4rem)] font-normal leading-none text-white/25" />
      </div>
    </section>
  )
}
