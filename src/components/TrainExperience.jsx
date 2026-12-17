import { useEffect, useRef, useState } from 'react'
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

// one short fact per cargo wagon — the train tells a little bit of the story as it circles by
const WAGON_FACTS = [
  { emoji: '🎓', label: 'B.Tech CSE, VIT' },
  { emoji: '💼', label: 'Associate PE @ Skyshine' },
  { emoji: '🛠️', label: 'Java · Node.js · React' },
  { emoji: '📉', label: '25% less code complexity' },
  { emoji: '✅', label: '40% higher test coverage' },
  { emoji: '🛍️', label: '200+ sellers onboarded' },
]

/**
 * A full 3D interlude, ported from the "Timberline Express" reference project: a toy train
 * circles into view in a diagonal 3/4 angle, sweeps into a vertical top-down view as you
 * scroll, then erupts into a cloud of chimney smoke that wipes the screen and reveals the
 * next section underneath — recolored to the portfolio's own bright accents and dark stage.
 */
export default function TrainExperience() {
  const wrapRef = useRef(null)
  const [scrollP, setScrollP] = useState(0)
  const [clearP, setClearP] = useState(0)
  const scrollPRef = useRef(0)
  const [chimneyOrigin, setChimneyOrigin] = useState({ x: 0.5, y: 0.72 })
  const wagonElRefs = useRef([])

  useEffect(() => {
    let rafId = 0
    const updateScroll = () => {
      rafId = 0
      const el = wrapRef.current
      if (!el) return
      const vh = window.innerHeight || 1
      const stickySpan = Math.max(1, el.offsetHeight - vh)
      const rect = el.getBoundingClientRect()
      const scrolledIntoEl = -rect.top
      // the pin phase: train swoops to top-down and smoke builds to full cover, ending right
      // at p=1 when the pin releases — smoke is already fully opaque by then, hiding the seam
      const p = clamp(scrolledIntoEl / stickySpan, 0, 1)
      scrollPRef.current = p
      setScrollP(p)

      // the reveal phase: a separate, fixed scroll span *after* the pin releases, during which
      // the (already fully opaque) smoke parts and clears away over the real Projects section,
      // which by now is genuinely scrolled into view underneath — "the smoke effect for a few
      // seconds of scroll" over Projects, not a blank placeholder
      const REVEAL_PX = vh * 0.9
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

  // labels fade in once she's settled into a readable 3/4 view, and fade back out as the smoke
  // starts building — driven off a ref (not state) so the 60fps projection never re-renders React
  const handleWagonsProject = (points) => {
    const sp = scrollPRef.current
    const windowFade = smoothstep(0.05, 0.14, sp) * (1 - smoothstep(0.46, 0.56, sp))
    for (let i = 0; i < points.length; i++) {
      const el = wagonElRefs.current[i]
      if (!el) continue
      const pt = points[i]
      const opacity = pt.behind ? 0 : windowFade
      el.style.opacity = opacity.toFixed(2)
      el.style.left = `${(pt.x * 100).toFixed(2)}%`
      el.style.top = `${(pt.y * 100).toFixed(2)}%`
    }
  }

  // 0 -> 0.16 diagonal circle view, 0.16 -> 0.48 swoop to top view, 0.5 -> 0.7 smoke billows and
  // fully covers the screen, staying fully opaque through the pin release — then clearProgress
  // (driven by clearP, scroll *past* the pin, over the real Projects section) parts it away.
  const trainCanvasProgress = clamp(scrollP / 0.76, 0, 1)
  const coverProgress = smoothstep(0.5, 0.7, scrollP)
  const clearProgress = smoothstep(0.0, 1.0, clearP)
  // the train itself blurs & fades away behind the peak smoke, same as the reference cut,
  // so it doesn't look like it's just awkwardly sitting there fully obscured
  const trainBlurPx = smoothstep(0.54, 0.76, scrollP) * 16
  const trainOpacity = 1 - smoothstep(0.72, 0.78, scrollP)

  return (
    <div ref={wrapRef} className="relative h-[190vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-ink">
        <div
          className="absolute inset-0 z-0"
          style={{
            opacity: trainOpacity,
            filter: trainBlurPx > 0.1 ? `blur(${trainBlurPx.toFixed(1)}px)` : 'none',
            pointerEvents: trainOpacity > 0.1 ? 'auto' : 'none',
          }}
        >
          <TrainCanvas
            scrollProgress={trainCanvasProgress}
            isPlaying
            onChimneyProject={(x, y) => setChimneyOrigin({ x: clamp(x, 0.05, 0.95), y: clamp(y, 0.05, 0.95) })}
            onWagonsProject={handleWagonsProject}
          />
        </div>

        <div className="pointer-events-none absolute inset-0 z-10">
          {WAGON_FACTS.map((fact, i) => (
            <div
              key={fact.label}
              ref={(node) => {
                wagonElRefs.current[i] = node
              }}
              className="absolute flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 text-center leading-tight"
              style={{ opacity: 0, left: '50%', top: '50%' }}
            >
              <span className="text-[13px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">{fact.emoji}</span>
              <span
                className="text-[9px] font-semibold text-white"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.5)' }}
              >
                {fact.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <SmokeVeil coverProgress={coverProgress} clearProgress={clearProgress} chimneyOrigin={chimneyOrigin} />
    </div>
  )
}
