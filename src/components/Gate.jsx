import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { profile } from '../data'
import Magnetic from './Magnetic'
import DotPortrait from './DotPortrait'

const codeLines = [
  [['const ', 'k'], ['vanshika', 'v'], [' = {', 'p']],
  [['  role', 'k'], [': ', 'p'], ['"Associate Product Engineer"', 's'], [',', 'p']],
  [['  stack', 'k'], [': ', 'p'], ['["Java", "Spring Boot", "Node", "React"]', 's'], [',', 'p']],
  [['  building', 'k'], [': ', 'p'], ['"things that scale"', 's'], [',', 'p']],
  [['  chai', 'k'], [': ', 'p'], ['Infinity', 'n'], [',', 'p']],
  [['}', 'p']],
]
const tone = { k: 'text-lilac', v: 'text-peach', p: 'text-white/35', s: 'text-mint', n: 'text-rose' }

// chapter pills on the voice-tour card: click one to enter with voice and land right there
const chapters = [
  ['hero', 'start from the top'],
  ['about', 'who I am'],
  ['experience', "where I've worked"],
  ['work', "things I've built"],
  ['skills', 'the toolkit'],
  ['achievements', 'a few wins'],
  ['contact', 'say hi'],
]
// dot colour = family: peach languages · lilac frontend · mint backend · blue data & cloud · rose AI
const skillChips = [
  ['Java', '#ffb88c'], ['Python', '#ffb88c'], ['TypeScript', '#ffb88c'], ['SQL', '#ffb88c'],
  ['React', '#9a72ff'], ['Next.js', '#9a72ff'], ['Tailwind', '#9a72ff'],
  ['Node.js', '#2fe6b0'], ['Spring Boot', '#2fe6b0'], ['REST APIs', '#2fe6b0'],
  ['MongoDB', '#7ec8ff'], ['PostgreSQL', '#7ec8ff'], ['Redis', '#7ec8ff'], ['AWS', '#7ec8ff'], ['Docker', '#7ec8ff'],
  ['AI Agents', '#ff5a94'], ['RAG', '#ff5a94'], ['MCP', '#ff5a94'],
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

const winVariants = {
  open: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 170, damping: 15 } },
  max: { scale: 1.14, opacity: 1, transition: { type: 'spring', stiffness: 170, damping: 16 } },
  bye: { scale: 0.04, opacity: 0, transition: { duration: 0.55, ease: [0.5, 0, 0.75, 0] } },
}

/** A tiny planet: shows up where the window shrank, waves bye, then drifts away. */
function Planet() {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: [0, 1.15, 1], opacity: 1, transition: { delay: 0.4, duration: 0.6 } }}
      exit={{ x: -70, y: -110, scale: 0.25, opacity: 0, transition: { duration: 1, ease: [0.5, 0, 0.9, 0.4] } }}
      className="pointer-events-none absolute left-1/2 top-1/2 -ml-6 -mt-6"
    >
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} className="relative h-12 w-12">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle at 32% 28%, #ffe6d4, #ffb88c 38%, #ff5a94 70%, #6d4390)',
            boxShadow: '0 0 34px 6px rgba(255,150,160,0.4)',
          }}
        />
        <div className="absolute left-1/2 top-1/2 h-[24px] w-[86px] -translate-x-1/2 -translate-y-1/2 -rotate-[20deg] rounded-[50%] border border-lilac/80" />
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 0.85, duration: 0.4 } }}
          className="glass absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs text-white/90"
        >
          bye 👋
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

