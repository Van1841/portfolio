import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useInView, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { featuredCount, mobileApps, projects } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import Chapter from './Chapter'
import ProjectModal from './ProjectModal'
import PhoneShowcase from './phone/PhoneShowcase'
import BrowserShowcase from './browser/BrowserShowcase'

/** A row of film-reel sprocket holes along one edge of the filmstrip frame. */
function Sprockets({ side }) {
  const holes = Array.from({ length: 16 })
  return (
    <div className={`absolute inset-x-0 z-20 flex justify-between px-3 ${side === 'top' ? 'top-0 h-4 md:h-5' : 'bottom-0 h-4 md:h-5'}`}>
      {holes.map((_, i) => (
        <span key={i} className="my-auto h-[60%] w-[6px] rounded-[2px] bg-black/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] md:w-[8px]" />
      ))}
    </div>
  )
}

/** Browser-style frame, presented as a literal frame of film — sprocket holes, a leader-style
 * frame number, warm celluloid edge — since these featured projects are shown as a reel. */
function MockFrame({ project, index = 0 }) {
  const [ok, setOk] = useState(true)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 150, damping: 18 })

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
    <div style={{ perspective: 1200 }} onMouseMove={onMove} onMouseLeave={onLeave} className="w-full">
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d', boxShadow: `0 40px 120px -30px ${project.accent}66` }}
        className="relative overflow-hidden rounded-xl border border-black/60 bg-[#111] p-4 pt-5 md:p-5 md:pt-6"
      >
        {/* celluloid edge: sprocket holes + a hand-written frame number, like a strip of film */}
        <Sprockets side="top" />
        <Sprockets side="bottom" />
        <span className="pointer-events-none absolute left-3 top-1.5 z-20 font-mono text-[9px] tracking-widest text-white/30 md:left-4">
          FRAME {String(index + 1).padStart(3, '0')}
        </span>

        <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b14]">
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-4 flex-1 truncate rounded-md bg-black/40 px-3 py-1 font-mono text-[10px] text-white/40">
            {project.title.toLowerCase().replace(/\s+/g, '-')}.app
          </span>
        </div>

        <div className="relative aspect-[16/7] w-full md:aspect-[16/10]">
          {ok && (
            <img
              src={project.image}
              alt={`${project.title} screenshot`}
              referrerPolicy="no-referrer"
              onError={() => setOk(false)}
              className="absolute inset-0 z-10 h-full w-full object-cover"
            />
          )}

          {/* mock content (visible until a real screenshot loads) */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0 opacity-40"
              style={{ background: `radial-gradient(circle at 30% 20%, ${project.accent}, transparent 55%), radial-gradient(circle at 80% 80%, #2fe6b055, transparent 50%)` }}
            />
            <div className="absolute inset-0 grid-bg opacity-40" />
            <div className="absolute inset-0 flex flex-col justify-between p-6 md:p-8">
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/15" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-2.5 w-1/3 rounded bg-white/25" />
                  <div className="h-2 w-1/5 rounded bg-white/10" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((k) => (
                  <div key={k} className="rounded-xl bg-white/10 p-3">
                    <div className="h-2 w-1/2 rounded bg-white/25" />
                    <div className="mt-3 h-6 w-3/4 rounded bg-white/15" />
                  </div>
                ))}
              </div>
              <div className={`${import.meta.env.DEV ? 'hidden md:block' : 'hidden'} rounded-xl border border-dashed border-white/30 bg-black/30 px-4 py-3 text-center font-mono text-[10px] tracking-wide text-white/60`}>
                Drop screenshot → <span className="text-peach">public{project.image}</span>
              </div>
            </div>
            {!ok && <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/10 to-transparent" style={{ animation: 'scan 3.5s linear infinite' }} />}
          </div>
        </div>
        </div>
      </motion.div>
    </div>
  )
}

