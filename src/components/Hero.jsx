import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { media, profile } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import Magnetic from './Magnetic'
import MediaCarousel from './MediaCarousel'

const lines = ['Vanshika', 'Bhojani']

function go(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.5 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export default function Hero({ ready }) {
  const ref = useVoiceSection('hero')
  const [i, setI] = useState(0)
  const [hasResume, setHasResume] = useState(false)

  useEffect(() => {
    fetch(profile.resume, { method: 'HEAD' })
      .then((r) => setHasResume(r.ok && (r.headers.get('content-type') || '').includes('pdf')))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % profile.roles.length), 2500)
    return () => clearInterval(t)
  }, [])

  return (
    <section
      id="hero"
      ref={ref}
      className="relative mx-auto flex min-h-[94vh] overflow-x-clip max-w-[1440px] flex-col items-center justify-center gap-10 px-5 pb-14 pt-24 md:flex-row md:justify-between md:gap-4 md:px-10 lg:gap-6"
    >
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-65" />

      {/* Left: editorial intro */}
      <div className="relative z-10 w-full md:w-[51%]">
        <motion.div
          id="hero-tagline"
          initial={{ opacity: 0, y: 14 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="mb-5 text-sm font-medium text-[var(--fg-muted)]"
        >
          {profile.tagline} <span className="mx-2 text-[var(--fg-subtle)]">·</span> {profile.location}
        </motion.div>

        <h1 className="flex flex-nowrap items-baseline gap-x-[0.22em] whitespace-nowrap font-name text-[clamp(1.95rem,4.35vw,4.55rem)] font-semibold italic leading-[1.08] tracking-tight text-[var(--fg)]">
          {lines.map((line, li) => (
            <span
              key={line}
              className="inline-block overflow-hidden whitespace-nowrap px-[0.16em] -mx-[0.16em] pb-[0.42em] -mb-[0.34em] pt-[0.08em] -mt-[0.08em]"
            >
              {[...line].map((ch, ci) => (
                <motion.span
                  key={ci}
                  initial={{ y: '125%', rotate: 5 }}
                  animate={ready ? { y: 0, rotate: 0 } : {}}
                  transition={{ delay: 0.4 + li * 0.22 + ci * 0.045, duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                  className={`inline-block transition-all duration-300 hover:-translate-y-1.5 ${
                    li === 1
                      ? 'grad-text px-[0.14em] -mx-[0.14em] pb-[0.38em] -mb-[0.38em] pt-[0.08em] -mt-[0.08em]'
                      : 'hover:text-[var(--accent-primary)]'
                  }`}
                  style={li === 1 ? { backgroundPosition: `${(ci / Math.max(1, line.length - 1)) * 65}% 50%` } : undefined}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          ))}
        </h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ delay: 1.2, duration: 0.75 }}
          className="mt-4 flex items-center gap-3"
        >
          <span className="h-px w-8 bg-[var(--accent-warm)]" aria-hidden="true" />
          <div className="relative h-8 w-[min(78vw,380px)] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.span
                key={i}
                initial={{ y: 28, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -28, opacity: 0 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 text-xl font-medium text-[var(--fg-muted)] md:text-[22px]"
              >
                {profile.roles[i]}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.4, duration: 0.75 }}
          className="mt-9 flex flex-wrap items-center gap-3.5"
        >
          <Magnetic>
            <button
              onClick={() => go('work')}
              data-cursor="Work"
              className="btn-sweep rounded-full bg-[var(--fg)] px-7 py-3.5 text-sm font-medium text-[var(--bg)]"
              style={{ '--sweep': '#f5c3a4' }}
            >
              See my work ↓
            </button>
          </Magnetic>
          <Magnetic>
            <button
              onClick={() => go('contact')}
              data-cursor="Talk"
              className="btn-sweep rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-7 py-3.5 text-sm font-medium text-[var(--fg)]"
              style={{ '--sweep': '#f3a8c8' }}
            >
              Let's talk
            </button>
          </Magnetic>
          {(hasResume || import.meta.env.DEV) && (
            <Magnetic>
              <a
                href={profile.resume}
                download
                data-cursor="Resume"
                className="inline-block rounded-full border border-[var(--line)] px-6 py-3.5 text-sm font-medium text-[var(--fg-muted)] transition hover:border-[var(--accent-warm)] hover:text-[var(--fg)]"
              >
                Resume ↗
              </a>
            </Magnetic>
          )}
        </motion.div>
      </div>

      {/* Right: enlarged Fairy-Light Arch Gallery */}
      <motion.div
        initial={{ opacity: 0, y: 34, scale: 0.96 }}
        animate={ready ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ delay: 0.75, duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full md:w-[48%] lg:w-[47%]"
      >
        <div className="pointer-events-none absolute -inset-6 -z-10" aria-hidden>
          <div
            className="absolute left-[4%] top-[10%] h-[58%] w-[56%] rounded-full opacity-45 blur-[85px]"
            style={{ background: 'var(--color-peach)', animation: 'float-glow 10s ease-in-out infinite' }}
          />
          <div
            className="absolute right-[2%] top-[4%] h-[54%] w-[52%] rounded-full opacity-40 blur-[85px]"
            style={{ background: 'var(--color-lilac)', animation: 'float-glow 12s ease-in-out infinite reverse' }}
          />
          <div
            className="absolute bottom-[0%] left-[24%] h-[48%] w-[54%] rounded-full opacity-35 blur-[95px]"
            style={{ background: 'var(--color-rose)', animation: 'float-glow 14s ease-in-out infinite' }}
          />
        </div>
        <MediaCarousel items={media} monitor />
      </motion.div>
    </section>
  )
}