/** Intro: your photo assembles out of dots on a black screen. Also the click that unlocks audio. */
export default function Gate({ onEnter }) {
  const [pct, setPct] = useState(0)
  const [ready, setReady] = useState(false)
  const onProgress = useCallback((n) => setPct(n), [])
  const onReady = useCallback(() => setReady(true), [])

  // about.js window: open · max · bye (shrinks into a planet) · gone
  const [win, setWin] = useState('open')
  const [nope, setNope] = useState(false)

  const minimise = () => {
    if (win === 'bye' || win === 'gone') return
    setWin('bye')
    setTimeout(() => setWin((w) => (w === 'bye' ? 'gone' : w)), 2100)
  }
  const toggleMax = () => setWin((w) => (w === 'max' ? 'open' : w === 'open' ? 'max' : w))
  const closeTry = () => {
    if (win === 'bye' || win === 'gone') return
    setNope(true)
    setTimeout(() => setNope(false), 1500)
  }

  const rootRef = useRef(null)
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  // entering: once, from any route (buttons, chapter pills, or scrolling on)
  const fired = useRef(false)
  const wantsIn = useRef(false)
  const choice = useRef({ withVoice: true, chapter: undefined })
  const [going, setGoing] = useState(false) // dots explode outward, then the real site takes over
  const chromeOpacity = 1

  const enter = useCallback(
    (withVoice, chapter) => {
      if (fired.current) return
      fired.current = true
      choice.current = { withVoice, chapter }
      setGoing(true)
      setTimeout(() => onEnter(choice.current.withVoice, choice.current.chapter), reducedMotion ? 0 : 750)
    },
    [reducedMotion, onEnter],
  )

  // scrolling on (wheel, touch swipe up, ↓ / space / page-down) enters, same as the buttons
  useEffect(() => {
    const nudge = (d) => {
      if (fired.current || d <= 0) return
      if (!ready) {
        wantsIn.current = true
        return
      }
      enter(true)
    }
    const wheel = (e) => nudge(e.deltaY)
    let ty = null
    const ts = (e) => {
      ty = e.touches[0].clientY
    }
    const tm = (e) => {
      if (ty === null) return
      const cy = e.touches[0].clientY
      nudge(ty - cy)
      ty = cy
    }
    const key = (e) => {
      if (e.key === ' ' && e.target?.closest?.('button')) return
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault()
        nudge(1)
      }
    }
    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('touchstart', ts, { passive: true })
    window.addEventListener('touchmove', tm, { passive: true })
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('touchstart', ts)
      window.removeEventListener('touchmove', tm)
      window.removeEventListener('keydown', key)
    }
  }, [ready, enter])

  // if they'd already started scrolling before she finished assembling, enter as soon as she's ready
  useEffect(() => {
    if (ready && wantsIn.current) {
      wantsIn.current = false
      enter(true)
    }
  }, [ready, enter])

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

  const away = win === 'bye' || win === 'gone'

  return (
    <motion.div
      ref={rootRef}
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'circle(0% at 50% 55%)', transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center"
    >
      {/* ambient glow + faint dot grid */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.75, 0.5] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-1/2 top-[40%] h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(185,165,255,0.35), rgba(255,143,177,0.18) 45%, transparent 70%)' }}
        />
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-[10vw] bottom-[-10vh] h-[45vmin] w-[45vmin] rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, rgba(255,184,140,0.35), transparent 70%)' }}
        />
        <motion.div
          animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-[10vw] top-[-10vh] h-[45vmin] w-[45vmin] rounded-full opacity-40"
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

      {/* corner details — fade out as the zoom begins */}
      <motion.div style={{ opacity: chromeOpacity }}>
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
      </motion.div>

      {/* left: code window — the three dots actually work */}
      <motion.div style={{ x: lx, y: ly, opacity: chromeOpacity }} className="absolute left-[4vw] top-1/2 hidden w-[clamp(250px,23vw,350px)] -translate-y-1/2 xl:block">
        <div className="relative">
          <motion.div
            variants={winVariants}
            initial={false}
            animate={win === 'gone' ? 'bye' : win}
            style={{ pointerEvents: away ? 'none' : 'auto' }}
          >
            <motion.div animate={nope ? { x: [0, -9, 9, -6, 6, -3, 3, 0] } : { x: 0 }} transition={{ duration: 0.5 }}>
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="glass overflow-hidden rounded-2xl text-left"
              >
                <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
                  <button type="button" onClick={closeTry} aria-label="Close" data-cursor="Close" className="group flex h-3 w-3 items-center justify-center rounded-full bg-rose/70 transition hover:bg-rose">
                    <span className="text-[9px] font-bold leading-none text-ink opacity-0 transition group-hover:opacity-80">×</span>
                  </button>
                  <button type="button" onClick={minimise} aria-label="Minimise" data-cursor="Minimise" className="group flex h-3 w-3 items-center justify-center rounded-full bg-peach/70 transition hover:bg-peach">
                    <span className="text-[10px] font-bold leading-none text-ink opacity-0 transition group-hover:opacity-80">–</span>
                  </button>
                  <button type="button" onClick={toggleMax} aria-label="Maximise" data-cursor="Grow" className="group flex h-3 w-3 items-center justify-center rounded-full bg-mint/70 transition hover:bg-mint">
                    <span className="text-[10px] font-bold leading-none text-ink opacity-0 transition group-hover:opacity-80">+</span>
                  </button>
                  <span className={`ml-3 text-[11px] transition-colors ${nope ? 'text-rose' : 'text-white/40'}`}>{nope ? 'nice try :)' : 'about.js'}</span>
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
            </motion.div>
          </motion.div>

          <AnimatePresence>{win === 'bye' && <Planet key="planet" />}</AnimatePresence>
        </div>

        {win === 'gone' ? (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            onClick={() => setWin('open')}
            data-cursor="Bring back"
            className="mt-4 pl-1 text-left text-xs text-white/45 transition hover:text-peach"
          >
            // about.js flew off · bring it back ↺
          </motion.button>
        ) : (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3.2, duration: 1 }}
            className="mt-4 pl-1 text-left text-xs text-white/35"
          >
            // yes, I write my bio in code too
          </motion.p>
        )}
      </motion.div>

      {/* right: voice tour + floating stack */}
      <motion.div style={{ x: rx, y: ry, opacity: chromeOpacity }} className="absolute right-[4vw] top-1/2 z-20 hidden w-[clamp(250px,23vw,350px)] -translate-y-1/2 xl:block">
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
          <ChapterPills ready={ready} onPick={(c) => enter(true, c)} />
        </motion.div>

        {/* skills playground: drag a skill anywhere on the screen and it stays there (a refresh puts them all back) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] pb-4"
        >
          <div className="flex items-center justify-between px-4 pb-1 pt-3 text-[11px] text-white/35">
            <span>// skills</span>
            <span>drag one anywhere · refresh resets</span>
          </div>
          <div className="flex flex-wrap gap-x-2 gap-y-2.5 px-4 pt-2">
            {skillChips.map(([t, c], i) => (
              <SkillChip key={t} label={t} color={c} i={i} bounds={rootRef} />
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* portrait with orbit rings */}
      <div className="relative">
        <motion.div style={{ x: rx, y: ry }} className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative h-[min(62dvh,600px)] w-[min(62dvh,600px)]">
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
        <div className="relative z-30 aspect-[4/5] h-[min(52dvh,500px)]">
          <DotPortrait src="/me.jpg" onProgress={onProgress} onReady={onReady} explode={going} />
        </div>
      </div>

      <motion.div style={{ opacity: chromeOpacity }} className="relative mt-6 flex flex-col items-center">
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
                  onClick={() => enter(true)}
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
                onClick={() => enter(false)}
                disabled={!ready}
                data-cursor="Enter"
                className="btn-sweep rounded-full border border-white/50 bg-black/50 px-9 py-4 text-base text-white transition hover:border-white"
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
            click to enter · or just scroll down
          </motion.p>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

