import { useRef, useState } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { aboutText, education, profile, stats } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import BlinkingAvatar from './BlinkingAvatar'
import Chapter from './Chapter'
import Counter from './Counter'

/** Each word illuminates cleanly from muted ink to full contrast as you scroll through About. */
function InkWord({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.22, 1])
  const y = useTransform(progress, range, [6, 0])
  return (
    <motion.span style={{ opacity, y }} className="inline-block will-change-transform">
      {children}
    </motion.span>
  )
}

/** Interactive 3D tilt + flip developer ID badge with cute lanyard clip & live JSON back side. */
function DevIdBadge() {
  const [flipped, setFlipped] = useState(false)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 180, damping: 20 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 180, damping: 20 })

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <div className="relative flex flex-col items-center shrink-0" style={{ perspective: 1100 }}>
      {/* Cute metallic clip + lanyard strap hint */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <div className="h-8 w-[3px] rounded-full bg-gradient-to-b from-transparent via-[var(--accent-primary)] to-[var(--accent-warm)] opacity-70" />
        <div className="-mb-2 z-20 flex h-5 w-8 items-center justify-center rounded-md border border-[var(--line-strong)] bg-[var(--surface-strong)] shadow-sm">
          <span className="h-1.5 w-4 rounded-full bg-[var(--line-strong)]" />
        </div>
      </div>

      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="w-[296px] cursor-pointer sm:w-[308px]"
      >
        <motion.button
          type="button"
          onClick={() => setFlipped((v) => !v)}
          data-cursor={flipped ? 'Front' : 'Flip'}
          aria-label="Flip developer ID badge"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative block h-[374px] w-full text-left"
        >
          {/* FRONT SIDE */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="glass absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[26px] p-6 pt-8"
          >
            {/* Subtle holographic rainbow shimmer corner */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-35 blur-2xl"
              style={{ background: 'linear-gradient(135deg, var(--color-peach), var(--color-rose), var(--color-lilac))' }}
            />

            <div className="relative h-32 w-32 overflow-hidden rounded-full portrait-orbit shadow-lg">
              <BlinkingAvatar />
            </div>

            <div className="relative w-full text-center">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent-warm)]">
                Dev Pass · 2026
              </div>
              <div className="mt-1 font-name text-[24px] italic font-semibold leading-tight text-[var(--fg)]">
                {profile.name}
              </div>
              <div className="mt-1 text-xs text-[var(--fg-muted)]">
                Associate Product Engineer
              </div>
            </div>

            {/* Minimal barcode hairline + tap hint */}
            <div className="relative w-full border-t border-dashed border-[var(--line-strong)] pt-3">
              <div className="flex items-end justify-between gap-[3px] h-5 px-2 opacity-45" aria-hidden="true">
                {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2].map((w, i) => (
                  <span key={i} className="h-full rounded-[1px] bg-[var(--fg)]" style={{ width: `${w * 1.4}px` }} />
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
                <span>{profile.location}</span>
                <span>tap to flip ↻</span>
              </div>
            </div>
          </div>

          {/* BACK SIDE — playful JSON spec */}
          <div
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            className="glass absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[24px] p-5 pt-7"
          >
            <div className="flex items-center justify-between font-mono text-[10px] text-[var(--fg-subtle)]">
              <span>vanshika.json</span>
              <span className="flex gap-1" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-[var(--color-rose)]/70" />
                <span className="h-2 w-2 rounded-full bg-[var(--color-peach)]/70" />
                <span className="h-2 w-2 rounded-full bg-[var(--color-mint)]/70" />
              </span>
            </div>

            <pre className="my-auto overflow-hidden font-mono text-[11.5px] leading-[1.7] text-[var(--fg-muted)]">
              <span className="text-[var(--fg-subtle)]">{'{'}</span>
              {'\n  '}<span className="text-[var(--accent-primary)]">"role"</span>: <span className="text-[var(--fg)]">"Product Eng"</span>,
              {'\n  '}<span className="text-[var(--accent-primary)]">"core"</span>: <span className="text-[var(--fg)]">"Java + Node"</span>,
              {'\n  '}<span className="text-[var(--accent-primary)]">"ui"</span>: <span className="text-[var(--fg)]">"React + Motion"</span>,
              {'\n  '}<span className="text-[var(--accent-primary)]">"ai"</span>: <span className="text-[var(--fg)]">"Gemini · MCP"</span>,
              {'\n  '}<span className="text-[var(--accent-primary)]">"fuel"</span>: <span className="text-[var(--accent-warm)]">"chai & coffee"</span>,
              {'\n  '}<span className="text-[var(--accent-primary)]">"mood"</span>: <span className="text-[var(--accent-sage)]">"shipping ✨"</span>
              {'\n'}<span className="text-[var(--fg-subtle)]">{'}'}</span>
            </pre>

            <div className="flex items-center justify-between border-t border-dashed border-[var(--line-strong)] pt-2.5 font-mono text-[9.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
              <span>VIT · 8.66 GPA</span>
              <span>flip back ↺</span>
            </div>
          </div>
        </motion.button>
      </motion.div>
    </div>
  )
}

export default function About() {
  const section = useVoiceSection('about')
  const textRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: textRef, offset: ['start 0.85', 'end 0.44'] })
  const words = aboutText.split(' ')
  const ruleScale = useTransform(scrollYProgress, [0, 1], [0, 1])

  const onSpotMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <section id="about" ref={section} className="relative mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
      <Chapter id="about" num="01" title="About" />

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_312px] lg:gap-12 xl:gap-16">
        <div className="w-full min-w-0 pt-2">
          <div className="mb-4 font-hand text-[28px] leading-none text-[var(--accent-primary)]">
            a little bit about me ~
          </div>

          <p
            ref={textRef}
            className="text-justify font-sans text-[clamp(1.32rem,2.35vw,2.15rem)] font-normal leading-[1.48] tracking-[-0.012em] text-[var(--fg)]"
          >
            {words.map((w, i) => {
              const start = i / words.length
              const end = Math.min(1, start + 1.4 / words.length)
              return (
                <span key={i}>
                  <InkWord progress={scrollYProgress} range={[start, end]}>
                    {w}
                  </InkWord>
                  {i < words.length - 1 ? ' ' : ''}
                </span>
              )
            })}
          </p>

          {/* Subtle scroll-drawn ink trace line */}
          <div className="mt-8 h-px w-full overflow-hidden bg-[var(--line)]">
            <motion.div
              style={{ scaleX: ruleScale, originX: 0 }}
              className="h-full w-full bg-gradient-to-r from-[var(--color-peach)] via-[var(--color-rose)] to-[var(--color-lilac)]"
            />
          </div>

          {/* Clean inline currently-building micro-strip (no box clutter) */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11.5px] text-[var(--fg-muted)]">
            <span className="inline-flex items-center gap-2">
              <span className="text-[var(--accent-warm)]">stack</span>
              <span className="text-[var(--fg)]">Java · Node · React · AI</span>
            </span>
            <span aria-hidden="true" className="text-[var(--fg-subtle)]">/</span>
            <span className="inline-flex items-center gap-2">
              <span className="text-[var(--accent-sage)]">school</span>
              <span className="text-[var(--fg)]">{education.school}</span>
            </span>
            <span aria-hidden="true" className="text-[var(--fg-subtle)]">/</span>
            <span className="tabular-nums text-[var(--fg-subtle)]">{education.detail}</span>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end lg:-mt-6">
          <DevIdBadge />
        </div>
      </div>

      {/* Crisp hairline 4-stat bento strip with mouse-follow glow */}
      <div className="mt-14 grid grid-cols-2 divide-x divide-y divide-[var(--line)] overflow-hidden rounded-3xl border border-[var(--line)] shadow-[var(--shadow-soft)] md:grid-cols-4 md:divide-y-0 [&>*]:min-w-0">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            onMouseMove={onSpotMove}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-8%' }}
            transition={{ delay: i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="about-stat spot p-6 md:p-9"
          >
            <div className={`grad-text font-display font-medium tabular-nums ${s.text ? 'text-[1.7rem] sm:text-4xl md:text-5xl' : 'text-5xl md:text-6xl'}`}>
              {s.text ?? <Counter to={s.to} suffix={s.suffix} />}
            </div>
            <div className="mt-2.5 text-xs tracking-wide text-[var(--fg-muted)]">{s.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
