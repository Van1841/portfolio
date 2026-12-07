import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import AppIcon, { glyphOf } from './AppIcon'
import { lockScroll } from '../../lib/scrollLock'

const SPRING = { type: 'spring', stiffness: 190, damping: 25, mass: 0.9 }

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } },
}
const rise = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 220, damping: 22 } },
}

function Shot({ src, project, className = '' }) {
  const [ok, setOk] = useState(true)
  if (ok && src)
    return <img src={src} alt="" loading="lazy" draggable={false} onError={() => setOk(false)} className={`h-full w-full object-cover ${className}`} />
  return (
    <div
      className="flex h-full w-full items-center justify-center p-3 text-center font-display text-xl font-semibold text-white/80"
      style={{ background: `radial-gradient(circle at 30% 20%, ${project.accent}88, transparent 65%), #0b0b14` }}
    >
      {project.title}
    </div>
  )
}

/**
 * An app opened on the phone. It grows out of the icon it was tapped from (origin = the icon's box in
 * screen coordinates) and shrinks back into it on close. Laid out like an App Store page.
 */
export default function AppScreen({ project, origin, size, onClose, onFull }) {
  const a = project.accent
  const links = project.links || (project.link ? [project.link] : [])
  const primary = links[0]

  useEffect(() => {
    const unlock = lockScroll()
    const onKey = (e) => {
      if (e.key === 'Escape' && !document.querySelector('[data-project-modal]')) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const hero = project.image || project.media?.find((m) => m.type === 'image')?.src
  const shots = (project.media || []).filter((m) => (m.type === 'youtube' ? true : m.src && m.src !== hero))
  const built = project.language || project.tags?.[0]
  const [month, year] = (project.date || '').split(' ')
  const stats = [
    project.day != null && { k: 'Day', v: String(project.day).padStart(2, '0'), s: 'of the challenge' },
    project.stars > 0 && { k: 'Stars', v: `★ ${project.stars}`, s: 'on GitHub' },
    built && { k: 'Built with', v: built.length > 10 ? built.slice(0, 9) + '…' : built, s: 'main stack' },
    month && { k: 'Released', v: year ? month : project.date, s: year || '' },
  ]
    .filter(Boolean)
    .slice(0, 4)

  const from = { x: origin.x, y: origin.y, width: origin.w, height: origin.h, borderRadius: origin.w * 0.23, backgroundColor: a }

  return (
    <motion.div
      className="absolute left-0 top-0 z-30 overflow-hidden"
      initial={from}
      animate={{ x: 0, y: 0, width: size.w, height: size.h, borderRadius: 0, backgroundColor: '#0b0716', transition: SPRING }}
      exit={{ ...from, transition: { duration: 0.42, ease: [0.32, 0.72, 0, 1] } }}
    >
      {/* the icon's letters, fading out as the app opens */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center font-display font-bold text-ink"
        style={{ fontSize: origin.w * 0.46 }}
        initial={{ opacity: 1, scale: 1 }}
        animate={{ opacity: 0, scale: 1.8, transition: { duration: 0.28 } }}
        exit={{ opacity: 1, scale: 1, transition: { duration: 0.2, delay: 0.16 } }}
      >
        {glyphOf(project)}
      </motion.div>

      <motion.div
        className="absolute left-0 top-0"
        style={{ width: size.w, height: size.h }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.16, duration: 0.3 } }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
      >
        {/* content fades out under the status bar and above the home indicator instead of colliding with them */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[84px] bg-gradient-to-b from-[#0b0716] from-55% to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-[#0b0716] from-30% to-transparent" />

        <button
          onClick={onClose}
          data-cursor="Home"
          className="absolute left-3 top-[46px] z-20 flex items-center gap-1 rounded-full border border-white/15 bg-black/45 py-1 pl-2 pr-3 text-[11px] font-medium text-white/90 backdrop-blur-md transition hover:bg-white/15"
        >
          <span className="text-sm leading-none">‹</span> Apps
        </button>

        <div data-lenis-prevent className="h-full overflow-y-auto overscroll-contain pb-24 pt-[84px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <motion.div variants={stagger} initial="hidden" animate="show" className="px-3.5">
            <motion.div variants={rise} className="aspect-[16/10] overflow-hidden rounded-2xl border border-white/10" style={{ boxShadow: `0 20px 50px -20px ${a}88` }}>
              <Shot src={hero} project={project} />
            </motion.div>

            <motion.div variants={rise} className="mt-4 flex items-center gap-3">
              <div className="w-14 shrink-0">
                <AppIcon project={project} />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="truncate font-display text-[17px] font-semibold leading-tight">{project.title}</h4>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/55">{project.kicker}</p>
              </div>
              {primary && (
                <a
                  href={primary.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Open"
                  className="shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink"
                  style={{ background: a }}
                >
                  {primary.label === 'Live' ? 'Open' : 'View'}
                </a>
              )}
            </motion.div>

            {stats.length > 1 && (
              <motion.div variants={rise} className="mt-4 flex border-y border-white/10 py-2.5">
                {stats.map((s, i) => (
                  <div key={s.k} className={`flex-1 px-1 text-center ${i ? 'border-l border-white/10' : ''}`}>
                    <div className="text-[8px] font-semibold uppercase tracking-wider text-white/45">{s.k}</div>
                    <div className="mt-1 truncate text-[13px] font-bold">{s.v}</div>
                    <div className="truncate text-[9px] text-white/45">{s.s}</div>
                  </div>
                ))}
              </motion.div>
            )}

            <motion.div variants={rise} className="mt-5">
              <h5 className="font-display text-[13px] font-semibold">About this app</h5>
              <ul className="mt-2 space-y-2 text-[12px] leading-relaxed text-white/75">
                {project.points.map((p, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-[7px] h-1 w-2.5 shrink-0 rounded-full" style={{ background: a }} />
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div variants={rise} className="mt-4 flex flex-wrap gap-1.5">
              {project.tags.map((t) => (
                <span key={t} className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] text-white/70">
                  {t}
                </span>
              ))}
            </motion.div>

            {shots.length > 0 && (
              <motion.div variants={rise} className="mt-5">
                <h5 className="font-display text-[13px] font-semibold">Preview</h5>
                <div data-lenis-prevent className="-mx-3.5 mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-3.5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {shots.map((m, i) => (
                    <button
                      key={i}
                      onClick={onFull}
                      data-cursor="Expand"
                      className="relative aspect-[4/3] w-[76%] shrink-0 snap-start overflow-hidden rounded-xl border border-white/10"
                    >
                      <Shot src={m.type === 'youtube' ? `https://i.ytimg.com/vi/${m.id}/hqdefault.jpg` : m.src} project={project} />
                      {m.type === 'youtube' && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-sm text-ink">▶</span>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.div variants={rise} className="mt-5 flex flex-wrap gap-2">
              {links.map((l, k) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Open"
                  className={`rounded-full px-4 py-2 text-[12px] font-medium ${k === 0 ? 'text-ink' : 'border border-white/25 text-white/85'}`}
                  style={k === 0 ? { background: a } : undefined}
                >
                  {l.label} ↗
                </a>
              ))}
              <button onClick={onFull} data-cursor="Expand" className="rounded-full border border-white/25 px-4 py-2 text-[12px] font-medium text-white/85 transition hover:border-white">
                Full view ⤢
              </button>
            </motion.div>
          </motion.div>
        </div>

        {/* home indicator: tap it or swipe it up to go home */}
        <motion.button
          aria-label="Back to home screen"
          data-cursor="Home"
          onClick={onClose}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.6, bottom: 0 }}
          onDragEnd={(_, i) => i.offset.y < -50 && onClose()}
          className="absolute inset-x-0 bottom-0 z-20 flex h-8 items-end justify-center pb-2"
        >
          <span className="h-1 w-28 rounded-full bg-white/70" />
        </motion.button>
      </motion.div>
    </motion.div>
  )
}
