import { useCallback, useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { profile } from '../data'
import Magnetic from './Magnetic'
import DotPortrait from './DotPortrait'

const codeLines = [
  [['const ', 'k'], ['vanshika', 'v'], [' = {', 'p']],
  [['  role', 'k'], [': ', 'p'], ['"Associate Product Engineer"', 's'], [',', 'p']],
  [['  at', 'k'], [': ', 'p'], ['"Skyshine Technologies"', 's'], [',', 'p']],
  [['  stack', 'k'], [': ', 'p'], ['["Java", "Spring Boot", "Node", "React"]', 's'], [',', 'p']],
  [['  building', 'k'], [': ', 'p'], ['"things that scale"', 's'], [',', 'p']],
  [['  chai', 'k'], [': ', 'p'], ['Infinity', 'n'], [',', 'p']],
  [['}', 'p']],
]
const tone = { k: 'text-lilac', v: 'text-peach', p: 'text-white/35', s: 'text-mint', n: 'text-rose' }

const chapters = ['hero', 'about', 'experience', 'work', 'skills', 'achievements', 'contact']
const chips = [
  { t: 'Java', x: '2%', y: '4%', d: 0 },
  { t: 'Spring Boot', x: '34%', y: '0%', d: 0.6 },
  { t: 'React', x: '70%', y: '10%', d: 1.1 },
  { t: 'Node.js', x: '8%', y: '46%', d: 1.7 },
  { t: 'AI', x: '58%', y: '52%', d: 0.3 },
  { t: 'AWS', x: '28%', y: '92%', d: 1.4 },
  { t: 'SQL', x: '74%', y: '96%', d: 0.9 },
]

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <>
      {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })}
    </>
  )
}

