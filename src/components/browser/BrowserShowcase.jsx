import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, Reorder, motion } from 'motion/react'
import AppIcon, { glyphOf, iconSrc } from '../phone/AppIcon'
import Shot from '../Shot'
import Aura from '../Aura'
import { FileIcon, GithubIcon, LinkedinIcon, MailIcon } from '../icons'
import { profile } from '../../data'
import { lockScroll } from '../../lib/scrollLock'

// ── fun stuff ────────────────────────────────────────────────
const LINES = [
  'No cookies here. Just projects.',
  'Works on my machine. Now on yours too.',
  'Zero ads. Six tabs. Infinite curiosity.',
  'Incognito mode is for people with fewer side projects.',
  'This browser runs on bugs and merge conflicts.',
  '404: free time not found. Projects found, though.',
  'Loading personality… 100%.',
  'Have you tried turning it off and on again? (Refresh. Every tab comes back.)',
]
const CLOSED_LINES = [
  'You closed the browser. Bold move. Nothing is lost, click the icon.',
  'Rage-quit detected. The browser forgives you.',
  'Closed! A refresh brings everything back, by the way.',
]
const MIN_LINES = ['Minimized. It is still in there. Promise.', 'Out of sight, still running. Like most of my side projects.']

const BOOKMARKS = [
  { label: 'GitHub', href: profile.github, icon: <GithubIcon /> },
  { label: 'LinkedIn', href: profile.linkedin, icon: <LinkedinIcon /> },
  { label: 'Resume', href: profile.resume, icon: <FileIcon fold="#0e0a1c" /> },
  { label: 'Say hi', href: `mailto:${profile.email}`, icon: <MailIcon flap="#0e0a1c" />, mail: true },
]

const pick = (arr, not) => {
  const rest = arr.filter((x) => x !== not)
  return rest[Math.floor(Math.random() * rest.length)]
}

function useTypewriter(text, speed = 24) {
  const [n, setN] = useState(0)
  useEffect(() => {
    setN(0)
    const id = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(id), v) : v + 1)), speed)
    return () => clearInterval(id)
  }, [text, speed])
  return text.slice(0, n)
}

// ── animation bits ──────────────────────────────────────────
const tabIn = {
  hidden: { opacity: 0, y: 18, scale: 0.8 },
  show: (d) => ({ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 420, damping: 22, delay: d } }),
}
const pop = {
  hidden: { scale: 0, opacity: 0, y: 22 },
  show: (i) => ({ scale: 1, opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 14, delay: 0.3 + i * 0.05 } }),
}
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.18 } } }
const rise = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 220, damping: 22 } } }

// ── helpers ─────────────────────────────────────────────────
const linksOf = (p) => p.links || (p.link ? [p.link] : [])
const hostOf = (p) => {
  const l = linksOf(p)[0]
  return l ? l.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : `${p.title.toLowerCase().replace(/\s+/g, '-')}.app`
}
const isHome = (id) => typeof id === 'string' && id.startsWith('home-')

