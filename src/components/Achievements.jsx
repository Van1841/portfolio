import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { achievements, certifications } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import { spotlight } from '../lib/spotlight'
import Chapter from './Chapter'
import HoverText from './HoverText'
import Tilt from './Tilt'

const BADGE_TINTS = ['var(--color-peach)', 'var(--color-rose)', 'var(--color-lilac)', 'var(--color-mint)']

export default function Achievements() {
  const ref = useVoiceSection('achievements')
  const timelineRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 0.8', 'end 0.5'] })
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <section id="achievements" ref={ref} className="relative mx-auto max-w-[1440px] overflow-x-clip px-5 py-16 md:px-10 md:py-24">
      <Chapter id="achievements" num="05" title="Wins" />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[clamp(2.2rem,5vw,4.3rem)] font-medium leading-[1.04] tracking-tight text-[var(--fg)]">
          <HoverText>Proud </HoverText>
          <HoverText gradient>moments</HoverText>
        </h2>
        <span className="font-hand text-[26px] leading-none text-[var(--accent-primary)]">
          highlights along the way ✦
        </span>
      </div>

      {/* Scroll-drawn editorial milestone timeline */}
      <div ref={timelineRef} className="relative mt-12">
        {/* Central / left scroll-drawn gradient track */}
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-4 top-2 w-px bg-[var(--line)] md:left-1/2 md:-translate-x-1/2"
        />
        <motion.div
          aria-hidden="true"
          style={{ scaleY: lineScale, originY: 0 }}
          className="absolute bottom-2 left-4 top-2 w-[2px] rounded-full bg-gradient-to-b from-[var(--color-peach)] via-[var(--color-rose)] to-[var(--color-lilac)] md:left-1/2 md:-translate-x-1/2"
        />

        <div className="space-y-6 md:space-y-8">
          {achievements.map((a, i) => {
            const Tag = a.href ? 'a' : 'div'
            const isLeft = i % 2 === 0
            const tint = BADGE_TINTS[i % BADGE_TINTS.length]
            return (
              <div
                key={a.title}
                className="relative grid grid-cols-[minmax(0,1fr)] pl-12 md:grid-cols-2 md:gap-12 md:pl-0"
              >
                {/* Glowing milestone node on the spine */}
                <span
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--bg)] shadow-md md:left-1/2"
                  style={{ background: tint }}
                />

                <motion.div
                  initial={{ opacity: 0, x: isLeft ? -28 : 28 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-10%' }}
                  transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                  className={`min-w-0 ${isLeft ? 'md:col-start-1' : 'md:col-start-2'}`}
                >
                  <Tilt max={4}>
                    <Tag
                      {...(a.href ? { href: a.href, target: '_blank', rel: 'noreferrer', 'data-cursor': 'View' } : {})}
                      onMouseMove={spotlight}
                      className="glass spot glow-border group relative flex items-center gap-5 overflow-hidden rounded-3xl p-6 md:p-7"
                    >
                      <div className="grad-text shrink-0 font-display text-4xl font-medium tabular-nums transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 sm:text-5xl">
                        {a.big}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[15.5px] font-medium leading-snug text-[var(--fg)] md:text-[17px]">
                          {a.title}
                        </div>
                        {a.date && (
                          <div className="mt-1.5 font-mono text-[10.5px] tracking-wide text-[var(--fg-subtle)]">
                            {a.date}
                          </div>
                        )}
                      </div>
                      {a.href && (
                        <span className="shrink-0 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-sm text-[var(--fg-muted)] transition group-hover:border-[var(--accent-warm)] group-hover:text-[var(--accent-warm)]">
                          ↗
                        </span>
                      )}
                    </Tag>
                  </Tilt>
                </motion.div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Cute perforated certification ticket stubs */}
      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        {certifications.map((c, idx) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.08, duration: 0.6 }}
            className="glass flex min-w-0 items-center justify-between gap-4 rounded-2xl px-5 py-4 sm:px-6"
          >
            <div className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent-sage)]">
                Certificate · {c.by}
              </div>
              <div className="mt-1 truncate text-[15px] font-medium text-[var(--fg)]">{c.title}</div>
            </div>
            <div className="shrink-0 border-l border-dashed border-[var(--line-strong)] pl-4 font-mono text-[11px] tabular-nums text-[var(--fg-subtle)]">
              {c.date}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
