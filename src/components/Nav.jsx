import { useState } from 'react'
import { motion } from 'motion/react'
import { useVoice } from '../lib/VoiceContext'
import Magnetic from './Magnetic'

const links = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Letters scramble then settle on hover. */
function ScrambleLink({ label, onClick }) {
  const [text, setText] = useState(label)

  const run = () => {
    let i = 0
    const t = setInterval(() => {
      setText(
        label
          .split('')
          .map((c, idx) => (idx < i ? c : CHARS[Math.floor(Math.random() * CHARS.length)]))
          .join(''),
      )
      i += 1 / 2
      if (i > label.length) {
        clearInterval(t)
        setText(label)
      }
    }, 35)
  }

  return (
    <button
      onMouseEnter={run}
      onClick={onClick}
      className="text-[15px] tracking-wide text-white/80 transition-colors hover:text-peach"
    >
      {text}
    </button>
  )
}

export default function Nav({ visible }) {
  const { enabled, setEnabled, playingId } = useVoice()

  const go = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.6 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={visible ? { y: 0, opacity: 1 } : {}}
      transition={{ duration: 0.9, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed left-0 right-0 top-0 z-[85] flex items-center justify-between px-5 py-5 md:px-10"
    >
      {/* the real avatar img lives in FloatingAvatar, which sits over this exact spot when idle,
          grows into the About section's free space on scroll, then settles into the Contact badge */}
      <button
        id="nav-avatar-anchor"
        onClick={() => go('hero')}
        data-cursor="Top"
        aria-label="Vanshika Bhojani — back to top"
        className="block h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/20"
      />

      <nav className="glass absolute left-1/2 hidden -translate-x-1/2 items-center gap-10 rounded-full px-11 py-4 md:flex">
        {links.map((l) => (
          <ScrollLink key={l.id} {...l} go={go} />
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setEnabled(!enabled)}
          data-cursor={enabled ? 'Mute' : 'Voice'}
          aria-pressed={enabled}
          aria-label={enabled ? 'Mute voice narration' : 'Turn on voice narration'}
          className="glass flex items-center gap-3 rounded-full px-4 py-2.5 transition hover:border-peach/60"
        >
          <span className="flex h-4 items-end gap-[2px]">
            {[0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                className={`w-[3px] rounded-full ${enabled ? 'bg-peach' : 'bg-white/40'}`}
                animate={{ height: enabled && playingId ? [3, 16, 6, 13, 3] : enabled ? 6 : 3 }}
                transition={
                  enabled && playingId
                    ? { duration: 0.8, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }
                    : { duration: 0.3 }
                }
              />
            ))}
          </span>
          <span className="font-mono text-[10px] tracking-wide text-white/80">
            Voice {enabled ? 'On' : 'Off'}
          </span>
        </button>

        <Magnetic className="hidden sm:inline-block">
          <button
            onClick={() => go('contact')}
            data-cursor="Talk"
            className="btn-sweep rounded-full bg-white px-5 py-2.5 text-xs text-ink" style={{ "--sweep": "#ffb88c" }}
          >
            Hire me
          </button>
        </Magnetic>
      </div>
    </motion.header>
  )
}

function ScrollLink({ id, label, go }) {
  return <ScrambleLink label={label} onClick={() => go(id)} />
}
