import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { profile } from '../data'
import Magnetic from './Magnetic'
import AvatarHead from './AvatarHead'

// (the old dotted-portrait intro is saved in docs/Gate.dotted.jsx.bak, the dot image in originals/dot-img.png)

// chapter pills: click one to enter with voice and land right there
const chapters = [
  ['hero', 'start from the top'],
  ['about', 'who I am'],
  ['experience', "where I've worked"],
  ['work', "things I've built"],
  ['skills', 'the toolkit'],
  ['achievements', 'a few wins'],
  ['contact', 'say hi'],
]

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return <>{now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase()}</>
}

const ease = [0.16, 1, 0.3, 1]

// she says something new every few seconds; click the bubble to hear the next one
const SAYS = [
  "hi! i'm vanshika 👋",
  'it works on my machine',
  'my code comments are 40% puns',
  'i debug with my earphones on',
  'have you tried turning it off and on?',
  'psst, scroll down, I talk',
  'this site has a train. really.',
]

/** First page: your avatar, following the cursor. Also the click that unlocks audio. */
export default function Gate({ onEnter }) {
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [say, setSay] = useState(0)
  const [flight, setFlight] = useState(0)

  // entering: once, from any route (buttons, chapter pills, nav, or scrolling on)
  const fired = useRef(false)
  const wantsIn = useRef(false)
  const [going, setGoing] = useState(false)

  const enter = useCallback(
    (withVoice, chapter) => {
      if (fired.current) return
      fired.current = true
      setGoing(true)
      setTimeout(() => onEnter(withVoice, chapter), reducedMotion ? 0 : 750)
    },
    [reducedMotion, onEnter],
  )

  useEffect(() => {
    if (!ready) return
    const t = setInterval(() => setSay((v) => (v + 1) % SAYS.length), 4200)
    return () => clearInterval(t)
  }, [ready, say])

  // a little plane crosses the top, once soon after she wakes up and once more later
  useEffect(() => {
    if (!ready || reducedMotion) return
    const a = setTimeout(() => setFlight(1), 2200)
    const b = setTimeout(() => setFlight(2), 15000)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [ready, reducedMotion])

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

  useEffect(() => {
    if (ready && wantsIn.current) {
      wantsIn.current = false
      enter(true)
    }
  }, [ready, enter])

  // gentle mouse parallax for rings and floating stickers
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const rx = useTransform(sx, (v) => v * 26)
  const ry = useTransform(sy, (v) => v * 18)
  const lx = useTransform(sx, (v) => v * -20)
  const ly = useTransform(sy, (v) => v * -14)
  useEffect(() => {
    const move = (e) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my])

  // nothing but the loader shows until she's ready, so no half-drawn text flashes while the poses decode
  const show = ready && !going
  const fade = { opacity: show ? 1 : 0, transition: 'opacity .6s' }

  return (
    <motion.div
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'circle(0% at 50% 55%)', transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
      className="fixed inset-0 z-[100] overflow-hidden bg-[#05030c] text-[#f4efe9]"
    >
      {/* same colour world as the rest of the site: deep plum, lilac + peach light, a blush glow behind her */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(60vmax 60vmax at 8% 6%, #c6a9ff2b, transparent 70%), radial-gradient(55vmax 55vmax at 95% 100%, #ffd0ad22, transparent 70%)' }} />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-1/2 top-[44%] h-[78vmin] w-[78vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,185,213,0.34), rgba(198,169,255,0.2) 45%, transparent 70%)' }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_40%,rgba(0,0,0,0.6)_100%)]" />
      </div>
      <Dust />

      {/* orbit rings behind her, the same ones the old dotted portrait had */}
      <motion.div style={{ x: rx, y: ry }} className="pointer-events-none absolute left-1/2 top-[46%] z-[1] -translate-x-1/2 -translate-y-1/2">
        <div className="relative h-[min(86dvh,860px)] w-[min(86dvh,860px)]">
          <div className="absolute inset-0 rounded-full border border-white/[0.07]" />
          <div className="absolute inset-[12%] rounded-full border border-white/[0.09]" />
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} className="absolute inset-[5%] rounded-full border border-dashed border-lilac/30">
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-peach shadow-[0_0_14px_3px_rgba(255,208,173,0.7)]" />
          </motion.div>
          <motion.div animate={{ rotate: -360 }} transition={{ duration: 28, repeat: Infinity, ease: 'linear' }} className="absolute inset-[19%] rounded-full border border-dashed border-rose/25">
            <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-mint shadow-[0_0_12px_3px_rgba(156,235,217,0.6)]" />
          </motion.div>
        </div>
      </motion.div>

      {/* the avatar */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={going ? { opacity: 0, scale: 1.12, y: -20 } : ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 40, scale: 0.97 }}
        transition={{ duration: going ? 0.7 : 1.2, ease }}
        className="gate-avatar"
      >
        <AvatarHead onReady={onReady} />
      </motion.div>

      {/* floating stickers + her speech bubble (large screens) */}
      <motion.div style={{ x: lx, y: ly, ...fade }} className="pointer-events-none absolute inset-0 z-[5] hidden lg:block">
        <Sticker className="left-[27%] top-[24%]" delay={1.3} tilt={-6}>
          <span className="h-2 w-2 rounded-full bg-peach shadow-[0_0_8px_2px_rgba(255,208,173,0.7)]" /> tabs open: <b className="text-peach">47</b>
        </Sticker>
        <Sticker className="left-[63%] top-[36%]" delay={1.55} tilt={5}>
          <span className="h-2 w-2 rounded-full bg-lilac shadow-[0_0_8px_2px_rgba(198,169,255,0.7)]" /> ctrl+z: <b className="text-lilac">best friend</b>
        </Sticker>
        <Sticker className="left-[30%] top-[45%]" delay={1.8} tilt={4}>
          <span className="h-2 w-2 rounded-full bg-mint shadow-[0_0_8px_2px_rgba(156,235,217,0.7)]" /> open to work
        </Sticker>
      </motion.div>

      <div className="pointer-events-none absolute left-[56%] top-[13vh] z-[6] hidden md:block" style={fade}>
        <motion.button
          type="button"
          onClick={() => setSay((v) => (v + 1) % SAYS.length)}
          data-cursor="Next"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={ready ? { opacity: 1, scale: 1 } : {}}
          transition={{ delay: 1.1, type: 'spring', stiffness: 200, damping: 14 }}
          className="pointer-events-auto relative origin-bottom-left rounded-2xl rounded-bl-sm border border-white/15 bg-[#fff0df] px-4 py-2.5 text-[13px] font-medium text-ink shadow-[0_14px_40px_-10px_rgba(255,185,213,0.6)]"
        >
          <AnimatePresence mode="wait">
            <motion.span key={say} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="block whitespace-nowrap">
              {SAYS[say]}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>

      {ready && <Sparkle />}
      {flight > 0 && !going && <Plane key={flight} dir={flight % 2 ? 1 : -1} top={flight % 2 ? '11vh' : '17vh'} />}

      {/* top bar */}
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: show ? 1 : 0, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 text-[11px] font-bold tracking-[0.08em] md:px-12 md:py-6"
      >
        <span className="tabular-nums">
          <Clock />
        </span>
        <nav className="hidden items-center gap-3 md:flex">
          {[
            ['HOME', 'hero'],
            ['WORK', 'work'],
            ['CONTACT', 'contact'],
          ].map(([t, c], i) => (
            <span key={t} className="flex items-center gap-3">
              {i > 0 && <span className="opacity-40">/</span>}
              <button disabled={!ready} onClick={() => enter(true, c)} data-cursor="Go" className="gate-link disabled:cursor-wait">
                {t}
              </button>
            </span>
          ))}
        </nav>
        <Magnetic>
          <button disabled={!ready} onClick={() => enter(true, 'contact')} data-cursor="Hi!" className="rounded-full bg-[#fff0df] px-5 py-3 text-[11px] font-bold tracking-[0.08em] text-ink transition hover:scale-105">
            BOOK A CALL
          </button>
        </Magnetic>
      </motion.header>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: going ? 0 : ready ? 0.75 : 0 }}
        transition={{ delay: 1.2, duration: 1 }}
        className="pointer-events-none absolute left-1/2 top-20 z-10 -translate-x-1/2 whitespace-nowrap text-[11px] tracking-wide text-white/55 md:top-[84px]"
      >
        psst, move your cursor, she's watching <span className="text-rose">✦</span>
      </motion.p>

      {/* headline, bottom-left: same serif-italic voice as the name further down */}
      <div className="absolute bottom-[13vh] left-5 z-10 md:bottom-[7vh] md:left-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: show ? 1 : 0, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mb-5 flex items-center gap-3 text-sm text-white/75"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-peach" style={{ animation: 'pulse-dot 1.6s infinite' }} />
          {profile.tagline} · {profile.location}
        </motion.div>
        <h1 className="gate-h1 font-name font-semibold italic">
          {[
            ['backend brain,', false],
            ['frontend heart,', false],
            ['& terrible puns.', true],
          ].map(([line, last], i) => (
            <span key={line} className="-ml-[0.14em] block overflow-hidden pb-[0.24em] pl-[0.14em] pr-[0.1em]">
              <motion.span
                initial={{ y: '140%', rotate: 4 }}
                animate={{ y: going ? '-140%' : ready ? 0 : '140%', rotate: 0 }}
                transition={{ delay: going ? i * 0.05 : 0.25 + i * 0.14, duration: 1.05, ease }}
                className={`block whitespace-nowrap ${last ? 'grad-text' : ''}`}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
      </div>

      {/* intro + buttons, bottom-right */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: show ? 1 : 0, y: 0 }}
        transition={{ delay: 0.9, duration: 0.9, ease }}
        className="absolute bottom-[8.5vh] right-5 z-20 hidden w-[min(310px,30vw)] text-[13.5px] leading-relaxed text-[#cfc9d3] md:bottom-[7vh] md:right-12 md:block"
      >
        <p>
          Hi, I'm Vanshika, an Associate Product Engineer who builds backends, AI helpers and web apps that people actually enjoy using.
        </p>
        <p className="mt-3 text-[12px] text-white/45">This tour has my voice. It plays as you scroll, and you can mute it any time from the top-right.</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <EnterButtons ready={ready} enter={enter} />
        </div>
        <div className="mt-5 hidden flex-col gap-2 xl:flex">
          <ChapterPills ready={ready} onPick={(c) => enter(true, c)} />
        </div>
      </motion.div>

      {/* phones: buttons sit under the headline */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: show ? 1 : 0 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="absolute inset-x-5 bottom-4 z-20 flex flex-wrap items-center gap-3 md:hidden"
      >
        <EnterButtons ready={ready} enter={enter} small />
      </motion.div>

      {!ready && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-center text-xs tracking-wide text-white/50">
          <motion.div animate={{ rotate: 360, scale: [1, 1.3, 1] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }} className="mb-2 text-lg text-rose">
            ✦
          </motion.div>
          waking her up…
        </div>
      )}
    </motion.div>
  )
}

/** A tiny plane with a dotted trail flies across the top, gently bobbing. */
function Plane({ dir = 1, top = '11vh' }) {
  return (
    <motion.div
      aria-hidden
      initial={{ x: dir === 1 ? '-14vw' : '114vw', y: 0, rotate: dir === 1 ? -4 : 4 }}
      animate={{ x: dir === 1 ? '114vw' : '-14vw', y: [0, -26, 6, -22], rotate: dir === 1 ? [-4, -9, 4, -6] : [4, 9, -4, 6] }}
      transition={{ duration: 11, ease: 'linear' }}
      className="pointer-events-none absolute left-0 z-[4]"
      style={{ top }}
    >
      <div className="relative" style={{ transform: dir === 1 ? 'none' : 'scaleX(-1)' }}>
        <span
          className="absolute right-full top-1/2 h-px w-[13vw] -translate-y-1/2"
          style={{
            background: 'repeating-linear-gradient(90deg, rgba(255,240,223,.65) 0 7px, transparent 7px 14px)',
            WebkitMaskImage: 'linear-gradient(to left, #000, transparent)',
            maskImage: 'linear-gradient(to left, #000, transparent)',
          }}
        />
        <svg width="46" height="22" viewBox="0 0 64 24" style={{ transform: 'scaleX(-1)', filter: 'drop-shadow(0 0 8px rgba(255,185,213,.7))' }}>
          <path d="M2 12 L22 8 L40 1 L47 1 L39 10 L58 10 C63 10 63 14 58 14 L39 14 L47 23 L40 23 L22 16 L2 12Z" fill="#fff0df" />
        </svg>
      </div>
    </motion.div>
  )
}

/** A small glass sticker that bobs about on its own. */
function Sticker({ children, className, delay = 1, tilt = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.6, rotate: tilt * 2 }} animate={{ opacity: 1, scale: 1, rotate: tilt }} transition={{ delay, type: 'spring', stiffness: 160, damping: 13 }} className={`absolute ${className}`}>
      <motion.div
        animate={{ y: [0, -9, 0] }}
        transition={{ duration: 4 + (delay % 2), repeat: Infinity, ease: 'easeInOut', delay }}
        className="glass flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] text-white/85 shadow-[0_10px_30px_-12px_rgba(198,169,255,0.5)] backdrop-blur"
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

/** One tiny star that twinkles beside her head. */
function Sparkle() {
  return (
    <motion.span
      aria-hidden
      animate={{ scale: [0.6, 1.2, 0.6], rotate: [0, 90, 180], opacity: [0.3, 1, 0.3] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      className="pointer-events-none absolute left-[41%] top-[19%] z-[5] hidden text-2xl text-[#fff0df] lg:block"
      style={{ textShadow: '0 0 14px rgba(255,185,213,.9)' }}
    >
      ✦
    </motion.span>
  )
}

function EnterButtons({ ready, enter, small }) {
  const pad = small ? 'px-6 py-3 text-sm' : 'px-6 py-3 text-[13px]'
  return (
    <>
      <Magnetic>
        <span className="relative inline-block">
          <motion.span
            aria-hidden
            animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-peach"
          />
          <button
            onClick={() => enter(true)}
            disabled={!ready}
            data-cursor="Enter"
            className={`btn-sweep relative flex items-center gap-2.5 rounded-full bg-gradient-to-r from-peach via-[#ff9d9d] to-rose font-bold tracking-wide text-ink shadow-[0_10px_40px_-8px_rgba(255,143,177,0.6)] transition disabled:opacity-60 ${pad}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H2v6h4l5 4V5Z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            </svg>
            ENTER WITH VOICE
            <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
              →
            </motion.span>
          </button>
        </span>
      </Magnetic>
      <Magnetic>
        <button
          onClick={() => enter(false)}
          disabled={!ready}
          data-cursor="Enter"
          className={`btn-sweep rounded-full border border-white/40 bg-black/40 font-bold tracking-wide text-white backdrop-blur transition hover:border-white disabled:opacity-60 ${pad}`}
        >
          SILENTLY
        </button>
      </Magnetic>
    </>
  )
}

/** A few pastel specks drifting upward. Pure CSS, transform/opacity only. */
function Dust() {
  const bits = Array.from({ length: 16 }, (_, i) => ({
    l: (i * 53 + 7) % 100,
    d: 9 + ((i * 7) % 9),
    s: ((i * 3) % 7) * -1.7,
    z: 2 + (i % 3),
    c: ['#ffd0ad', '#ffb9d5', '#c6a9ff', '#9cebd9'][i % 4],
  }))
  return (
    <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden>
      {bits.map((b, i) => (
        <span
          key={i}
          className="gate-dust"
          style={{ left: `${b.l}%`, width: b.z, height: b.z, background: b.c, boxShadow: `0 0 ${b.z * 3}px ${b.c}`, animationDuration: `${b.d}s`, animationDelay: `${b.s}s` }}
        />
      ))}
    </div>
  )
}

/** The 7 chapters. Hover for a one-liner, click to enter with voice at that chapter. */
function ChapterPills({ ready, onPick }) {
  const [hot, setHot] = useState(null)
  const note = hot ? chapters.find(([c]) => c === hot)[1] : 'jump straight to a chapter · or just scroll down'
  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {chapters.map(([c]) => (
          <button
            key={c}
            type="button"
            disabled={!ready}
            onClick={() => onPick(c)}
            onMouseEnter={() => setHot(c)}
            onMouseLeave={() => setHot(null)}
            onFocus={() => setHot(c)}
            onBlur={() => setHot(null)}
            data-cursor="Jump"
            className={`rounded-full border px-2.5 py-1 text-[11px] transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-wait ${
              hot === c ? 'border-peach/70 bg-peach/15 text-peach' : 'border-white/15 text-white/60'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="h-4 text-[11px] text-white/45">
        <span className="text-peach/80">→</span> {note}
      </div>
    </>
  )
}