/** One skill. It floats until you pick it up; wherever you drop it, it stays. */
function SkillChip({ label, color, i, bounds }) {
  const [moved, setMoved] = useState(false)
  const [lifted, setLifted] = useState(false)
  const bob = 4 + (i % 5) * 0.7
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1, y: moved ? 0 : [0, -5, 0] }}
      transition={{
        opacity: { delay: 1.5 + i * 0.05, duration: 0.5 },
        scale: { delay: 1.5 + i * 0.05, duration: 0.5 },
        y: moved ? { duration: 0.3 } : { duration: bob, repeat: Infinity, ease: 'easeInOut', delay: (i % 7) * 0.3 },
      }}
      style={{ position: 'relative', zIndex: lifted ? 50 : moved ? 10 : 1 }}
      className="inline-block"
    >
      <motion.span
        drag
        dragConstraints={bounds}
        dragElastic={0.08}
        dragMomentum={false}
        onDragStart={() => {
          setMoved(true)
          setLifted(true)
        }}
        onDragEnd={() => setLifted(false)}
        whileHover={{ scale: 1.1 }}
        whileDrag={{ scale: 1.18 }}
        data-cursor="Drag"
        className={`glass flex touch-none select-none items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] transition-colors ${
          moved ? 'border-white/30 text-white' : 'text-white/75 hover:text-white'
        }`}
        style={lifted ? { boxShadow: `0 12px 30px -8px ${color}88` } : undefined}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: color, boxShadow: `0 0 8px 1px ${color}` }} />
        {label}
      </motion.span>
    </motion.span>
  )
}

/** The 7 chapters. Hover for a one-liner, click to enter with voice at that chapter. */
function ChapterPills({ ready, onPick }) {
  const [hot, setHot] = useState(null)
  const note = hot ? chapters.find(([c]) => c === hot)[1] : 'tap a chapter to jump straight in'
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {chapters.map(([c], i) => (
          <motion.button
            key={c}
            type="button"
            disabled={!ready}
            onClick={() => onPick(c)}
            onMouseEnter={() => setHot(c)}
            onMouseLeave={() => setHot(null)}
            onFocus={() => setHot(c)}
            onBlur={() => setHot(null)}
            data-cursor="Jump"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 + i * 0.1 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors disabled:cursor-wait ${
              hot === c ? 'border-peach/70 bg-peach/15 text-peach' : 'border-white/12 text-white/55'
            }`}
          >
            {c}
          </motion.button>
        ))}
      </div>
      <div className="mt-3 h-4 text-[11px] text-white/40">
        <span className="text-peach/80">→</span> {note}
      </div>
    </>
  )
}
