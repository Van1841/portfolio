import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { experience } from '../data'
import { useTheme } from '../lib/ThemeContext'
import { useVoiceSection } from '../lib/VoiceContext'
import Chapter from './Chapter'
import HoverText from './HoverText'
import { SmokeVeil } from './SmokeVeil'
import { TrainCanvas } from './TrainCanvas'

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}
function smoothstep(edge0, edge1, x) {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

// Target scroll progress where each compartment sits cleanly centered in the camera view
const STOP_P = [0.27, 0.43, 0.59]

export default function TrainExperience() {
  const sectionRef = useVoiceSection('experience')
  const wrapRef = useRef(null)
  const stickyRef = useRef(null)
  const { isDark } = useTheme()

  const [scrollP, setScrollP] = useState(0)
  const [clearP, setClearP] = useState(0)
  const [activeStop, setActiveStop] = useState(-1)
  const [chimneyOrigin, setChimneyOrigin] = useState({ x: 0.52, y: 0.44 })
  const tagRefs = useRef([])
  const scrollPRef = useRef(0)

  useEffect(() => {
    let rafId = 0
    const updateScroll = () => {
      rafId = 0
      const el = wrapRef.current
      if (!el) return
      // measure the pinned box itself (not window.innerHeight): on phones the two differ while the URL bar moves
      const vh = stickyRef.current?.offsetHeight || window.innerHeight || 1
      const stickySpan = Math.max(1, el.offsetHeight - vh)
      const rect = el.getBoundingClientRect()
      const scrolledIntoEl = -rect.top
      const p = clamp(scrolledIntoEl / stickySpan, 0, 1)
      scrollPRef.current = p
      setScrollP(p)

      if (p < 0.14) setActiveStop(-1)
      else if (p < 0.35) setActiveStop(0)
      else if (p < 0.51) setActiveStop(1)
      else if (p < 0.69) setActiveStop(2)
      else setActiveStop(3)

      const REVEAL_PX = vh * 0.92
      const pastPin = Math.max(0, scrolledIntoEl - stickySpan)
      setClearP(clamp(pastPin / REVEAL_PX, 0, 1))
    }
    const onScrollOrResize = () => {
      if (!rafId) rafId = requestAnimationFrame(updateScroll)
    }
    updateScroll()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
    }
  }, [])

  // Small, sleek brass carriage index pill riding right on the side hull (NEVER touches header/navbar)
  const handleCarriagesProject = (points) => {
    const sp = scrollPRef.current
    const globalFade = smoothstep(0.11, 0.18, sp) * (1 - smoothstep(0.68, 0.76, sp))
    for (let i = 0; i < points.length; i++) {
      const el = tagRefs.current[i]
      if (!el) continue
      const pt = points[i]
      const onScreen = pt.visible && pt.x > 0.08 && pt.x < 0.92
      const distFromCenter = Math.abs(pt.x - 0.5)
      const focus = clamp(1 - (distFromCenter - 0.05) / 0.38, 0.25, 1)
      const op = onScreen ? globalFade * focus : 0
      const clampedY = clamp(pt.y * window.innerHeight, 220, window.innerHeight - 230)
      el.style.opacity = op.toFixed(3)
      el.style.transform = `translate(-50%, -50%) translate3d(${(pt.x * window.innerWidth).toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) scale(${(0.92 + focus * 0.08).toFixed(3)})`
    }
  }

  const jumpToStop = (stopProgress) => {
    const el = wrapRef.current
    if (!el) return
    const vh = stickyRef.current?.offsetHeight || window.innerHeight || 1
    const stickySpan = Math.max(1, el.offsetHeight - vh)
    const top = el.getBoundingClientRect().top + window.scrollY + stickySpan * stopProgress
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.25 })
    else window.scrollTo({ top, behavior: 'smooth' })
  }

  const trainCanvasProgress = clamp(scrollP / 0.92, 0, 1)
  const coverProgress = smoothstep(0.68, 0.93, scrollP)
  const clearProgress = smoothstep(0.0, 1.0, clearP)
  const trainBlurPx = smoothstep(0.72, 0.94, scrollP) * 14
  const trainOpacity = 1 - smoothstep(0.88, 0.98, scrollP)
  const chromeFade = 1 - smoothstep(0.7, 0.84, scrollP)

  const currentRole = activeStop >= 0 && activeStop < experience.length ? experience[activeStop] : null
  const displayIdx = currentRole ? activeStop : 0

  return (
    <section
      id="experience"
      ref={(node) => {
        wrapRef.current = node
        if (sectionRef) sectionRef.current = node
      }}
      className="relative h-[340vh]"
    >
      <div ref={stickyRef} className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Full-bleed 3D realistic express locomotive & carriages */}
        <div
          className="absolute inset-0 z-0"
          style={{
            opacity: trainOpacity,
            filter: trainBlurPx > 0.2 ? `blur(${trainBlurPx.toFixed(1)}px)` : 'none',
            pointerEvents: trainOpacity > 0.15 ? 'auto' : 'none',
          }}
        >
          <TrainCanvas
            scrollProgress={trainCanvasProgress}
            carriageCount={experience.length}
            isDark={isDark}
            onChimneyProject={(x, y) => setChimneyOrigin({ x: clamp(x, 0.1, 0.9), y: clamp(y, 0.12, 0.85) })}
            onCarriagesProject={handleCarriagesProject}
          />
        </div>

        {/* Subtle vertical gradient framing for crisp legibility above/below the rails */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-48"
          style={{
            background: isDark
              ? 'linear-gradient(to bottom, rgba(14,10,26,0.78) 0%, rgba(14,10,26,0.28) 58%, transparent 100%)'
              : 'linear-gradient(to bottom, rgba(252,244,238,0.82) 0%, rgba(252,244,238,0.3) 58%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-56"
          style={{
            background: isDark
              ? 'linear-gradient(to top, rgba(14,10,26,0.88) 0%, rgba(14,10,26,0.42) 55%, transparent 100%)'
              : 'linear-gradient(to top, rgba(252,244,238,0.92) 0%, rgba(252,244,238,0.42) 55%, transparent 100%)',
          }}
        />

        {/* BAND 1 — Clean editorial header tucked neatly BELOW the navbar */}
        <div
          style={{ opacity: chromeFade }}
          className="pointer-events-none absolute inset-x-0 top-20 z-10 mx-auto max-w-[1440px] px-5 md:top-[84px] md:px-10"
        >
          <Chapter id="experience" num="02" title="Experience" />
          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-medium leading-[1.06] tracking-tight text-[var(--fg)]">
              <HoverText>Where I've </HoverText>
              <HoverText gradient>shipped</HoverText>
            </h2>
            <p className="hidden font-mono text-[11px] tracking-wide text-[var(--fg-muted)] md:block">
              {activeStop === -1
                ? 'Scroll right → express departing'
                : activeStop >= experience.length
                  ? 'Next station · Projects ↓'
                  : `Compartment ${String(activeStop + 1).padStart(2, '0')} / ${String(experience.length).padStart(2, '0')}`}
            </p>
          </div>
        </div>

        {/* Tiny compact brass carriage tags gliding right on the train side hull (zero header overlap) */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {experience.map((e, i) => (
            <button
              key={e.role + e.date}
              type="button"
              ref={(node) => {
                tagRefs.current[i] = node
              }}
              onClick={() => jumpToStop(STOP_P[i] ?? 0.4)}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
                willChange: 'transform, opacity',
                background: isDark ? 'rgba(20, 14, 34, 0.88)' : 'rgba(255, 250, 245, 0.92)',
                borderColor: activeStop === i ? 'var(--accent-warm)' : isDark ? 'rgba(255,204,158,0.34)' : 'rgba(130,68,90,0.28)',
              }}
              className="pointer-events-auto absolute whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-[var(--fg)] shadow-sm transition-colors"
            >
              <span className="text-[var(--accent-warm)]">{String(i + 1).padStart(2, '0')}</span>
              <span className="mx-1.5 opacity-35">·</span>
              <span>{e.company.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* BAND 3 — Sleek horizontal Compartment Boarding Pass anchored cleanly BELOW the rails */}
        <div
          style={{ opacity: chromeFade }}
          className="absolute inset-x-0 bottom-4 z-20 mx-auto max-w-[1440px] px-5 md:bottom-5 md:px-10"
        >
          <div className="mx-auto max-w-5xl">
            <AnimatePresence mode="wait">
              <motion.article
                key={activeStop === -1 ? 'depart' : activeStop >= experience.length ? 'arrive' : `car-${displayIdx}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  background: isDark ? 'rgba(22, 16, 38, 0.92)' : 'rgba(255, 251, 248, 0.95)',
                  borderColor: isDark ? 'rgba(246, 232, 255, 0.14)' : 'rgba(68, 34, 58, 0.12)',
                }}
                className="relative overflow-hidden rounded-2xl border shadow-[0_18px_50px_-24px_rgba(24,10,36,0.45)]"
              >
                {activeStop === -1 ? (
                  <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-6">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent-warm)]">
                        Platform 02 · Express Route
                      </div>
                      <p className="mt-1 font-display text-lg font-medium text-[var(--fg)]">
                        Keep scrolling to step inside each compartment.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToStop(STOP_P[0])}
                      className="whitespace-nowrap shrink-0 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2 font-mono text-[11px] font-medium text-[var(--fg)] transition hover:border-[var(--accent-warm)] hover:text-[var(--accent-warm)]"
                    >
                      Board car 01 →
                    </button>
                  </div>
                ) : activeStop >= experience.length ? (
                  <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-6">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                        Final Stop · Arriving
                      </div>
                      <p className="mt-1 font-display text-lg font-medium text-[var(--fg)]">
                        Clearing the smoke into Selected Work…
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToStop(0.98)}
                      className="whitespace-nowrap shrink-0 rounded-full bg-[var(--fg)] px-4 py-2 font-mono text-[11px] font-medium text-[var(--bg)] transition hover:opacity-90"
                    >
                      Projects ↓
                    </button>
                  </div>
                ) : (
                  <div className="grid items-center gap-3 px-5 py-4 md:grid-cols-[auto_1fr_auto] md:gap-6 md:px-6">
                    {/* Ticket stub left */}
                    <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-0.5 md:border-r md:border-dashed md:border-[var(--line-strong)] md:pr-6">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent-warm)]">
                        Car {String(displayIdx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[var(--fg-subtle)]">
                        {experience[displayIdx].date}
                      </span>
                    </div>

                    {/* Main role info — full untruncated description */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <h3 className="font-display text-lg font-medium leading-tight text-[var(--fg)] md:text-xl">
                          {experience[displayIdx].role}
                        </h3>
                        {experience[displayIdx].current && (
                          <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent-sage)]">
                            · Current
                          </span>
                        )}
                      </div>
                      <ul className="mt-1.5 space-y-1 text-[12px] leading-[1.45] text-[var(--fg-muted)] md:text-[12.5px]">
                        {experience[displayIdx].points.map((pt, pi) => (
                          <li key={pi} className="flex gap-2">
                            <span aria-hidden="true" className="mt-[0.52em] h-1 w-1 shrink-0 rounded-full bg-[var(--accent-warm)]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Company link right */}
                    <div className="flex items-center gap-3 md:flex-col md:items-end md:gap-1 shrink-0">
                      {experience[displayIdx].url ? (
                        <a
                          href={experience[displayIdx].url}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="Visit"
                          className="whitespace-nowrap font-mono text-[11px] font-medium text-[var(--accent-warm)] underline-offset-4 hover:underline"
                        >
                          {experience[displayIdx].company} ↗
                        </a>
                      ) : (
                        <span className="whitespace-nowrap font-mono text-[11px] text-[var(--fg-muted)]">
                          {experience[displayIdx].company}
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-[var(--fg-subtle)]">
                        {experience[displayIdx].place}
                      </span>
                    </div>
                  </div>
                )}
              </motion.article>
            </AnimatePresence>

            {/* Minimal clickable railway timeline right beneath the boarding pass */}
            <div className="relative mt-3 flex items-center justify-between gap-2 pt-2.5">
              <div aria-hidden="true" className="absolute left-0 right-0 top-0 h-px bg-[var(--line)]" />
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 h-[2px] w-full origin-left bg-gradient-to-r from-[var(--color-peach)] via-[var(--color-rose)] to-[var(--color-lilac)]"
                style={{ transform: `scaleX(${clamp(scrollP / 0.88, 0, 1)})` }}
              />

              <button
                type="button"
                onClick={() => jumpToStop(0.04)}
                className={`whitespace-nowrap shrink-0 font-mono text-[10px] uppercase tracking-wider transition ${
                  activeStop === -1 ? 'font-medium text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg)]'
                }`}
              >
                Express
              </button>

              {experience.map((e, i) => (
                <button
                  key={e.role + e.date}
                  type="button"
                  onClick={() => jumpToStop(STOP_P[i] ?? 0.4)}
                  className={`hidden whitespace-nowrap shrink-0 font-mono text-[10px] tracking-wide transition sm:inline ${
                    activeStop === i ? 'font-medium text-[var(--accent-warm)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg)]'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')} {e.company.split(' ')[0]}
                </button>
              ))}

              <button
                type="button"
                onClick={() => jumpToStop(0.96)}
                className={`whitespace-nowrap shrink-0 font-mono text-[10px] uppercase tracking-wider transition ${
                  activeStop >= experience.length ? 'font-medium text-[var(--accent-primary)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg)]'
                }`}
              >
                Projects ↓
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Volumetric smoke cloud wipe bridging straight into Projects */}
      <SmokeVeil coverProgress={coverProgress} clearProgress={clearProgress} chimneyOrigin={chimneyOrigin} isDark={isDark} />
    </section>
  )
}
