import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { profile } from '../../data'
import AppIcon from './AppIcon'
import Aura from '../Aura'
import { FileIcon, GithubIcon, LinkedinIcon, MailIcon } from '../icons'

const PER_PAGE = 20 // 4 columns × 5 rows
const SOON = Array.from({ length: 4 }, (_, i) => i)

const chunk = (arr, n) => Array.from({ length: Math.max(1, Math.ceil(arr.length / n)) }, (_, i) => arr.slice(i * n, i * n + n))

// icons pop in one after another, overshoot, and settle
const pop = {
  hidden: (i) => ({ scale: 0, opacity: 0, y: 28, rotate: (i % 2 ? 1 : -1) * (9 + ((i * 7) % 13)) }),
  show: (i) => ({
    scale: 1,
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { type: 'spring', stiffness: 380, damping: 12, mass: 0.8, delay: 0.2 + (i % PER_PAGE) * 0.045 },
  }),
}

const SOON_LINES = ['Cooking 🍳', 'Still in the oven', 'Compiling…', 'Needs more coffee ☕']
const WAKE_LINES = ['Screen off. Battery saved, mystery preserved.', 'Locked. Tap anywhere, I will not tell anyone.', 'Zzz… tap to wake the apps.']
const NOTES = ['1 new idea (unread)', 'Reminder: ship it', 'Another side project joined the chat', 'Your portfolio is looking good 👀']
const WIDGET = ['The first app is mostly vibes and one working button.', 'Currently in the oven. Please do not open the oven.', 'Shipping soon, once the coffee kicks in.', 'It compiles on my machine. Working on yours.']
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

function DockIcon({ label, href, children, bg, fg = '#0d0820', newTab = true }) {
  return (
    <motion.a
      href={href}
      {...(newTab ? { target: '_blank', rel: 'noreferrer' } : {})}
      aria-label={label}
      data-cursor={label}
      whileHover={{ scale: 1.22, y: -6 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 16 }}
      className="flex aspect-square w-[52px] items-center justify-center rounded-[14px]"
      style={{ background: bg, color: fg, boxShadow: 'inset 0 1px 1px rgba(255,255,255,.5), 0 6px 14px -6px rgba(0,0,0,.6)' }}
    >
      <span className="block h-[54%] w-[54%]">{children}</span>
    </motion.a>
  )
}

function Clock() {
  const fmt = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: false })
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 20000)
    return () => clearInterval(id)
  }, [])
  return <span>{t}</span>
}

/**
 * A phone whose home screen holds the mobile apps. Icons pop in when `ready` turns true.
 * Tapping one calls `onOpenApp(app, rect)` with the icon's on-screen box, so the page can grow the
 * big popup out of that exact spot.
 */
