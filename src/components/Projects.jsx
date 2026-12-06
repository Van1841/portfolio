import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { projects } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import Chapter from './Chapter'
import ProjectModal from './ProjectModal'
import { AnimatePresence } from 'motion/react'

/** Browser-style frame. Shows the screenshot if it exists, otherwise an animated mock. */
function MockFrame({ project }) {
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
        className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b14]"
      >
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
              onError={() => setOk(false)}
              className="absolute inset-0 z-10 h-full w-full object-cover"
            />
          )}

          {/* mock content (visible until a real screenshot loads) */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0 opacity-40"
              style={{ background: `radial-gradient(circle at 30% 20%, ${project.accent}, transparent 55%), radial-gradient(circle at 80% 80%, #8ef0d055, transparent 50%)` }}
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
      </motion.div>
    </div>
  )
}

function Panel({ project, index, total, onOpen, stacked = false }) {
  return (
    <div className={stacked ? 'w-full px-5' : 'flex h-screen w-screen shrink-0 items-center px-5 md:px-10'}>
      <div className={`mx-auto grid w-full max-w-7xl items-center gap-5 md:grid-cols-[1.15fr_1fr] md:gap-14 ${stacked ? '' : 'pb-14 pt-32 md:pb-0 md:pt-16'}`}>
        <div onClick={() => onOpen(project)} data-cursor="Open" className="w-full">
          <MockFrame project={project} />
        </div>

        <div>
          <div className="font-mono text-[11px] tracking-wide text-white/50">
            <span style={{ color: project.accent }}>
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>{' '}
            · {project.date}
          </div>
          <h3 className="mt-3 font-display text-[clamp(2.1rem,4.2vw,3.8rem)] font-medium leading-[1.05] tracking-tight">
            {project.title}
          </h3>
          <p className="mt-2 text-lg text-white/60">{project.kicker}</p>

          <ul className="mt-4 space-y-2 text-[13px] leading-relaxed text-white/75 md:mt-6 md:space-y-3 md:text-[15px]">
            {project.points.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full" style={{ background: project.accent }} />
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2 md:mt-6">
            {project.tags.map((t) => (
              <span key={t} className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] tracking-widest text-white/70">
                {t}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-8">
            <button
              onClick={() => onOpen(project)}
              data-cursor="Open"
              className="btn-sweep rounded-full px-6 py-3 text-sm text-ink"
              style={{ background: project.accent, '--sweep': '#fff' }}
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
                className="rounded-full border border-white/25 px-6 py-3 text-sm text-white/85 transition hover:border-white hover:text-white"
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

/** true on phones / small tablets: projects become a plain vertical list */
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

export default function Projects() {
  const mobile = useIsMobile()
  const section = useVoiceSection('projects')
  const [open, setOpen] = useState(null)
  const outer = useRef(null)
  const n = projects.length
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] })
  const xNum = useTransform(scrollYProgress, [0, 1], [0, -(n - 1) * 100])
  const springX = useSpring(xNum, { stiffness: 120, damping: 28, mass: 0.4 })
  const smoothX = useTransform(springX, (v) => `${v}vw`)
  const barW = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  if (mobile) {
    return (
      <section id="work" ref={section} className="relative py-12">
        <div className="px-5">
          <Chapter id="projects" num="03" title="Selected work" />
        </div>
        <div className="mt-8 flex flex-col gap-14">
          {projects.map((p, i) => (
            <Panel key={p.title} project={p} index={i} total={n} onOpen={setOpen} stacked />
          ))}
        </div>
        <AnimatePresence>{open && <ProjectModal project={open} onClose={() => setOpen(null)} />}</AnimatePresence>
      </section>
    )
  }

  return (
    <section id="work" ref={section}>
      <div ref={outer} style={{ height: `${(n - 1) * 70 + 100}vh` }} className="relative">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="absolute left-5 top-24 z-20 md:left-10">
            <Chapter id="projects" num="03" title="Selected work" />
          </div>
          <div className="absolute bottom-8 left-5 right-5 z-20 flex items-center gap-4 md:left-10 md:right-10">
            <span className="font-mono text-[10px] tracking-wide text-white/50">Scroll →</span>
            <div className="h-px flex-1 bg-white/10">
              <motion.div style={{ width: barW }} className="h-full bg-gradient-to-r from-peach via-mint to-rose" />
            </div>
          </div>

          <motion.div style={{ x: smoothX }} className="flex h-full w-max">
            {projects.map((p, i) => (
              <Panel key={p.title} project={p} index={i} total={n} onOpen={setOpen} />
            ))}
          </motion.div>
        </div>
      </div>
      <AnimatePresence>{open && <ProjectModal project={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}
