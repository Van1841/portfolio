import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { experience } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import { spotlight } from '../lib/spotlight'
import Chapter from './Chapter'
import HoverText from './HoverText'
import Tilt from './Tilt'

export default function Experience() {
  const section = useVoiceSection('experience')
  const track = useRef(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 0.65', 'end 0.55'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 25 })

  return (
    <section id="experience" ref={section} className="relative px-5 py-12 md:px-10 md:py-16">
      <Chapter id="experience" num="02" title="Experience" />
      <h2 className="mt-8 font-display text-[clamp(2.2rem,5vw,4.4rem)] font-medium leading-[1.05] tracking-tight">
        <HoverText>Where I've </HoverText>
        <HoverText gradient>shipped</HoverText>
      </h2>

      <div ref={track} className="relative mt-10 md:pl-16">
        {/* timeline rail */}
        <div className="absolute bottom-0 left-[7px] top-0 hidden w-px bg-white/10 md:block" />
        <motion.div
          style={{ scaleY }}
          className="absolute bottom-0 left-[7px] top-0 hidden w-px origin-top bg-gradient-to-b from-peach via-mint to-rose md:block"
        />

        <div className="flex flex-col gap-6">
          {experience.map((e, i) => (
            <motion.div
              key={e.role + e.date}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12%' }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {/* node on the rail (outside the card so it isn't clipped) */}
              <span
                className={`absolute -left-[3.55rem] top-12 z-10 hidden h-[15px] w-[15px] rounded-full border-2 md:block ${
                  e.current ? 'border-peach bg-peach' : 'border-white/40 bg-ink'
                }`}
                style={e.current ? { animation: 'pulse-dot 1.6s infinite' } : undefined}
              />
              <Tilt>
              <article
                onMouseMove={spotlight}
                className="glass spot glow-border relative rounded-3xl p-6 md:p-10"
                style={{ background: 'rgba(22,10,52,0.5)' }}
              >
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                <div>
                  <span className="font-mono text-[11px] text-peach">0{i + 1}</span>
                  <h3 className="mt-1 font-display text-2xl font-medium md:text-3xl">{e.role}</h3>
                  <a
                    href={e.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-base text-mint underline-offset-4 hover:underline md:text-lg"
                  >
                    {e.company} ↗
                  </a>
                </div>
                <div className="font-mono text-xs tracking-wide text-white/55 md:text-right">
                  <div>{e.date}</div>
                  <div className="mt-1 text-white/35">{e.place}</div>
                  {e.current && (
                    <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-peach/40 px-3 py-1 text-peach">
                      <span className="h-1.5 w-1.5 rounded-full bg-peach" /> Current
                    </div>
                  )}
                </div>
              </div>
              <ul className="mt-6 space-y-3 text-[15px] leading-relaxed text-white/75 md:text-base">
                {e.points.map((p, k) => (
                  <li key={k} className="flex gap-3 transition duration-300 hover:translate-x-1 hover:text-white">
                    <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full bg-peach/70" />
                    {p}
                  </li>
                ))}
              </ul>
              </article>
              </Tilt>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
