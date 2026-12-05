import { motion } from 'motion/react'
import { achievements, certifications } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import { spotlight } from '../lib/spotlight'
import Chapter from './Chapter'
import HoverText from './HoverText'
import Tilt from './Tilt'

export default function Achievements() {
  const ref = useVoiceSection('achievements')

  return (
    <section id="achievements" ref={ref} className="relative px-5 py-12 md:px-10 md:py-16">
      <Chapter id="achievements" num="05" title="Wins" />
      <h2 className="mt-8 font-display text-[clamp(2.2rem,5vw,4.4rem)] font-medium leading-[1.05] tracking-tight">
        <HoverText>Proud </HoverText>
        <HoverText gradient>moments</HoverText>
      </h2>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        {achievements.map((a, i) => {
          const Tag = a.href ? 'a' : 'div'
          return (
            <motion.div
              key={a.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ delay: (i % 2) * 0.12, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <Tilt max={5}>
              <Tag
                {...(a.href ? { href: a.href, target: '_blank', rel: 'noreferrer', 'data-cursor': 'View' } : {})}
                onMouseMove={spotlight}
                className="glass spot glow-border group flex h-full items-center gap-4 rounded-3xl p-5 sm:gap-6 md:p-8"
              >
                <div className="stroke-text origin-left font-display shrink-0 text-4xl font-medium transition-all duration-500 group-hover:-rotate-3 group-hover:scale-110 group-hover:!text-peach sm:text-5xl md:text-6xl">
                  {a.big}
                </div>
                <div>
                  <div className="text-lg font-medium leading-snug md:text-xl">{a.title}</div>
                  {a.date && (
                    <div className="mt-2 font-mono text-[11px] tracking-wide text-white/50">{a.date}</div>
                  )}
                </div>
                {a.href && <span className="ml-auto text-2xl text-white/40 transition group-hover:text-peach">↗</span>}
              </Tag>
              </Tilt>
            </motion.div>
          )
        })}
      </div>

      <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-8 md:flex-row md:gap-10">
        {certifications.map((c) => (
          <div key={c.title} className="font-mono text-xs tracking-wide text-white/55">
            <span className="text-white/90">{c.title}</span> · {c.by} · {c.date}
          </div>
        ))}
      </div>
    </section>
  )
}