function Panel({ project, index, total, onOpen, stacked = false }) {
  return (
    <div className={stacked ? 'w-full px-5' : 'flex h-screen w-screen shrink-0 items-center px-5 md:px-10'}>
      <div className={`mx-auto grid w-full max-w-7xl items-center gap-5 md:grid-cols-[1.15fr_1fr] md:gap-14 ${stacked ? '' : 'pb-14 pt-32 md:pb-0 md:pt-16'}`}>
        <div onClick={(e) => onOpen(project, e.currentTarget.getBoundingClientRect())} data-cursor="Open" className="w-full">
          <MockFrame project={project} index={index} />
        </div>

        <div>
          <div className="font-mono text-[11px] tracking-wide text-[var(--fg-subtle)]">
            <span style={{ color: project.accent }}>
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>{' '}
            · {project.date}
          </div>
          <h3 className="mt-3 font-display text-[clamp(2.1rem,4.2vw,3.8rem)] font-medium leading-[1.05] tracking-tight text-[var(--fg)]">
            {project.title}
          </h3>
          <p className="mt-2 text-lg text-[var(--fg-muted)]">{project.kicker}</p>

          <ul className="mt-4 space-y-2 text-[13px] leading-relaxed text-[var(--fg-muted)] md:mt-6 md:space-y-3 md:text-[15px]">
            {project.points.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full" style={{ background: project.accent }} />
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] tracking-wide text-[var(--fg-subtle)] md:mt-6">
            {project.tags.map((t, ti) => (
              <span key={t} className="inline-flex items-center gap-2">
                {ti > 0 && <span aria-hidden>·</span>}
                <span>{t}</span>
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-8">
            <button
              onClick={(e) => onOpen(project, e.currentTarget.getBoundingClientRect())}
              data-cursor="Open"
              className="btn-sweep whitespace-nowrap shrink-0 rounded-full px-6 py-3 text-sm font-medium text-ink"
              style={{ background: project.accent, '--sweep': '#ffffff' }}
            >
              View project
            </button>
            {(project.links || (project.link ? [project.link] : [])).map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                data-cursor="Open"
                className="whitespace-nowrap shrink-0 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-6 py-3 text-sm text-[var(--fg)] transition hover:border-[var(--fg)]"
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** counts up when `go` turns true (and resets when it turns false, so it replays on the way back) */
function CountTo({ to, go }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!go) return setN(0)
    const c = animate(0, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [go, to])
  return n
}

const Eyebrow = ({ children }) => <div className="font-mono text-[11px] tracking-wide text-[var(--fg-subtle)]">{children}</div>
const H3 = ({ children }) => (
  <h3 className="mt-3 font-display text-[clamp(1.9rem,3.5vw,3.3rem)] font-medium leading-[1.06] tracking-tight text-[var(--fg)]">{children}</h3>
)
const Pill = ({ onClick, children }) => (
  <button
    onClick={onClick}
    data-cursor="Flip"
    className="btn-sweep mt-6 whitespace-nowrap shrink-0 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm text-[var(--fg)] transition hover:border-[var(--fg)]"
    style={{ '--sweep': 'var(--accent-warm)' }}
  >
    {children}
  </button>
)

/** words beside the browser */
function BrowserText({ onNext }) {
  return (
    <div className="max-w-md">
      <Eyebrow>
        <span style={{ color: 'var(--accent-warm)' }}>All projects</span> · {projects.length} open tabs
      </Eyebrow>
      <H3>
        Check out the <span className="grad-text">browser tabs</span> to view all my projects.
      </H3>
      <p className="mt-4 text-[15px] leading-relaxed text-[var(--fg-muted)]">Every tab is a project. Open one, close one, or grab a shortcut from the new-tab page.</p>
      {onNext && <Pill onClick={onNext}>See my mobile apps ↻</Pill>}
    </div>
  )
}

/** words beside the phone */
function PhoneText({ ready, onBack }) {
  const n = mobileApps.length
  const challenge = mobileApps.filter((p) => p.challenge).length
  return (
    <div className="max-w-md">
      <Eyebrow>
        <span style={{ color: 'var(--accent-warm)' }}>Mobile apps</span>
        {n > 0 && (
          <>
            {' '}
            · <CountTo to={n} go={ready} /> shipped
          </>
        )}
      </Eyebrow>
      <H3>
        …and these are my <span className="grad-text">mobile apps</span>.
      </H3>
      <p className="mt-4 text-[15px] leading-relaxed text-[var(--fg-muted)]">
        {n > 0 ? 'Tap an app and it opens up big. Swipe the home screen for more pages.' : 'The first ones are on the way. They will land right here, on this home screen.'}
      </p>
      {challenge > 0 && (
        <div className="mt-6">
          <div className="flex items-baseline justify-between font-mono text-[11px] tracking-wide text-[var(--fg-subtle)]">
            <span>30 days · 30 apps</span>
            <span style={{ color: 'var(--accent-sage)' }}>{challenge} / 30 shipped</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, var(--accent-warm), var(--accent-primary), var(--accent-sage))' }}
              initial={{ width: 0 }}
              animate={{ width: ready ? `${Math.min(100, (challenge / 30) * 100)}%` : 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
            />
          </div>
        </div>
      )}
      {onBack && <Pill onClick={onBack}>↺ Back to the browser</Pill>}
    </div>
  )
}

/** true on phones / small tablets: no pinned scroll, a plain stack */
function useIsMobile() {
  const q = '(max-width: 767px)'
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

// How the pinned scroll is spent (in screen heights):
const TRAVEL_PER_PANEL = 45 // sliding sideways through the featured projects
const SWAP = 70 //            reel blurs away while the browser rises and straightens
const HOLD1 = 35 //           browser stays put so its tabs can be played with
const FLIP = 70 //            browser revolves around and turns into the phone
const HOLD2 = 40 //           phone stays put

export default function Projects() {
  const mobile = useIsMobile()
  const section = useVoiceSection('projects')
  const [open, setOpen] = useState(null)
  const openProject = (project, rect) => setOpen({ project, origin: rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null })
  const featured = projects.slice(0, Math.min(featuredCount, projects.length))
  const F = featured.length

  const outer = useRef(null)
  const travel = Math.max((F - 1) * TRAVEL_PER_PANEL, 15)
  const span = travel + SWAP + HOLD1 + FLIP + HOLD2
  const a = travel / span
  const b = (travel + SWAP) / span
  const c = (travel + SWAP + HOLD1) / span
  const d = (travel + SWAP + HOLD1 + FLIP) / span
  const { scrollYProgress: p } = useScroll({ target: outer, offset: ['start start', 'end end'] })

  // 1) reel slides sideways
  const reelX = useSpring(useTransform(p, [0, a], [0, -(F - 1) * 100]), { stiffness: 120, damping: 28, mass: 0.4 })
  const reelXvw = useTransform(reelX, (v) => `${v}vw`)
  // 2) reel leaves, browser arrives
  const q = useSpring(useTransform(p, [a, b], [0, 1]), { stiffness: 110, damping: 26, mass: 0.5 })
  const reelOpacity = useTransform(q, [0, 0.6], [1, 0])
  const reelScale = useTransform(q, [0, 1], [1, 0.86])
  const reelBlur = useTransform(q, [0, 1], ['blur(0px)', 'blur(14px)'])
  const reelVis = useTransform(q, (v) => (v > 0.98 ? 'hidden' : 'visible'))
  const reelPE = useTransform(q, (v) => (v > 0.25 ? 'none' : 'auto'))
  const stageY = useTransform(q, [0, 1], ['110vh', '0vh'])
  const stageRX = useTransform(q, [0, 1], [52, 0])
  const stageRZ = useTransform(q, [0, 1], [-12, 0])
  const stageScale = useTransform(q, [0, 1], [0.7, 1])
  const stageOpacity = useTransform(q, [0, 0.3], [0, 1])
  const stagePE = useTransform(q, (v) => (v > 0.6 ? 'auto' : 'none'))
  const textIn = useTransform(q, [0.55, 1], [0, 1])
  const textX = useTransform(q, [0.4, 1], [-70, 0])
  // 3) browser revolves into the phone
  const f = useSpring(useTransform(p, [c, d], [0, 1]), { stiffness: 110, damping: 26, mass: 0.5 })
  const flipDeg = useTransform(f, [0, 1], [0, 180])
  const flipScale = useTransform(f, [0, 0.5, 1], [1, 0.8, 1])
  const browserPE = useTransform(f, (v) => (v < 0.5 ? 'auto' : 'none'))
  const phonePE = useTransform(f, (v) => (v > 0.5 ? 'auto' : 'none'))
  const text1 = useTransform(f, [0, 0.35], [1, 0])
  const text2 = useTransform(f, [0.6, 1], [0, 1])
  const text1PE = useTransform(f, (v) => (v < 0.5 ? 'auto' : 'none'))
  const text2PE = useTransform(f, (v) => (v > 0.5 ? 'auto' : 'none'))
  const barW = useTransform(p, [0, 1], ['0%', '100%'])

  // tabs / icons pop once their side has landed; they pop again if you scroll back and return
  const [browserReady, setBrowserReady] = useState(false)
  const [phoneReady, setPhoneReady] = useState(false)
  useMotionValueEvent(q, 'change', (v) => {
    if (v > 0.82) setBrowserReady(true)
    else if (v < 0.25) setBrowserReady(false)
  })
  useMotionValueEvent(f, 'change', (v) => {
    if (v > 0.8) setPhoneReady(true)
    else if (v < 0.2) setPhoneReady(false)
  })

  // buttons that scroll to the browser / phone stage
  const scrollToStage = (offsetVh) => {
    const top = outer.current.getBoundingClientRect().top + window.scrollY
    const y = top + (offsetVh / 100) * window.innerHeight
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.6 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }
  const toPhone = () => scrollToStage(travel + SWAP + HOLD1 + FLIP)
  const toBrowser = () => scrollToStage(travel + SWAP + 5)

  const browserRef = useRef(null)
  const phoneRef = useRef(null)
  const scrollToEl = (el, offset = -70) => {
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { offset, duration: 1.4 })
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const browserSeen = useInView(browserRef, { once: true, amount: 0.3 })
  const phoneSeen = useInView(phoneRef, { once: true, amount: 0.35 })

  const modal = <AnimatePresence>{open && <ProjectModal project={open.project} origin={open.origin} onClose={() => setOpen(null)} />}</AnimatePresence>

  if (mobile) {
    return (
      <section id="work" ref={section} className="relative overflow-x-clip py-12">
        <div className="px-5">
          <Chapter id="projects" num="03" title="Selected work" />
        </div>
        <div className="mt-8 flex flex-col gap-14">
          {featured.map((pr, i) => (
            <Panel key={pr.title} project={pr} index={i} total={F} onOpen={openProject} stacked />
          ))}
        </div>

        <div ref={browserRef} className="mt-20 px-4">
          <BrowserText onNext={() => scrollToEl(phoneRef.current)} />
          <div className="mt-6 h-[560px]">
            <BrowserShowcase projects={projects} ready={browserSeen} onFull={openProject} onNext={() => scrollToEl(phoneRef.current)} />
          </div>
        </div>

        <div ref={phoneRef} className="mt-24 flex flex-col items-center gap-10 px-5">
          <PhoneText ready={phoneSeen} onBack={() => scrollToEl(browserRef.current)} />
          <PhoneShowcase apps={mobileApps} ready={phoneSeen} onOpenApp={openProject} onBack={() => scrollToEl(browserRef.current)} />
        </div>
        {modal}
      </section>
    )
  }

  return (
    <section id="work" ref={section}>
      <div ref={outer} style={{ height: `${100 + span}vh` }} className="relative">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="absolute left-5 top-24 z-30 md:left-10">
            <Chapter id="projects" num="03" title="Selected work" />
          </div>
          <div className="absolute bottom-8 left-5 right-5 z-30 flex items-center gap-4 md:left-10 md:right-10">
            <span className="w-24 whitespace-nowrap font-mono text-[10px] tracking-wide text-[var(--fg-subtle)]">{phoneReady ? 'Tap an app' : browserReady ? 'Tap a tab' : 'Scroll →'}</span>
            <div className="h-px flex-1 bg-[var(--line)]">
              <motion.div
                style={{ width: barW, background: 'linear-gradient(90deg, var(--accent-warm), var(--accent-sage), var(--accent-primary))' }}
                className="h-full"
              />
            </div>
          </div>

          {/* featured reel */}
          <motion.div
            style={{ opacity: reelOpacity, scale: reelScale, filter: reelBlur, visibility: reelVis, pointerEvents: reelPE }}
            className="absolute inset-0 z-10 origin-center"
          >
            <motion.div style={{ x: reelXvw }} className="flex h-full w-max">
              {featured.map((pr, i) => (
                <Panel key={pr.title} project={pr} index={i} total={F} onOpen={openProject} />
              ))}
            </motion.div>
          </motion.div>

          {/* browser → phone */}
          <motion.div style={{ pointerEvents: stagePE }} className="absolute inset-0 z-20 flex items-center">
            <div className="mx-auto grid w-full max-w-[1480px] items-center justify-items-center gap-6 px-5 lg:grid-cols-[340px_auto] lg:justify-items-start lg:gap-14 lg:px-10">
              {/* words (two blocks stacked in one cell, swapped by the flip) */}
              <motion.div style={{ opacity: textIn, x: textX }} className="hidden w-[340px] lg:grid">
                <motion.div style={{ opacity: text1, pointerEvents: text1PE }} className="[grid-area:1/1]">
                  <BrowserText onNext={toPhone} />
                </motion.div>
                <motion.div style={{ opacity: text2, pointerEvents: text2PE }} className="[grid-area:1/1]">
                  <PhoneText ready={phoneReady} onBack={toBrowser} />
                </motion.div>
              </motion.div>

              {/* the revolving stage */}
              <motion.div
                style={{ y: stageY, rotateX: stageRX, rotateZ: stageRZ, scale: stageScale, opacity: stageOpacity, perspective: 1800, transformOrigin: '50% 100%' }}
                className="justify-self-center"
              >
                <motion.div
                  style={{ rotateY: flipDeg, scale: flipScale, transformStyle: 'preserve-3d' }}
                  className="relative h-[min(600px,64vh)] w-[min(92vw,760px)] lg:h-[min(640px,72vh)] lg:w-[clamp(560px,calc(100vw-600px),940px)]"
                >
                  <motion.div style={{ backfaceVisibility: 'hidden', pointerEvents: browserPE }} className="absolute inset-0">
                    <BrowserShowcase projects={projects} ready={browserReady} onFull={openProject} onNext={toPhone} />
                  </motion.div>
                  <motion.div
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', pointerEvents: phonePE }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <PhoneShowcase apps={mobileApps} ready={phoneReady} onOpenApp={openProject} onBack={toBrowser} />
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
      {modal}
    </section>
  )
}
