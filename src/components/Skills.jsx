import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { marqueeItems, skills } from '../data'
import Chapter from './Chapter'
import HoverText from './HoverText'
import Marquee from './Marquee'

const ACCENTS = ['#ffb88c', '#9a72ff', '#2fe6b0', '#ff5a94', '#7ec8ff', '#ffd27a']

export default function Skills() {
  const [active, setActive] = useState(0)
  const group = skills[active]
  const accent = ACCENTS[active % ACCENTS.length]

  return (
    <section id="skills" className="relative overflow-hidden py-12 md:py-16">
      {/* a slow colour-cycling glow behind the whole panel, tied to whichever category is picked */}
      <motion.div
        animate={{ background: `radial-gradient(circle, ${accent}2e, transparent 65%)` }}
        transition={{ duration: 0.8 }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[55vmin] w-[55vmin] -translate-x-1/2 -translate-y-1/2 blur-3xl"
      />

      <div className="relative px-5 md:px-10">
        <Chapter id="skills" num="04" title="Toolkit" />
        <h2 className="mt-8 font-display text-[clamp(2.2rem,5vw,4.4rem)] font-medium leading-[1.05] tracking-tight">
          <HoverText>Things I </HoverText>
          <HoverText className="stroke-text">build with</HoverText>
        </h2>
      </div>

      {/* category rail: one tab at a time is "loaded", like switching a cartridge */}
      <div className="relative mt-10 px-5 md:px-10">
        <div className="-mx-1 flex flex-wrap gap-2 px-1 pb-1">
          {skills.map((g, i) => {
            const isActive = i === active
            const a = ACCENTS[i % ACCENTS.length]
            return (
              <button
                key={g.group}
                type="button"
                onClick={() => setActive(i)}
                data-cursor="Pick"
                className="group relative shrink-0 rounded-full border px-4 py-2.5 font-mono text-[11px] tracking-wide transition-all duration-300 md:px-5 md:text-xs"
                style={{
                  borderColor: isActive ? a : 'rgba(255,255,255,0.12)',
                  background: isActive ? `${a}1f` : 'transparent',
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
                }}
              >
                <span className="mr-2 font-sans text-white/30">0{i + 1}</span>
                {g.group}
                {isActive && (
                  <motion.span
                    layoutId="skills-tab-dot"
                    className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full"
                    style={{ background: a, boxShadow: `0 0 10px 2px ${a}` }}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* the loaded category: a big glowing panel, chips fly in staggered each time you switch */}
      <div className="relative mt-6 px-5 md:px-10">
        <div className="glass relative overflow-hidden rounded-[2rem] border border-white/10 p-7 md:p-10">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-1 opacity-70"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={group.group}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap gap-3"
            >
              {group.items.map((s, k) => (
                <motion.span
                  key={s}
                  initial={{ opacity: 0, scale: 0.7, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.03 * k, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -6, scale: 1.08, borderColor: accent, color: accent }}
                  style={{ '--c': accent }}
                  className="cursor-default rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white/85 transition-colors hover:bg-white/[0.07] md:px-5 md:py-3 md:text-base"
                >
                  {s}
                </motion.span>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 font-mono text-[11px] text-white/30">
            {group.items.length} tools in {group.group.toLowerCase()} · {skills.length} categories total
          </div>
        </div>
      </div>

      <div className="mt-10 space-y-2">
        <Marquee items={marqueeItems} baseVelocity={-1} className="text-[clamp(1rem,1.8vw,1.4rem)] font-normal leading-none text-white/40" />
        <Marquee items={[...marqueeItems].reverse()} baseVelocity={1} className="text-[clamp(1rem,1.8vw,1.4rem)] font-normal leading-none text-white/25" />
      </div>
    </section>
  )
}
