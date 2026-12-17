import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { experience } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import Chapter from './Chapter'
import HoverText from './HoverText'

const accents = ['#ffb88c', '#2fe6b0', '#9a72ff', '#ff5a94', '#7ec8ff']

// a stable-looking fake commit hash per role, so it reads like a real git log
function hashHex(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h.toString(16).padStart(8, '0').slice(0, 7)
}

/** One commit: collapsed it's just a hash + one-line subject on the graph rail, so adding
 * more jobs over the years only adds more lines to a scrollable log, never a longer page. */
function Commit({ e, i, isLast, open, onToggle }) {
  const accent = accents[i % accents.length]
  const hash = hashHex(e.role + e.company + e.date)

  return (
    <div className="relative">
      {!isLast && <div className="absolute bottom-0 left-[7px] top-6 w-px bg-white/10" />}

      <button type="button" onClick={onToggle} data-cursor={open ? 'Close' : 'Open'} className="group relative flex w-full items-start gap-3 py-3 text-left md:gap-4">
        <span
          className="relative z-10 mt-[3px] flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full border-2 transition-colors"
          style={{ borderColor: accent, background: open ? accent : '#0d0820' }}
        >
          {e.current && (
            <span className="absolute inset-0 rounded-full" style={{ animation: 'pulse-dot 1.6s infinite' }} />
          )}
        </span>

        <div className="min-w-0 flex-1 font-mono text-[12px] leading-relaxed md:text-[13px]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span style={{ color: accent }}>commit {hash}</span>
            {e.current && <span className="rounded border border-peach/40 px-1.5 py-0.5 text-[10px] text-peach">HEAD → main</span>}
          </div>
          <div className="mt-0.5 text-white/35">
            Author: Vanshika Bhojani · Date: {e.date} ({e.place})
          </div>
          <div className="mt-1.5 flex items-center gap-2 font-sans text-white/90">
            <span className="text-[15px] font-medium tracking-tight md:text-base">{e.role}</span>
            <span className="text-white/35">@ {e.company}</span>
            <motion.span
              animate={{ rotate: open ? 90 : 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="ml-auto shrink-0 text-white/30 transition-colors group-hover:text-white/70"
            >
              ▸
            </motion.span>
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.45, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.25 } }}
            className="overflow-hidden pl-[1.85rem] md:pl-9"
          >
            <div className="border-l border-white/10 py-1 pb-4 pl-5 font-sans text-[14px] leading-relaxed text-white/70 md:text-[15px]">
              {e.points.map((p, k) => (
                <motion.div
                  key={k}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 * k, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="flex gap-2.5 py-1"
                >
                  <span className="font-mono" style={{ color: accent }}>
                    +
                  </span>
                  {p}
                </motion.div>
              ))}
              {e.url && (
                <a
                  href={e.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block font-mono text-[12px] underline-offset-4 hover:underline"
                  style={{ color: accent }}
                >
                  → visit {e.company} ↗
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Experience() {
  const section = useVoiceSection('experience')
  const currentIdx = Math.max(0, experience.findIndex((e) => e.current))
  const [open, setOpen] = useState(currentIdx)

  return (
    <section id="experience" ref={section} className="relative px-5 py-12 md:px-10 md:py-16">
      <Chapter id="experience" num="02" title="Experience" />
      <h2 className="mt-8 font-display text-[clamp(2.2rem,5vw,4.4rem)] font-medium leading-[1.05] tracking-tight">
        <HoverText>Where I've </HoverText>
        <HoverText gradient>shipped</HoverText>
      </h2>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10%' }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="glass relative mt-10 overflow-hidden rounded-3xl border border-white/10 shadow-[0_30px_90px_-40px_rgba(0,0,0,0.6)]"
      >
        {/* terminal chrome — ties this into the "I write my bio in code too" window on the gate screen */}
        <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 font-mono text-[11px] text-white/40">~/vanshika/career — git log</span>
          <span className="ml-auto font-mono text-[11px] text-white/30">{experience.length} commits</span>
        </div>

        <div className="px-5 pb-2 pt-4 md:px-7">
          <div className="font-mono text-[11px] text-white/30 md:text-xs">
            <span className="text-mint">$</span> git log --graph --decorate
          </div>
          <div className="mt-3">
            {experience.map((e, i) => (
              <Commit key={e.role + e.date} e={e} i={i} isLast={i === experience.length - 1} open={open === i} onToggle={() => setOpen((o) => (o === i ? -1 : i))} />
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
