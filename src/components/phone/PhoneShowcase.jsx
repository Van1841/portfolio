import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { profile } from '../../data'
import AppIcon from './AppIcon'
import AppScreen from './AppScreen'

const PER_PAGE = 20 // 4 columns × 5 rows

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

const I = {
  github: 'M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z',
  linkedin: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z',
  mail: 'M2 5.5A2.5 2.5 0 0 1 4.5 3h15A2.5 2.5 0 0 1 22 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 18.5v-13Zm2.4.2 7.6 6.1 7.6-6.1-.6-.7H5l-.6.7Z',
  file: 'M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V9h5.5L13 3.5Z',
}

function DockIcon({ label, href, path, bg, fg = '#0d0820', newTab = true }) {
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
      style={{ background: bg, boxShadow: 'inset 0 1px 1px rgba(255,255,255,.5), 0 6px 14px -6px rgba(0,0,0,.6)' }}
    >
      <svg viewBox="0 0 24 24" className="h-[52%] w-[52%]" fill={fg}>
        <path d={path} />
      </svg>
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
 * A phone whose home screen holds every project as an app. Icons pop in when `ready` turns true;
 * tapping one opens it full-screen inside the phone. `onFull(project)` asks the page for the big popup.
 */
export default function PhoneShowcase({ projects, ready, onFull }) {
  const pages = chunk(projects, PER_PAGE)
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState(null)
  const [glow, setGlow] = useState('#b9a5ff')
  const [size, setSize] = useState({ w: 300, h: 620 })
  const screenRef = useRef(null)
  const dragging = useRef(false)

  // paging: a motion value so drag, buttons and dots all drive the same position
  const x = useMotionValue(0)
  const pageW = useRef(0)
  useEffect(() => {
    const el = screenRef.current
    const ro = new ResizeObserver(() => {
      pageW.current = el.offsetWidth
      setSize({ w: el.offsetWidth, h: el.offsetHeight })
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

  const openApp = (e, project) => {
    if (dragging.current) return
    const sr = screenRef.current.getBoundingClientRect()
    const k = sr.width / screenRef.current.offsetWidth || 1
    const tr = e.currentTarget.querySelector('[data-tile]').getBoundingClientRect()
    setOpen({ project, origin: { x: (tr.left - sr.left) / k, y: (tr.top - sr.top) / k, w: tr.width / k, h: tr.height / k } })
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

  return (
    <div onMouseMove={onMove} onMouseLeave={onLeave} style={{ perspective: 1400 }} className="relative">
      {/* light behind the phone, tinted by the app under the cursor */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -inset-10 rounded-full blur-3xl"
        animate={{ backgroundColor: glow, opacity: ready ? 0.3 : 0 }}
        transition={{ duration: 0.7 }}
      />

      <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}>
        <motion.div
          style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
          className="relative h-[min(78vh,680px)] aspect-[9/19] rounded-[46px] p-[9px]"
        >
          <div
            aria-hidden
            className="absolute inset-0 rounded-[46px]"
            style={{
              background: 'linear-gradient(145deg,#4a4068 0%,#17112a 38%,#2d2547 100%)',
              boxShadow: '0 60px 120px -30px rgba(0,0,0,.85), inset 0 0 0 1.5px rgba(255,255,255,.14)',
            }}
          />
          {/* side buttons */}
          <span aria-hidden className="absolute -left-[3px] top-[18%] h-8 w-[3px] rounded-l bg-[#2d2547]" />
          <span aria-hidden className="absolute -left-[3px] top-[26%] h-12 w-[3px] rounded-l bg-[#2d2547]" />
          <span aria-hidden className="absolute -right-[3px] top-[24%] h-16 w-[3px] rounded-r bg-[#2d2547]" />

          <div ref={screenRef} className="relative h-full w-full overflow-hidden rounded-[38px] bg-[#0b0716]">
            {/* wallpaper */}
            <div
              aria-hidden
              className="absolute inset-0"
              style={{ background: 'radial-gradient(120% 80% at 20% 0%, #4b2f86 0%, transparent 60%), radial-gradient(100% 70% at 100% 100%, #7a2f64 0%, transparent 62%), #0e0820' }}
            />
            <motion.div
              aria-hidden
              className="absolute -left-10 top-1/4 h-56 w-56 rounded-full bg-[#8ef0d0]/20 blur-3xl"
              animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              aria-hidden
              className="absolute -right-12 top-[55%] h-60 w-60 rounded-full bg-[#ffb88c]/20 blur-3xl"
              animate={{ x: [0, -50, 0], y: [0, -50, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* home screen (recedes while an app is open) */}
            <motion.div
              className="absolute inset-0 flex flex-col"
              animate={open ? { scale: 0.9, opacity: 0.45, filter: 'blur(5px)' } : { scale: 1, opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
            >
              <div className="h-[52px] shrink-0" />

              <div className="relative min-h-0 flex-1 overflow-hidden">
                <motion.div
                  style={{ x, width: `${pages.length * 100}%` }}
                  drag={pages.length > 1 ? 'x' : false}
                  dragConstraints={{ left: -(pages.length - 1) * size.w, right: 0 }}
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
                      {list.map((p, i) => (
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
                className="mx-3 mb-3 mt-1 flex shrink-0 items-center justify-around rounded-[26px] border border-white/10 bg-white/10 px-2 py-2.5 backdrop-blur-xl"
                initial={{ y: 60, opacity: 0 }}
                animate={ready ? { y: 0, opacity: 1 } : { y: 60, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.1 }}
              >
                <DockIcon label="GitHub" href={profile.github} path={I.github} bg="linear-gradient(150deg,#f3efff,#b9a5ff)" />
                <DockIcon label="LinkedIn" href={profile.linkedin} path={I.linkedin} bg="linear-gradient(150deg,#59a8ff,#0a66c2)" fg="#fff" />
                <DockIcon label="Mail" href={`mailto:${profile.email}`} path={I.mail} bg="linear-gradient(150deg,#ffd0b0,#ff8fb1)" newTab={false} />
                <DockIcon label="Resume" href={profile.resume} path={I.file} bg="linear-gradient(150deg,#b8fbe6,#4fd6ac)" />
              </motion.div>
            </motion.div>

            {/* the app that is open */}
            <AnimatePresence>
              {open && (
                <AppScreen
                  key={open.project.title}
                  project={open.project}
                  origin={open.origin}
                  size={size}
                  onClose={() => setOpen(null)}
                  onFull={() => onFull(open.project)}
                />
              )}
            </AnimatePresence>

            {/* status bar + dynamic island, always on top */}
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
            <motion.div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-2.5 z-50 flex -translate-x-1/2 items-center justify-center overflow-hidden rounded-full bg-black"
              animate={{ width: open ? 168 : 86, height: open ? 32 : 24 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            >
              <AnimatePresence>
                {open && (
                  <motion.span
                    key="label"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1, transition: { delay: 0.12 } }}
                    exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.1 } }}
                    className="flex items-center gap-1.5 px-3 text-[10px] font-semibold text-white"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: open.project.accent }} />
                    <span className="truncate">{open.project.title}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
