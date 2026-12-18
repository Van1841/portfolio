import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { aboutText, education, stats } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import BlinkingAvatar from './BlinkingAvatar'
import Chapter from './Chapter'
import Counter from './Counter'

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.12, 1])
  const y = useTransform(progress, range, [8, 0])
  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity, y }} className="inline-block">
        {children}
      </motion.span>
    </span>
  )
}

/** A static portrait parked in the About section's free space — a slow full coin-flip spin
 * whenever it's clicked. */
function AboutAvatar() {
  const [spins, setSpins] = useState(0)

  return (
    <div className="absolute right-[6%] top-28 hidden xl:block" style={{ perspective: 700 }}>
      <motion.button
        type="button"
        onClick={() => setSpins((s) => s + 1)}
        data-cursor="Spin"
        aria-label="Vanshika"
        animate={{ rotateY: spins * 360 }}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className="portrait-orbit relative block h-44 w-44 cursor-pointer overflow-hidden rounded-full shadow-xl"
      >
        <BlinkingAvatar />
        <span className="portrait-orbit__ring" aria-hidden="true" />
      </motion.button>
    </div>
  )
}

export default function About() {
  const section = useVoiceSection('about')
  const textRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: textRef, offset: ['start 0.85', 'end 0.45'] })
  const words = aboutText.split(' ')

  return (
    <section id="about" ref={section} className="relative px-5 py-12 md:px-10 md:py-16">
      <AboutAvatar />

      <Chapter id="about" num="01" title="About" />

      <p
        ref={textRef}
        className="mt-10 max-w-4xl font-sans text-[clamp(1.2rem,2.3vw,1.9rem)] font-normal leading-[1.45] xl:max-w-[calc(100%-18rem)]"
      >
        {words.map((w, i) => {
          const start = i / words.length
          const end = start + 1 / words.length
          return (
            <Word key={i} progress={scrollYProgress} range={[start, end]}>
              {w}
            </Word>
          )
        })}
      </p>

      <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-4 [&>*]:min-w-0">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ delay: i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="about-stat p-6 md:p-10"
          >
            <div className={`grad-text font-display font-medium ${s.text ? 'text-[1.7rem] sm:text-4xl md:text-5xl' : 'text-5xl md:text-6xl'}`}>
              {s.text ?? <Counter to={s.to} suffix={s.suffix} />}
            </div>
            <div className="mt-3 font-mono text-[11px] tracking-wide text-white/60">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="mt-10 flex flex-col gap-1 font-mono text-xs tracking-wide text-white/50 md:flex-row md:items-center md:gap-6"
      >
        <span className="text-white/80">{education.school}</span>
        <span className="hidden h-px w-8 bg-white/30 md:block" />
        <span>{education.degree}</span>
        <span className="hidden h-px w-8 bg-white/30 md:block" />
        <span>{education.detail}</span>
      </motion.div>
    </section>
  )
}