function Favicon({ project, className = 'h-4 w-4' }) {
  const [broken, setBroken] = useState(false)
  const pic = !broken && iconSrc(project)
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[5px] font-display text-[8px] font-bold leading-none text-ink ${className}`}
      style={{ background: `linear-gradient(150deg, ${project.accent}, color-mix(in srgb, ${project.accent} 45%, #0d0820))` }}
    >
      {pic ? (
        <img
          src={pic.src}
          alt=""
          draggable={false}
          onError={() => setBroken(true)}
          className="h-full w-full object-cover"
          style={{ objectPosition: pic.logo ? 'center' : '50% 20%', transform: pic.logo && project.iconScale ? `scale(${project.iconScale})` : undefined }}
        />
      ) : (
        glyphOf(project).slice(0, 2)
      )}
    </span>
  )
}

const Icon = ({ d, className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

const greeting = () => {
  const h = new Date().getHours()
  return h < 5 ? 'Still awake' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Late night'
}

// ── pages ───────────────────────────────────────────────────

/** The new-tab page: a funny line, search, stack chips and shortcut icons. */
function NewTab({ projects, ready, onOpen, query, setQuery, notice, setNotice, onNext }) {
  const [line, setLine] = useState(() => pick(LINES))
  const typed = useTypewriter(line)
  const list = projects.filter((p) => `${p.title} ${p.kicker} ${p.tags.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()))
  const tags = useMemo(() => {
    const c = new Map()
    projects.forEach((p) => p.tags.forEach((t) => c.set(t, (c.get(t) || 0) + 1)))
    return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8).map(([t]) => t)
  }, [projects])
  const showApps = onNext && !query.trim()

  return (
    <motion.div
      initial={{ opacity: 0, filter: 'blur(8px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, filter: 'blur(6px)' }}
      transition={{ duration: 0.25 }}
      data-lenis-prevent
      className="relative flex h-full flex-col items-center overflow-y-auto px-5 pb-6 pt-5 [scrollbar-width:none] md:pt-7 [&::-webkit-scrollbar]:hidden"
    >
      {/* drifting colour behind the page */}
      <motion.div aria-hidden className="pointer-events-none absolute -left-10 top-0 h-64 w-64 rounded-full bg-[#ff3d81]/25 blur-3xl" animate={{ x: [0, 80, 0], y: [0, 30, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div aria-hidden className="pointer-events-none absolute -right-10 top-24 h-64 w-64 rounded-full bg-[#2dffb3]/20 blur-3xl" animate={{ x: [0, -70, 0], y: [0, 40, 0] }} transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }} />

      <div className="relative text-[12px] tracking-wide text-white/55">{greeting()}, human 👋</div>
      <div className="relative font-display text-4xl font-bold tracking-tight md:text-5xl">
        <span className="grad-text">VB</span>
        <span className="text-peach">.</span>
      </div>
      <button
        onClick={() => setLine((l) => pick(LINES, l))}
        data-cursor="Another"
        title="Click for another one"
        className="relative mt-1 min-h-[2.6em] max-w-md px-2 text-center text-[13px] italic leading-snug text-white/70 transition hover:text-white"
      >
        “{typed}
        <span className="ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 animate-pulse bg-peach" />”
      </button>

      <label className="relative mt-3 flex w-full max-w-md items-center gap-3 rounded-full border border-white/20 bg-white/[0.07] px-5 py-2.5 text-sm text-white/60 shadow-[0_0_30px_-8px_rgba(255,95,162,.5)] focus-within:border-peach/70 focus-within:text-white">
        <Icon d="M21 21l-4.3-4.3M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" className="h-4 w-4 shrink-0" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setNotice('')
          }}
          onKeyDown={(e) => e.key === 'Enter' && list[0] && onOpen(list[0].title)}
          placeholder="Search my projects"
          className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/40"
        />
        {query && (
          <button aria-label="Clear" onClick={() => setQuery('')} className="text-white/50 hover:text-white">
            ✕
          </button>
        )}
      </label>

      {notice && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="relative mt-3 rounded-full border border-peach/40 bg-peach/10 px-4 py-1.5 text-[12px] text-peach">
          {notice}
        </motion.div>
      )}

      <div className="relative mt-3 flex max-w-xl flex-wrap justify-center gap-1.5">
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => setQuery(query === t ? '' : t)}
            data-cursor="Filter"
            className={`rounded-full border px-3 py-1 font-mono text-[10px] tracking-wider transition ${query === t ? 'border-peach bg-peach text-ink' : 'border-white/15 text-white/65 hover:border-white/50 hover:text-white'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="relative mt-5 grid w-full max-w-2xl grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-5 md:grid-cols-6">
        {list.map((p, i) => (
          <motion.button
            key={p.title}
            type="button"
            custom={i}
            variants={pop}
            initial="hidden"
            animate={ready ? 'show' : 'hidden'}
            whileHover={{ scale: 1.14, y: -4 }}
            whileTap={{ scale: 0.88 }}
            onClick={() => onOpen(p.title)}
            data-cursor="Open"
            aria-label={`Open ${p.title}`}
            className="flex flex-col items-center gap-2 outline-none"
          >
            <div className="w-full max-w-[64px]">
              <AppIcon project={p} />
            </div>
            <span className="w-full truncate text-center text-[11px] text-white/85">{p.title}</span>
          </motion.button>
        ))}
        {showApps && (
          <motion.button
            type="button"
            custom={list.length}
            variants={pop}
            initial="hidden"
            animate={ready ? 'show' : 'hidden'}
            whileHover={{ scale: 1.14, y: -4 }}
            whileTap={{ scale: 0.88 }}
            onClick={onNext}
            data-cursor="Flip"
            aria-label="Open mobile apps"
            className="flex flex-col items-center gap-2 outline-none"
          >
            <div className="flex aspect-square w-full max-w-[64px] items-center justify-center rounded-[23%] border border-dashed border-white/40 bg-white/10 text-2xl">📱</div>
            <span className="w-full truncate text-center text-[11px] text-white/85">Mobile apps</span>
          </motion.button>
        )}
      </div>
      {list.length === 0 && <p className="relative mt-8 text-sm text-white/55">No project matches “{query}”. Try a stack chip above.</p>}
    </motion.div>
  )
}

function Thumb({ src, on, onClick, accent }) {
  const [bad, setBad] = useState(false)
  if (bad) return null
  return (
    <button
      onClick={onClick}
      data-cursor="Show"
      className={`h-10 w-14 shrink-0 overflow-hidden rounded-md border transition ${on ? 'scale-105' : 'opacity-55 hover:opacity-100'}`}
      style={{ borderColor: on ? accent : 'rgba(255,255,255,.12)' }}
    >
      <img src={src} alt="" draggable={false} onError={() => setBad(true)} className="h-full w-full object-cover" />
    </button>
  )
}

/** One project, laid out like a small website inside a tab. */
function ProjectPage({ project: p, index, total, onFull, onTag, onStep, onToast }) {
  const a = p.accent
  const links = linksOf(p)
  const video = p.media?.some((m) => m.type === 'youtube')
  const imgs = useMemo(() => [...new Set([p.image, ...(p.media || []).filter((m) => m.type === 'image' && m.src).map((m) => m.src)].filter(Boolean))], [p])
  const [shot, setShot] = useState(0)
  const copy = async () => {
    const url = links[0]?.href
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      onToast('Link copied 📋')
    } catch {
      onToast(url)
    }
  }
  return (
    <motion.div
      initial={{ opacity: 0, x: 46, filter: 'blur(8px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: -34, filter: 'blur(6px)' }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      data-lenis-prevent
      className="flex h-full flex-col overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-2 text-[11px] text-white/50">
        <span className="flex items-center gap-2">
          <Favicon project={p} />
          <span className="font-semibold text-white/80">{p.title}</span>
        </span>
        <span className="flex items-center gap-1">
          <button aria-label="Previous project" onClick={() => onStep(-1)} data-cursor="Prev" className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white/10 hover:text-white">
            ‹
          </button>
          <span className="font-mono">
            {index + 1}/{total}
          </span>
          <button aria-label="Next project" onClick={() => onStep(1)} data-cursor="Next" className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white/10 hover:text-white">
            ›
          </button>
        </span>
      </div>

      <div className="grid flex-1 items-center gap-5 p-5 md:grid-cols-[1.2fr_1fr] md:gap-8 md:p-8">
        <div>
          <button
            onClick={(e) => onFull(p, e.currentTarget.getBoundingClientRect())}
            data-cursor="Expand"
            aria-label={`Open ${p.title} full view`}
            className="group relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10"
            style={{ boxShadow: `0 30px 80px -30px ${a}aa` }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={imgs[shot]} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0">
                <div className="h-full w-full transition duration-700 group-hover:scale-[1.04]">
                  <Shot src={imgs[shot]} project={p} />
                </div>
              </motion.div>
            </AnimatePresence>
            {video && shot === 0 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/10">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-ink">▶</span>
              </span>
            )}
          </button>
          {imgs.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" data-lenis-prevent>
              {imgs.map((src, i) => (
                <Thumb key={src} src={src} on={i === shot} accent={a} onClick={() => setShot(i)} />
              ))}
            </div>
          )}
        </div>

        <motion.div variants={stagger} initial="hidden" animate="show">
          <motion.div variants={rise} className="font-mono text-[11px] tracking-wide text-white/50">
            <span style={{ color: a }}>
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            {p.date && <> · {p.date}</>}
          </motion.div>
          <motion.h4 variants={rise} className="mt-2 font-display text-[clamp(1.7rem,2.6vw,2.5rem)] font-medium leading-[1.05] tracking-tight">
            {p.title}
          </motion.h4>
          <motion.p variants={rise} className="mt-1.5 text-[15px] text-white/60">
            {p.kicker}
          </motion.p>
          <motion.ul variants={rise} className="mt-4 space-y-2 text-[13px] leading-relaxed text-white/75">
            {p.points.slice(0, 2).map((pt, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full" style={{ background: a }} />
                {pt}
              </li>
            ))}
          </motion.ul>
          <motion.div variants={rise} className="mt-4 flex flex-wrap gap-1.5">
            {p.tags.slice(0, 6).map((t) => (
              <button
                key={t}
                onClick={() => onTag(t)}
                data-cursor="Search"
                title={`Find projects with ${t}`}
                className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-white/70 transition hover:border-white/60 hover:bg-white/10 hover:text-white"
              >
                {t}
              </button>
            ))}
          </motion.div>
          <motion.div variants={rise} className="mt-5 flex flex-wrap gap-2">
            {links.map((l, k) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                data-cursor="Open"
                className={`btn-sweep rounded-full px-5 py-2.5 text-[13px] ${k === 0 ? 'text-ink' : 'border border-white/25 text-white/85'}`}
                style={k === 0 ? { background: a, '--sweep': '#fff' } : { '--sweep': '#fff' }}
              >
                {l.label} ↗
              </a>
            ))}
            <button
              onClick={(e) => onFull(p, e.currentTarget.getBoundingClientRect())}
              data-cursor="Expand"
              className="btn-sweep rounded-full border border-white/25 px-5 py-2.5 text-[13px] text-white/85"
              style={{ '--sweep': '#fff' }}
            >
              Full view ⤢
            </button>
            {links[0] && (
              <button onClick={copy} data-cursor="Copy" aria-label="Copy link" className="rounded-full border border-white/15 px-3.5 py-2.5 text-[13px] text-white/60 transition hover:border-white/50 hover:text-white">
                ⧉
              </button>
            )}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  )
}

function EmptyBrowser({ onNew }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <div className="text-5xl">🫠</div>
      <p className="max-w-sm font-display text-xl leading-snug">You closed every tab. Bold.</p>
      <p className="max-w-sm text-[13px] text-white/55">Refresh the page and they all come back. Or open a new tab and start over.</p>
      <button onClick={onNew} data-cursor="New tab" className="btn-sweep rounded-full bg-peach px-6 py-2.5 text-sm text-ink" style={{ '--sweep': '#fff' }}>
        Open a new tab
      </button>
    </motion.div>
  )
}

const CTA_LINES = [
  'Click the apps below. They do not bite. Most of them.',
  'Go on, click an app. Your curiosity has been waiting.',
  'Apps below. Clicking is free. Hiring me is also free (for you).',
  'Plot twist: every icon below is a real project. Click one.',
  'Nothing to see up here. Everything to see down there.',
]

/** A little macOS-style home screen shown when the window is closed or minimised. Every project is an app in the dock. */
function Desktop({ mode, projects, onRestore, onOpen }) {
  const [line] = useState(() => pick(mode === 'closed' ? CLOSED_LINES : MIN_LINES))
  const [cta] = useState(() => pick(CTA_LINES))
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 30000)
    return () => clearInterval(t)
  }, [])
  const clock = time.toLocaleString('en', { weekday: 'short', hour: 'numeric', minute: '2-digit' })
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-white/15"
      style={{ background: 'radial-gradient(90% 70% at 15% 0%, #7a3cff 0%, transparent 60%), radial-gradient(80% 70% at 100% 100%, #ff3d81 0%, transparent 60%), radial-gradient(60% 50% at 60% 40%, #ffb88c55 0%, transparent 70%), #130a2e' }}
    >
      {/* menu bar */}
      <div className="flex h-7 shrink-0 items-center justify-between bg-black/25 px-4 text-[11px] text-white/90 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <span className="text-sm leading-none"></span>
          <span className="font-semibold">Finder</span>
          <span className="hidden text-white/70 sm:inline">File</span>
          <span className="hidden text-white/70 sm:inline">View</span>
          <span className="hidden text-white/70 sm:inline">Go</span>
        </div>
        <span>{clock}</span>
      </div>

      {/* the funny line */}
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
        <p className="max-w-md font-display text-xl leading-snug sm:text-2xl md:text-3xl">{cta}</p>
        <p className="max-w-sm text-xs text-white/55">{line}</p>
        <motion.span className="mt-1 text-xl text-peach" animate={{ y: [0, 6, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
          ↓
        </motion.span>
      </div>

      {/* dock */}
      <div className="flex shrink-0 justify-center px-3 pb-3">
        <div className="no-scrollbar flex max-w-full items-end gap-3 overflow-x-auto rounded-[22px] border border-white/20 bg-white/15 px-3 pb-2 pt-3 backdrop-blur-xl">
          <DockItem label="Browser" onClick={onRestore} cursor="Reopen">
            <span className="flex aspect-square w-full items-center justify-center rounded-[23%] bg-gradient-to-br from-[#ffb88c] to-[#ff5a94] font-display text-base font-bold text-ink shadow-lg">VB</span>
          </DockItem>
          <span className="mb-5 h-10 w-px shrink-0 self-end bg-white/25" />
          {projects.map((p) => (
            <DockItem key={p.title} label={p.title} onClick={() => onOpen(p.title)} cursor="Open">
              <AppIcon project={p} />
            </DockItem>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function DockItem({ label, onClick, cursor, children }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      data-cursor={cursor}
      aria-label={label}
      className="flex w-12 shrink-0 flex-col items-center gap-1 sm:w-14"
      whileHover={{ scale: 1.25, y: -8 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
    >
      <div className="w-full">{children}</div>
      <span className="w-[4.5rem] truncate text-center text-[9px] leading-tight text-white/85">{label}</span>
    </motion.button>
  )
}

/** A pair of googly eyes whose pupils follow the cursor. */
function Eyes() {
  const refs = [useRef(null), useRef(null)]
  const pupils = [useRef(null), useRef(null)]
  useEffect(() => {
    const move = (e) => {
      refs.forEach((r, i) => {
        const el = r.current
        const pu = pupils[i].current
        if (!el || !pu) return
        const b = el.getBoundingClientRect()
        const dx = e.clientX - (b.left + b.width / 2)
        const dy = e.clientY - (b.top + b.height / 2)
        const d = Math.hypot(dx, dy) || 1
        const m = Math.min(3.2, d / 18)
        pu.style.transform = `translate(${(dx / d) * m}px, ${(dy / d) * m}px)`
      })
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <span className="flex gap-[3px]" aria-hidden>
      {refs.map((r, i) => (
        <span key={i} ref={r} className="relative flex h-[15px] w-[15px] items-center justify-center rounded-full bg-white shadow-[inset_0_-1px_2px_rgba(0,0,0,.25)]">
          <span ref={pupils[i]} className="h-[7px] w-[7px] rounded-full bg-[#14102a] transition-transform duration-75" />
        </span>
      ))}
    </span>
  )
}

/**
 * A working browser window. Tabs: click, close, drag to reorder, "+" for more. Address bar: type a name, pick a
 * suggestion. Back / forward / reload work, the bookmarks are real links, and the red / yellow / green dots close,
 * minimise and full-screen it. `onFull(project, rect)` asks the page for the big popup; `onNext` flips to the phone.
 */
export default function BrowserShowcase({ projects, ready, onFull: openFull, onNext }) {
  // the big popup lives outside this window, so it would be hidden in full screen: leave full screen first
  const onFull = async (p, rect) => {
    if (document.fullscreenElement) {
      await document.exitFullscreen?.().catch(() => {})
      await new Promise((r) => setTimeout(r, 250))
    }
    if (pfsRef.current) {
      setPfs(false)
      await new Promise((r) => setTimeout(r, 250))
    }
    openFull(p, rect)
  }

  const byTitle = useMemo(() => new Map(projects.map((p, i) => [p.title, { p, i }])), [projects])
  const [tabs, setTabs] = useState(() => ['home-0', ...projects.map((p) => p.title)])
  const [active, setActive] = useState('home-0')
  const [back, setBack] = useState([])
  const [fwd, setFwd] = useState([])
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [win, setWin] = useState('open') // open | min | closed
  const [reload, setReload] = useState(0)
  const [toast, setToast] = useState('')
  const [focus, setFocus] = useState(false)
  const [fs, setFs] = useState(false)
  const [fsSeen, setFsSeen] = useState(false)
  const [pfs, setPfs] = useState(false) // page-covering "full screen" for touch devices, where the real API is missing
  const pfsRef = useRef(false)
  useEffect(() => {
    pfsRef.current = pfs
    if (!pfs) return
    const unlock = lockScroll()
    const esc = (e) => e.key === 'Escape' && setPfs(false)
    window.addEventListener('keydown', esc)
    return () => {
      unlock()
      window.removeEventListener('keydown', esc)
    }
  }, [pfs])
  const [addr, setAddr] = useState('')
  const idRef = useRef(1)
  const frameRef = useRef(null)
  const current = byTitle.get(active)

  // the first batch of tabs pops in one after another; tabs opened later appear at once
  const firstBatch = useRef(true)
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => (firstBatch.current = false), 2200)
    return () => clearTimeout(t)
  }, [ready])
  useEffect(() => {
    const on = () => {
      const is = document.fullscreenElement === frameRef.current
      setFs(is)
      if (is) setFsSeen(true)
    }
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(t)
  }, [toast])

  const exists = (id) => tabs.includes(id)
  const go = (id) => {
    if (!id || id === active) return
    if (active) setBack((b) => [...b, active])
    setFwd([])
    setActive(id)
  }
  const openProject = (title) => {
    setTabs((t) => (t.includes(title) ? t : [...t, title]))
    go(title)
  }
  const newTab = () => {
    const id = `home-${idRef.current++}`
    setTabs((t) => [...t, id])
    setQuery('')
    setNotice('')
    go(id)
  }
  const closeTab = (id) => {
    const i = tabs.indexOf(id)
    setTabs(tabs.filter((t) => t !== id))
    if (active === id) setActive(tabs[i + 1] ?? tabs[i - 1] ?? null)
  }
  const goBack = () => {
    const b = back.filter(exists)
    const prev = b.pop()
    if (!prev) return
    setBack(b)
    if (active) setFwd((f) => [active, ...f])
    setActive(prev)
  }
  const goFwd = () => {
    const f = fwd.filter(exists)
    const next = f.shift()
    if (!next) return
    setFwd(f)
    if (active) setBack((b) => [...b, active])
    setActive(next)
  }
  const step = (dir) => {
    const list = tabs.filter((t) => byTitle.has(t))
    if (!list.length) return
    const i = list.indexOf(active)
    go(list[(i + dir + list.length) % list.length])
  }
  const searchTag = (t) => {
    const homeTab = tabs.find(isHome)
    setQuery(t)
    setNotice('')
    if (homeTab) go(homeTab)
    else newTab()
    setQuery(t)
  }
  const toggleFs = () => {
    const el = frameRef.current
    if (!el) return
    if (pfs) return setPfs(false)
    if (document.fullscreenElement) return document.exitFullscreen?.()
    const touch = window.matchMedia('(hover: none)').matches
    const fallback = () => {
      setPfs(true)
      setFsSeen(true)
    }
    if (touch || !el.requestFullscreen) fallback()
    else el.requestFullscreen().catch(fallback)
  }

  // address bar
  const url = current ? hostOf(current.p) : ''
  const suggestions = useMemo(() => {
    const q = addr.trim().toLowerCase()
    const score = (p) => (p.title.toLowerCase().startsWith(q) ? 0 : p.title.toLowerCase().includes(q) ? 1 : 2)
    const ps = projects
      .filter((p) => !q || `${p.title} ${p.tags.join(' ')} ${hostOf(p)}`.toLowerCase().includes(q))
      .sort((a, b) => (q ? score(a) - score(b) : 0))
      .map((p) => ({ kind: 'project', p, label: p.title, sub: hostOf(p) }))
    const bs = BOOKMARKS.filter((b) => !q || b.label.toLowerCase().includes(q)).map((b) => ({ kind: 'link', b, label: b.label, sub: b.href.replace(/^https?:\/\/(www\.)?|^mailto:/, '') }))
    return [...ps, ...bs].slice(0, 6)
  }, [addr, projects])
  const choose = (s) => {
    setFocus(false)
    if (s.kind === 'project') openProject(s.p.title)
    else window.open(s.b.href, s.b.mail ? '_self' : '_blank', 'noopener')
  }
  const submitAddr = () => {
    const q = addr.trim()
    if (!q) return setFocus(false)
    const s = suggestions[0]
    if (s) return choose(s)
    setFocus(false)
    const homeTab = tabs.find(isHome)
    setQuery('')
    setNotice(`Nothing called “${q}”. Try a project name or a stack chip.`)
    if (homeTab) go(homeTab)
    else newTab()
    setNotice(`Nothing called “${q}”. Try a project name or a stack chip.`)
  }

  const accent = current?.p.accent ?? '#9a72ff'
  const showFrame = win === 'open'

  const frameEl = (
      <motion.div
        ref={frameRef}
        className={`bsc-frame flex flex-col overflow-hidden border border-white/20 bg-[#0e0a1c] ${pfs ? 'fixed inset-0 z-[999] h-[100dvh] w-screen rounded-none pt-[env(safe-area-inset-top)]' : 'relative h-full w-full rounded-2xl'}`}
        animate={showFrame ? { opacity: 1, scale: 1, y: 0, boxShadow: `0 40px 120px -20px ${accent}aa, 0 0 0 1px rgba(255,255,255,.06)` } : { opacity: 0, scale: win === 'min' ? 0.5 : 0.88, y: win === 'min' ? '60%' : 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 26 }}
        // 'inherit', not 'auto': once the browser has flipped away its parent turns clicks off, and 'auto'
        // would let this hidden window keep catching the clicks meant for the phone in front of it.
        style={{ pointerEvents: showFrame ? 'inherit' : 'none' }}
      >
        {/* tab strip */}
        <div className="flex shrink-0 items-end gap-1 bg-[#07040f] px-3 pt-2.5" role="tablist">
          <div className="mb-3.5 mr-2 flex gap-2.5 sm:mb-3 sm:gap-2">
            <button aria-label="Close window" data-cursor="Close" onClick={() => setWin('closed')} className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#ff5f57] sm:h-3 sm:w-3 text-[8px] leading-none text-black/60">
              <span className="opacity-0 group-hover:opacity-100">✕</span>
            </button>
            <button aria-label="Minimise window" data-cursor="Minimise" onClick={() => setWin('min')} className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#febc2e] sm:h-3 sm:w-3 text-[9px] leading-none text-black/60">
              <span className="opacity-0 group-hover:opacity-100">–</span>
            </button>
            <span className="relative flex h-3.5 w-3.5 items-center justify-center sm:h-3 sm:w-3">
              {!fsSeen && (
                <motion.span aria-hidden className="absolute inset-0 rounded-full bg-[#28c840]" animate={{ scale: [1, 3.2], opacity: [0.7, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }} />
              )}
              <motion.button
                aria-label="Full screen"
                data-cursor="Full screen"
                onClick={toggleFs}
                animate={!fsSeen ? { scale: [1, 1.45, 1] } : { scale: 1 }}
                transition={!fsSeen ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } : undefined}
                whileHover={{ scale: 1.6 }}
                className="group relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#28c840] sm:h-3 sm:w-3 text-[8px] leading-none text-black/60 shadow-[0_0_10px_2px_rgba(40,200,64,.7)]"
              >
                <span className="opacity-0 group-hover:opacity-100">⤢</span>
              </motion.button>
              <AnimatePresence>
                {ready && !fsSeen && !fs && !pfs && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.7 }}
                    animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 18, delay: 1.2 } }}
                    exit={{ opacity: 0, y: -6, scale: 0.8, transition: { duration: 0.15 } }}
                    className="pointer-events-none absolute left-[-26px] top-[26px] z-40 flex origin-top-left items-center gap-2 whitespace-nowrap rounded-full border border-[#28c840]/60 bg-[#0b2a14] px-3 py-1.5 text-[11px] font-medium text-[#b9ffc8] shadow-[0_8px_30px_-6px_rgba(40,200,64,.7)]"
                  >
                    <span aria-hidden className="absolute -top-1 left-8 h-2 w-2 rotate-45 border-l border-t border-[#28c840]/60 bg-[#0b2a14]" />
                    <Eyes />
                    Psst, see it in full screen!
                  </motion.div>
                )}
              </AnimatePresence>
            </span>
          </div>
          <Reorder.Group as="div" axis="x" values={tabs} onReorder={setTabs} className="flex min-w-0 flex-1 items-end gap-1">
            <AnimatePresence mode="popLayout">
              {tabs.map((id, i) => {
                const entry = byTitle.get(id)
                const on = active === id
                return (
                  <Reorder.Item
                    as="div"
                    key={id}
                    value={id}
                    role="tab"
                    aria-selected={on}
                    tabIndex={0}
                    custom={firstBatch.current ? 0.1 + i * 0.08 : 0}
                    variants={tabIn}
                    initial="hidden"
                    animate={ready ? 'show' : 'hidden'}
                    exit={{ opacity: 0, y: 14, scale: 0.8, transition: { duration: 0.18 } }}
                    whileDrag={{ scale: 1.06, zIndex: 20 }}
                    onTap={(e) => {
                      if (e.target.closest?.('[data-close]')) return
                      go(id)
                    }}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && go(id)}
                    data-cursor={on ? undefined : 'Open'}
                    className={`group relative flex h-9 min-w-0 select-none ${on ? 'max-md:flex-[3]' : ''} flex-1 items-center gap-2 rounded-t-xl px-3 text-[12px] ${isHome(id) ? 'max-w-[128px]' : 'max-w-[190px]'} ${on ? 'text-white' : 'text-white/55 hover:bg-white/[0.06]'}`}
                  >
                    {on && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-t-xl bg-[#0e0a1c]" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                    {on && <motion.span layoutId="tab-line" className="absolute inset-x-3 top-0 h-[2px] rounded-full" style={{ background: accent }} />}
                    <span className="relative z-10 flex min-w-0 items-center gap-2">
                      {entry ? <Favicon project={entry.p} /> : <Icon d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" className="h-3.5 w-3.5 shrink-0" />}
                      <span className="truncate">{entry ? entry.p.title : 'New tab'}</span>
                    </span>
                    <button
                      data-close
                      aria-label="Close tab"
                      onClick={() => closeTab(id)}
                      className={`absolute right-1.5 top-1/2 z-10 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-[#1c1530] text-[10px] text-white/55 opacity-0 transition hover:bg-white/20 hover:text-white group-hover:opacity-100 ${on ? '[@media(hover:none)]:opacity-100' : ''}`}
                    >
                      ✕
                    </button>
                  </Reorder.Item>
                )
              })}
            </AnimatePresence>
            <button aria-label="New tab" onClick={newTab} data-cursor="New tab" className="mb-1.5 ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white">
              <Icon d="M12 5v14M5 12h14" className="h-3.5 w-3.5" />
            </button>
          </Reorder.Group>
        </div>

        {/* toolbar */}
        <div className="relative z-20 flex shrink-0 items-center gap-2 bg-[#0e0a1c] px-3 py-2 text-white/50">
          <button aria-label="Back" onClick={goBack} disabled={!back.some(exists)} className="transition enabled:hover:text-white disabled:opacity-30">
            <Icon d="M15 18l-6-6 6-6" className="h-4 w-4" />
          </button>
          <button aria-label="Forward" onClick={goFwd} disabled={!fwd.some(exists)} className="transition enabled:hover:text-white disabled:opacity-30">
            <Icon d="M9 18l6-6-6-6" className="h-4 w-4" />
          </button>
          <button aria-label="Reload" onClick={() => setReload((r) => r + 1)} className="transition hover:text-white">
            <motion.span key={reload} initial={{ rotate: 0 }} animate={{ rotate: reload ? 360 : 0 }} transition={{ duration: 0.6 }} className="block">
              <Icon d="M21 12a9 9 0 11-3-6.7M21 4v5h-5" className="h-4 w-4" />
            </motion.span>
          </button>
          <div className="relative mx-1 min-w-0 flex-1">
            <label className="flex items-center gap-2 rounded-full bg-black/35 px-4 py-1.5 text-[12px] text-white/70 focus-within:bg-black/55 focus-within:ring-1 focus-within:ring-peach/60">
              <Icon d="M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z" className="h-3 w-3 shrink-0" />
              <input
                value={focus ? addr : url}
                placeholder="Search my projects or type a name"
                onFocus={(e) => {
                  setAddr('')
                  setFocus(true)
                  e.target.select()
                }}
                onBlur={() => setTimeout(() => setFocus(false), 120)}
                onChange={(e) => setAddr(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitAddr()
                  if (e.key === 'Escape') e.target.blur()
                }}
                className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/40"
              />
            </label>
            <AnimatePresence>
              {focus && suggestions.length > 0 && (
                <motion.ul
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-white/15 bg-[#17112a]/95 py-1.5 shadow-2xl backdrop-blur-xl"
                >
                  {suggestions.map((s) => (
                    <li key={s.label}>
                      <button
                        onMouseDown={(e) => {
                          e.preventDefault()
                          choose(s)
                        }}
                        data-cursor="Go"
                        className="flex w-full items-center gap-3 px-3.5 py-1.5 text-left text-[12px] text-white/85 transition hover:bg-white/10"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center text-white/70">
                          {s.kind === 'project' ? <Favicon project={s.p} className="h-5 w-5" /> : <span className="h-4 w-4">{s.b.icon}</span>}
                        </span>
                        <span className="font-medium">{s.label}</span>
                        <span className="truncate text-white/40">{s.sub}</span>
                      </button>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* bookmarks bar */}
        <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-t border-white/5 bg-[#0e0a1c] px-3 pb-2 text-[11px] text-white/65 [scrollbar-width:none]">
          {BOOKMARKS.map((b) => (
            <a
              key={b.label}
              href={b.href}
              {...(b.mail ? {} : { target: '_blank', rel: 'noreferrer' })}
              data-cursor={b.label}
              className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 transition hover:bg-white/10 hover:text-white"
            >
              <span className="h-3.5 w-3.5">{b.icon}</span>
              {b.label}
            </a>
          ))}
          {onNext && (
            <button onClick={onNext} data-cursor="Flip" className="ml-auto shrink-0 rounded-full bg-gradient-to-r from-peach/90 to-rose/90 px-3 py-1 font-medium text-ink transition hover:brightness-110">
              Mobile apps ↻
            </button>
          )}
        </div>

        {/* page */}
        <div className="relative min-h-0 flex-1 overflow-hidden border-t border-white/5 bg-[#0e0a1c]">
          <AnimatePresence mode="wait" initial={false}>
            {active === null ? (
              <EmptyBrowser key="empty" onNew={newTab} />
            ) : current ? (
              <ProjectPage key={`${active}-${reload}`} project={current.p} index={current.i} total={projects.length} onFull={onFull} onTag={searchTag} onStep={step} onToast={setToast} />
            ) : (
              <NewTab key={`${active}-${reload}`} projects={projects} ready={ready} onOpen={openProject} query={query} setQuery={setQuery} notice={notice} setNotice={setNotice} onNext={onNext} />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                className="pointer-events-none absolute bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-full border border-white/20 bg-black/70 px-4 py-2 text-[12px] text-white backdrop-blur-md"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
  )

  return (
    <div className="relative h-full w-full">
      <Aura tint={accent} on={ready} spread="-inset-x-44 -inset-y-32" />

      {pfs ? createPortal(frameEl, document.body) : frameEl}

      <AnimatePresence>{!showFrame && <Desktop key={win} mode={win} projects={projects} onRestore={() => setWin('open')} onOpen={(title) => { setWin('open'); openProject(title) }} />}</AnimatePresence>
    </div>
  )
}
