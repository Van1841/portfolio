import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import MediaCarousel from './MediaCarousel'
import { lockScroll } from '../lib/scrollLock'

/**
 * Popup with the project's photos/videos, full details and links. Esc or click outside to close.
 * `origin` ({x, y}: where it was tapped, in screen pixels) makes it grow out of that spot and shrink back into it.
 */
export default function ProjectModal({ project, origin, onClose }) {
  useEffect(() => {
    const unlock = lockScroll()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const from = origin
    ? { opacity: 0, x: origin.x - window.innerWidth / 2, y: origin.y - window.innerHeight / 2, scale: 0.1 }
    : { opacity: 0, x: 0, y: 36, scale: 0.96 }

  const items = project.media?.length ? project.media : [{ type: 'image', src: project.image }]
  const links = project.links || (project.link ? [project.link] : [])

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
      data-project-modal
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 p-4"
    >
      <motion.div
        initial={from}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1, transition: origin ? { type: 'spring', stiffness: 170, damping: 23, mass: 0.9 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
        exit={{ ...from, transition: origin ? { duration: 0.35, ease: [0.32, 0.72, 0, 1] } : { duration: 0.3 } }}
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-white/15 p-5 md:p-9"
        style={{ background: 'rgba(12,6,28,0.94)', boxShadow: `0 40px 140px -30px ${project.accent}55` }}
      >
        <button
          onClick={onClose}
          data-cursor="Close"
          aria-label="Close"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 hover:border-peach hover:text-peach"
        >
          ✕
        </button>

        <div className="pr-10">
          <div className="text-xs text-white/50">{project.date}</div>
          <h3 className="mt-1 font-display text-3xl font-medium tracking-tight md:text-4xl">{project.title}</h3>
          <p className="mt-1 text-white/60">{project.kicker}</p>
        </div>

        <MediaCarousel
          items={items}
          autoplay={false}
          wide
          className="mt-4"
          fallback={
            <div
              className="mt-4 flex aspect-video max-h-[320px] w-full items-center justify-center rounded-3xl border border-white/10"
              style={{ background: `radial-gradient(circle at 30% 20%, ${project.accent}55, transparent 60%), #0b0b14` }}
            >
              <span className="stroke-text font-display text-5xl md:text-7xl">{project.title}</span>
            </div>
          }
        />

        <div className="mt-6 grid gap-6 md:grid-cols-[1.3fr_1fr] md:gap-10">
          <ul className="space-y-3 text-[15px] leading-relaxed text-white/80">
            {project.points.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full" style={{ background: project.accent }} />
                {p}
              </li>
            ))}
          </ul>

          <div>
            <div className="flex flex-wrap gap-2">
              {project.tags.map((t) => (
                <span key={t} className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {links.map((l, k) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Open"
                  className={`btn-sweep inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-sm ${
                    k === 0 ? 'text-ink' : 'border border-white/25 text-white/85'
                  }`}
                  style={k === 0 ? { background: project.accent, '--sweep': '#fff' } : { '--sweep': '#fff' }}
                >
                  {l.label} ↗
                </a>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