export default function PhoneShowcase({ apps, ready, onOpenApp, onBack }) {
  const pages = chunk(apps, PER_PAGE)
  const [page, setPage] = useState(0)
  const [glow, setGlow] = useState('#ff5fa2')
  const [width, setWidth] = useState(300)
  const screenRef = useRef(null)
  const dragging = useRef(false)
  const [asleep, setAsleep] = useState(false)
  const [soonLine, setSoonLine] = useState(0)
  const [toast, setToast] = useState('')
  const [wake] = useState(() => pick(WAKE_LINES))
  const flash = (t) => setToast(t)
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(id)
  }, [toast])

  // paging: one motion value so drag, buttons and dots all drive the same position
  const x = useMotionValue(0)
  const pageW = useRef(0)
  useEffect(() => {
    const el = screenRef.current
    const ro = new ResizeObserver(() => {
      pageW.current = el.offsetWidth
      setWidth(el.offsetWidth)
      x.set(-page * el.offsetWidth)
    })
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const c = animate(x, -page * pageW.current, { type: 'spring', stiffness: 260, damping: 30 })
    return () => c.stop()
  }, [page, x])

  const goto = (n) => setPage(Math.max(0, Math.min(pages.length - 1, n)))
  const onDragEnd = (_, i) => {
    setTimeout(() => (dragging.current = false), 60)
    const dir = i.offset.x < -45 || i.velocity.x < -450 ? 1 : i.offset.x > 45 || i.velocity.x > 450 ? -1 : 0
    const next = Math.max(0, Math.min(pages.length - 1, page + dir))
    if (next === page) animate(x, -page * pageW.current, { type: 'spring', stiffness: 260, damping: 30 })
    else setPage(next)
  }

  const openApp = (e, app) => {
    if (dragging.current) return
    onOpenApp(app, e.currentTarget.querySelector('[data-tile]').getBoundingClientRect())
  }

  // the phone leans toward the cursor
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 16 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 16 })
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => {
    mx.set(0)
    my.set(0)
  }

  const empty = apps.length === 0

  return (
    <div onMouseMove={onMove} onMouseLeave={onLeave} style={{ perspective: 1400 }} className="relative">
      <Aura tint={glow} on={ready} />

      <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}>
        <motion.div
          style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
          className="relative h-[min(78vh,680px)] aspect-[9/19] rounded-[46px] p-[9px]"
        >
          <div
            aria-hidden
            className="absolute inset-0 rounded-[46px]"
            style={{
              background: 'linear-gradient(145deg,#5a4e84 0%,#1b1432 38%,#3a3060 100%)',
              boxShadow: '0 60px 120px -30px rgba(0,0,0,.85), 0 0 60px -10px rgba(255,95,162,.45), inset 0 0 0 1.5px rgba(255,255,255,.2)',
            }}
          />
          {/* side buttons */}
          <button aria-label="Volume up" data-cursor="Vol +" onClick={() => flash('🔊 Volume: Maximum chaos')} className="absolute -left-[5px] top-[26%] h-12 w-[6px] rounded-l bg-[#3a3060] transition hover:bg-[#6a5aa8] active:translate-x-0.5" />
          <button aria-label="Volume down" data-cursor="Vol –" onClick={() => flash('🔈 Volume: Library mode')} className="absolute -left-[5px] top-[34%] h-12 w-[6px] rounded-l bg-[#3a3060] transition hover:bg-[#6a5aa8] active:translate-x-0.5" />
          <button aria-label={asleep ? 'Wake phone' : 'Lock phone'} data-cursor={asleep ? 'Wake' : 'Lock'} onClick={() => setAsleep((v) => !v)} className="absolute -right-[5px] top-[26%] h-16 w-[6px] rounded-r bg-[#3a3060] transition hover:bg-[#6a5aa8] active:-translate-x-0.5" />

          <div ref={screenRef} className="relative h-full w-full overflow-hidden rounded-[38px] bg-[#130a2e]">
            {/* wallpaper */}
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(120% 80% at 15% 0%, #7a3cff 0%, transparent 62%), radial-gradient(100% 75% at 100% 100%, #ff3d81 0%, transparent 60%), radial-gradient(80% 60% at 0% 100%, #00c9a0 0%, transparent 65%), #130a2e',
              }}
            />
            <motion.div
              aria-hidden
              className="absolute -left-10 top-1/4 h-56 w-56 rounded-full bg-[#8ef0d0]/25 blur-3xl"
              animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              aria-hidden
              className="absolute -right-12 top-[55%] h-60 w-60 rounded-full bg-[#ffb88c]/25 blur-3xl"
              animate={{ x: [0, -50, 0], y: [0, -50, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            />

            <div className="absolute inset-0 flex flex-col">
              <div className="h-[74px] shrink-0" />

              <div className="relative min-h-0 flex-1 overflow-hidden">
                <motion.div
                  style={{ x, width: `${pages.length * 100}%` }}
                  drag={pages.length > 1 ? 'x' : false}
                  dragConstraints={{ left: -(pages.length - 1) * width, right: 0 }}
                  dragElastic={0.18}
                  dragMomentum={false}
                  onDragStart={() => (dragging.current = true)}
                  onDragEnd={onDragEnd}
                  className="flex h-full touch-pan-y"
                >
                  {pages.map((list, pi) => (
                    <motion.div
                      key={pi}
                      initial="hidden"
                      animate={ready ? 'show' : 'hidden'}
                      className="grid h-full shrink-0 grid-cols-4 content-start gap-y-1 px-3"
                      style={{ width: `${100 / pages.length}%`, gridTemplateRows: 'repeat(5, minmax(0, 1fr))' }}
                    >
                      {empty
                        ? SOON.map((i) => (
                            <motion.button
                              key={i}
                              type="button"
                              custom={i}
                              variants={pop}
                              whileHover={{ scale: 1.1, rotate: i % 2 ? 4 : -4 }}
                              whileTap={{ scale: 0.86 }}
                              onClick={() => flash(SOON_LINES[i % SOON_LINES.length])}
                              aria-label="Coming soon"
                              data-cursor="Soon"
                              className="flex min-h-0 flex-col items-center justify-start gap-1 pt-1 outline-none"
                            >
                              <div className="flex aspect-square w-[72%] max-w-[62px] items-center justify-center rounded-[23%] border-2 border-dashed border-white/45 bg-white/10 text-xl text-white/70">
                                +
                              </div>
                              <span className="w-full truncate px-0.5 text-center text-[10px] font-medium leading-tight text-white/70">Soon</span>
                            </motion.button>
                          ))
                        : list.map((p, i) => (
                            <motion.button
                              key={p.title}
                              type="button"
                              custom={i}
                              variants={pop}
                              whileHover={{ scale: 1.14, y: -4 }}
                              whileTap={{ scale: 0.86 }}
                              onHoverStart={() => setGlow(p.accent)}
                              onClick={(e) => openApp(e, p)}
                              aria-label={`Open ${p.title}`}
                              data-cursor="Open"
                              className="flex min-h-0 flex-col items-center justify-start gap-1 pt-1 outline-none"
                            >
                              <div className="relative w-[72%] max-w-[62px]">
                                <AppIcon project={p} />
                                {p.isNew && (
                                  <span className="absolute -right-2 -top-1.5 rounded-full bg-[#ff3b5c] px-1.5 text-[7px] font-bold leading-[13px] text-white shadow-md">NEW</span>
                                )}
                              </div>
                              <span className="w-full truncate px-0.5 text-center text-[10px] font-medium leading-tight text-white/90">{p.title}</span>
                            </motion.button>
                          ))}
                    </motion.div>
                  ))}
                </motion.div>
                {empty && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 24, scale: 0.9 }}
                    animate={ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.6 }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSoonLine((n) => (n + 1) % WIDGET.length)}
                    data-cursor="Tap"
                    className="absolute inset-x-4 top-[30%] rounded-3xl border border-white/20 bg-white/15 px-4 py-4 text-left backdrop-blur-xl"
                  >
                    <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
                      <motion.span animate={{ rotate: [0, 18, -12, 0] }} transition={{ duration: 2.4, repeat: Infinity }}>
                        🚧
                      </motion.span>
                      Under construction
                    </span>
                    <span className="mt-2 block font-display text-[17px] font-semibold leading-snug text-white">{WIDGET[soonLine]}</span>
                    <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-white/20">
                      <motion.span className="block h-full rounded-full bg-gradient-to-r from-peach via-mint to-rose" animate={{ width: ['18%', '72%', '46%', '88%'] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
                    </span>
                    <span className="mt-2 block text-[10px] text-white/55">Tap for another status update</span>
                  </motion.button>
                )}
              </div>

              {/* page dots */}
              <div className="flex h-5 shrink-0 items-center justify-center gap-1.5">
                {pages.length > 1 &&
                  pages.map((_, i) => (
                    <button
                      key={i}
                      aria-label={`Page ${i + 1}`}
                      onClick={() => goto(i)}
                      className="h-1.5 rounded-full bg-white transition-all duration-300"
                      style={{ width: i === page ? 16 : 6, opacity: i === page ? 0.95 : 0.35 }}
                    />
                  ))}
              </div>

              {/* dock */}
              <motion.div
                className="mx-3 mb-3 mt-1 flex shrink-0 items-center justify-around rounded-[26px] border border-white/15 bg-white/15 px-2 py-2.5 backdrop-blur-xl"
                initial={{ y: 60, opacity: 0 }}
                animate={ready ? { y: 0, opacity: 1 } : { y: 60, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.1 }}
              >
                <DockIcon label="GitHub" href={profile.github} bg="linear-gradient(150deg,#f3efff,#b9a5ff)">
                  <GithubIcon />
                </DockIcon>
                <DockIcon label="LinkedIn" href={profile.linkedin} bg="linear-gradient(150deg,#59a8ff,#0a66c2)" fg="#fff">
                  <LinkedinIcon />
                </DockIcon>
                <DockIcon label="Mail" href={`mailto:${profile.email}`} bg="linear-gradient(150deg,#ffe3cf,#ff9bb8)" newTab={false}>
                  <MailIcon flap="#ffd9c4" />
                </DockIcon>
                <DockIcon label="Resume" href={profile.resume} bg="linear-gradient(150deg,#b8fbe6,#4fd6ac)">
                  <FileIcon fold="#b8fbe6" />
                </DockIcon>
              </motion.div>
            </div>

            {/* status bar + dynamic island */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-11 items-start justify-between px-7 pt-[14px] text-[11px] font-semibold text-white">
              <Clock />
              <span className="flex items-center gap-1.5">
                <svg viewBox="0 0 18 12" className="h-2.5 w-3.5" fill="currentColor">
                  <rect x="0" y="8" width="3" height="4" rx="1" />
                  <rect x="5" y="5" width="3" height="7" rx="1" />
                  <rect x="10" y="2.5" width="3" height="9.5" rx="1" />
                  <rect x="15" y="0" width="3" height="12" rx="1" />
                </svg>
                <span className="relative h-2.5 w-5 rounded-[3px] border border-white/70">
                  <span className="absolute inset-[1.5px] right-[3px] rounded-[1.5px] bg-white" />
                </span>
              </span>
            </div>
            <motion.button
              aria-label="Dynamic island"
              data-cursor="Poke"
              onClick={() => flash(pick(NOTES))}
              whileTap={{ scaleX: 1.35 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              className="absolute left-1/2 top-2.5 z-50 h-6 w-[86px] -translate-x-1/2 rounded-full bg-black"
            />

            <AnimatePresence>
              {toast && (
                <motion.div
                  key={toast}
                  initial={{ opacity: 0, y: -14, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="pointer-events-none absolute inset-x-5 top-12 z-[60] rounded-2xl border border-white/20 bg-black/75 px-3 py-2 text-center text-[11px] text-white backdrop-blur-md"
                >
                  {toast}
                </motion.div>
              )}
            </AnimatePresence>

            {onBack && (
              <button
                onClick={onBack}
                data-cursor="Browser"
                className="absolute left-1/2 top-[46px] z-30 -translate-x-1/2 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[9px] font-semibold tracking-wide text-white backdrop-blur-md transition hover:bg-white/30"
              >
                ↺ Browser
              </button>
            )}

            <AnimatePresence>
              {asleep && (
                <motion.button
                  key="lock"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setAsleep(false)}
                  data-cursor="Wake"
                  aria-label="Wake phone"
                  className="absolute inset-0 z-[55] flex flex-col items-center justify-center gap-3 bg-black px-8 text-center text-white"
                >
                  <span className="font-display text-6xl font-bold tracking-tight">
                    <Clock />
                  </span>
                  <span className="text-[12px] leading-relaxed text-white/70">{wake}</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
