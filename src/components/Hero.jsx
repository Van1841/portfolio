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
  if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.6 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export default function Hero({ ready }) {
  const ref = useVoiceSection('hero')
  const [i, setI] = useState(0)
  const [hasResume, setHasResume] = useState(false)

  // show the Resume button only once the PDF actually exists in /public
  useEffect(() => {
    fetch(profile.resume, { method: 'HEAD' })
      .then((r) => setHasResume(r.ok && (r.headers.get('content-type') || '').includes('pdf')))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % profile.roles.length), 2400)
    return () => clearInterval(t)
  }, [])

  return (
    <section
      id="hero"
      ref={ref}
      className="relative flex min-h-[92vh] flex-col items-center gap-8 px-5 pb-10 pt-24 md:flex-row md:gap-6 md:px-10"
    >
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />

      {/* left: intro */}
      <div className="relative z-10 w-full md:w-[48%]">
        <motion.div
          id="hero-tagline"
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="mb-5 flex items-center gap-3 text-sm text-white/70"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-peach" style={{ animation: 'pulse-dot 1.6s infinite' }} />
          {profile.tagline} · {profile.location}
        </motion.div>

        <h1 className="flex flex-wrap items-baseline gap-x-[0.26em] font-name text-[clamp(2.6rem,5.8vw,5.8rem)] font-semibold italic leading-[1.05] tracking-tight">
          {lines.map((line, li) => (
            <span key={line} className="inline-block overflow-hidden whitespace-nowrap pb-[0.26em]">
              {[...line].map((ch, ci) => (
                <motion.span
                  key={ci}
                  initial={{ y: '115%', rotate: 8 }}
                  animate={ready ? { y: 0, rotate: 0 } : {}}
                  transition={{ delay: 0.5 + li * 0.25 + ci * 0.05, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  style={li === 1 ? { '--color-peach': '#ffb88c' } : undefined}
                  className={`inline-block transition-all duration-300 hover:-translate-y-2 hover:text-rose ${li === 1 ? 'text-peach' : ''}`}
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
          transition={{ delay: 1.4, duration: 0.8 }}
          className="mt-4 flex items-center gap-3"
        >
          <span className="text-lg text-peach">→</span>
          <div className="relative h-8 w-[min(80vw,380px)] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.span
                key={i}
                initial={{ y: 32, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -32, opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 text-xl text-white/90 md:text-2xl"
              >
                {profile.roles[i]}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.6, duration: 0.8 }}
          className="mt-8 flex flex-wrap items-center gap-4"
        >
          <Magnetic>
            <button onClick={() => go('work')} data-cursor="Work" className="btn-sweep rounded-full bg-peach px-7 py-3.5 text-sm text-ink">
              See my work ↓
            </button>
          </Magnetic>
          <Magnetic>
            <button
              onClick={() => go('contact')}
              data-cursor="Talk"
              className="btn-sweep glass rounded-full px-7 py-3.5 text-sm text-white"
              style={{ '--sweep': '#ffb88c' }}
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
                className="btn-sweep inline-block rounded-full border border-white/25 px-7 py-3.5 text-sm text-white/90"
                style={{ '--sweep': '#fff' }}
              >
                Resume
              </a>
            </Magnetic>
          )}
        </motion.div>
      </div>

      {/* right: your photos & videos */}
      <motion.div
        initial={{ opacity: 0, x: 60 }}
        animate={ready ? { opacity: 1, x: 0 } : {}}
        transition={{ delay: 0.9, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full md:w-[52%]"
      >
        {/* colour pop behind the photos */}
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
          <div className="absolute left-[2%] top-[8%] h-[60%] w-[55%] rounded-full bg-peach/45 blur-[90px]" style={{ animation: 'float-glow 9s ease-in-out infinite' }} />
          <div className="absolute right-[0%] top-[0%] h-[55%] w-[50%] rounded-full bg-lilac/45 blur-[90px]" style={{ animation: 'float-glow 11s ease-in-out infinite reverse' }} />
          <div className="absolute bottom-[0%] left-[25%] h-[50%] w-[55%] rounded-full bg-rose/40 blur-[100px]" style={{ animation: 'float-glow 13s ease-in-out infinite' }} />
        </div>
        <MediaCarousel items={media} />
      </motion.div>
    </section>
  )
}