/** Intro: your photo assembles out of dots on a black screen. Also the click that unlocks audio. */
export default function Gate({ onEnter }) {
  const [pct, setPct] = useState(0)
  const [ready, setReady] = useState(false)
  const onProgress = useCallback((n) => setPct(n), [])
  const onReady = useCallback(() => setReady(true), [])

  // gentle mouse parallax for the side panels and rings
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const lx = useTransform(sx, (v) => v * -14)
  const ly = useTransform(sy, (v) => v * -10)
  const rx = useTransform(sx, (v) => v * 14)
  const ry = useTransform(sy, (v) => v * 10)
  useEffect(() => {
    const move = (e) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my])

  return (
    <motion.div
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 1.1, ease: [0.76, 0, 0.24, 1] } }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center"
    >
      {/* ambient glow + faint dot grid */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.75, 0.5] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-1/2 top-[40%] h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(185,165,255,0.35), rgba(255,143,177,0.18) 45%, transparent 70%)' }}
        />
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-[10vw] bottom-[-10vh] h-[45vmin] w-[45vmin] rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(255,184,140,0.35), transparent 70%)' }}
        />
        <motion.div
          animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-[10vw] top-[-10vh] h-[45vmin] w-[45vmin] rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(142,240,208,0.28), transparent 70%)' }}
        />
        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1.2px)',
            backgroundSize: '28px 28px',
            maskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, transparent 28%, #000 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, transparent 28%, #000 85%)',
          }}
        />
      </div>

      {/* corner details */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 1 }}
        className="pointer-events-none absolute inset-x-6 top-5 flex items-start justify-between text-xs text-white/40 md:inset-x-10 md:top-7"
      >
        <span>portfolio · {new Date().getFullYear()}</span>
        <span className="text-right">
          {profile.location}
          <span className="ml-3 tabular-nums text-white/55">
            <Clock />
          </span>
        </span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
        className="pointer-events-none absolute inset-x-6 bottom-5 flex items-end justify-between text-xs text-white/35 md:inset-x-10 md:bottom-7"
      >
        <span>made with too much chai</span>
        <span>scroll to explore ↓</span>
      </motion.div>

      {/* left: code card */}
      <motion.div style={{ x: lx, y: ly }} className="absolute left-[4vw] top-1/2 hidden w-[clamp(250px,23vw,350px)] -translate-y-1/2 xl:block">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="glass overflow-hidden rounded-2xl text-left"
        >
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-peach/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-mint/70" />
            <span className="ml-3 text-[11px] text-white/40">about.js</span>
          </div>
          <div className="px-4 py-4 font-mono text-[12px] leading-[1.9]">
            {codeLines.map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 + i * 0.28, duration: 0.5 }}
                className="whitespace-pre"
              >
                {line.map(([txt, k], j) => (
                  <span key={j} className={tone[k]}>
                    {txt}
                  </span>
                ))}
              </motion.div>
            ))}
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="mt-1 inline-block h-3.5 w-[7px] translate-y-0.5 bg-peach/80"
            />
          </div>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3.2, duration: 1 }}
          className="mt-4 pl-1 text-left text-xs text-white/35"
        >
          // yes, I write my bio in code too
        </motion.p>
      </motion.div>

      {/* right: voice tour + floating stack */}
      <motion.div style={{ x: rx, y: ry }} className="absolute right-[4vw] top-1/2 hidden w-[clamp(250px,23vw,350px)] -translate-y-1/2 xl:block">
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="glass rounded-2xl p-5 text-left"
        >
          <div className="flex items-end justify-between">
            <div>
              <div className="text-sm text-white/85">voice tour</div>
              <div className="mt-0.5 text-xs text-white/40">7 chapters · plays as you scroll</div>
            </div>
            <div className="flex h-8 items-end gap-[3px]">
              {Array.from({ length: 9 }).map((_, i) => (
                <motion.span
                  key={i}
                  animate={{ height: ['25%', `${45 + ((i * 37) % 55)}%`, '25%'] }}
                  transition={{ duration: 0.9 + (i % 4) * 0.25, repeat: Infinity, ease: 'easeInOut', delay: i * 0.08 }}
                  className="w-[3px] rounded-full bg-gradient-to-t from-peach to-lilac"
                />
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {chapters.map((c, i) => (
              <motion.span
                key={c}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 + i * 0.1 }}
                className="rounded-full border border-white/12 px-2.5 py-1 text-[11px] text-white/55"
              >
                {c}
              </motion.span>
            ))}
          </div>
        </motion.div>

        <div className="relative mt-5 h-[130px]">
          {chips.map((c) => (
            <motion.span
              key={c.t}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
              transition={{
                opacity: { delay: 1.6 + c.d * 0.4, duration: 0.6 },
                scale: { delay: 1.6 + c.d * 0.4, duration: 0.6 },
                y: { duration: 4 + c.d * 1.5, repeat: Infinity, ease: 'easeInOut', delay: c.d },
              }}
              style={{ left: c.x, top: c.y }}
              className="glass absolute rounded-full px-3 py-1.5 text-[11px] text-white/70"
            >
              {c.t}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* portrait with orbit rings */}
      <div className="relative">
        <motion.div style={{ x: rx, y: ry }} className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative h-[min(62vh,600px)] w-[min(62vh,600px)]">
            <div className="absolute inset-0 rounded-full border border-white/[0.07]" />
            <div className="absolute inset-[12%] rounded-full border border-white/[0.09]" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-[6%] rounded-full border border-dashed border-lilac/25"
            >
              <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-peach shadow-[0_0_14px_3px_rgba(255,184,140,0.7)]" />
            </motion.div>
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-[18%] rounded-full border border-dashed border-rose/20"
            >
              <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-mint shadow-[0_0_12px_3px_rgba(142,240,208,0.6)]" />
            </motion.div>
          </div>
        </motion.div>
        <DotPortrait src="/me.jpg" onProgress={onProgress} onReady={onReady} />
      </div>

      <div className="relative mt-6 flex flex-col items-center">
        <h1 className="font-display text-2xl font-medium text-white/90 md:text-3xl">Vanshika Bhojani</h1>
        <p className="mt-1 font-mono text-xs text-white/40">{ready ? 'ready' : `assembling… ${pct}%`}</p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 flex flex-col items-center gap-4"
        >
          <p className="max-w-sm text-sm text-white/55">
            This tour has my voice. It plays as you scroll, and you can mute it any time from the top-right.
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <span className="relative inline-block">
                {/* pulsing rings so the eye lands here */}
                <motion.span
                  aria-hidden
                  animate={{ scale: [1, 1.35], opacity: [0.55, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-peach"
                />
                <motion.span
                  aria-hidden
                  animate={{ scale: [1, 1.7], opacity: [0.35, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}
                  className="pointer-events-none absolute inset-0 rounded-full border border-rose"
                />
                <motion.button
                  onClick={() => onEnter(true)}
                  disabled={!ready}
                  data-cursor="Enter"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.96 }}
                  animate={{
                    boxShadow: [
                      '0 0 24px 0 rgba(255,184,140,0.45), 0 10px 40px -8px rgba(255,143,177,0.5)',
                      '0 0 48px 6px rgba(255,184,140,0.75), 0 10px 60px -6px rgba(255,143,177,0.8)',
                      '0 0 24px 0 rgba(255,184,140,0.45), 0 10px 40px -8px rgba(255,143,177,0.5)',
                    ],
                  }}
                  transition={{ boxShadow: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } }}
                  className="btn-sweep relative flex items-center gap-3 rounded-full bg-gradient-to-r from-peach via-[#ff9d9d] to-rose px-10 py-4 text-base text-ink"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M18.5 5.5a9 9 0 0 1 0 13" />
                  </svg>
                  Enter with voice
                  <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
                    →
                  </motion.span>
                </motion.button>
              </span>
            </Magnetic>
            <Magnetic>
              <button
                onClick={() => onEnter(false)}
                disabled={!ready}
                data-cursor="Enter"
                className="btn-sweep rounded-full border border-white/50 bg-white/[0.06] px-9 py-4 text-base text-white backdrop-blur transition hover:border-white"
              >
                Enter silently
              </button>
            </Magnetic>
          </div>
          <motion.p
            animate={{ opacity: [0.35, 0.8, 0.35] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="text-xs text-white/60"
          >
            click to enter · the good stuff is inside
          </motion.p>
        </motion.div>
      </div>
    </motion.div>
  )
}
