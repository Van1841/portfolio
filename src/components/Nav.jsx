import { useState } from 'react'
import { motion } from 'motion/react'
import { useVoice } from '../lib/VoiceContext'
import Magnetic from './Magnetic'

/** Voice toggle: a little pastel record with a heart label. It spins (and drops a few notes) while
 * the narration is on, and goes quiet and crossed out when it's muted. */
function VoiceDisc({ enabled }) {
  return (
    <span className="relative block h-10 w-10" aria-hidden="true">
      <svg
        viewBox="0 0 40 40"
        className="h-10 w-10"
        style={{
          animation: 'spin-vinyl 3.4s linear infinite',
          animationPlayState: enabled ? 'running' : 'paused',
          filter: enabled ? 'none' : 'grayscale(0.9) opacity(0.55)',
          transition: 'filter .4s',
        }}
      >
        <defs>
          <linearGradient id="vd-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd0ad" />
            <stop offset="0.5" stopColor="#ffb9d5" />
            <stop offset="1" stopColor="#c6a9ff" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill="url(#vd-g)" />
        <circle cx="20" cy="20" r="14.2" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth=".6" />
        <circle cx="20" cy="20" r="11" fill="none" stroke="rgba(255,255,255,.38)" strokeWidth=".6" />
        <path d="M6 14a15 15 0 0 1 9-8" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="20" cy="20" r="7" fill="#fff0df" />
        <g transform="translate(20 20) scale(.5) translate(-20 -19.5)">
          <path d="M20 26C13.5 21.6 12.5 18.6 12.5 16.8A3.8 3.8 0 0 1 20 15.6A3.8 3.8 0 0 1 27.5 16.8C27.5 18.6 26.5 21.6 20 26Z" fill="#ff8fbf" />
        </g>
        <circle cx="20" cy="20" r="1" fill="#fff0df" />
      </svg>
      {enabled && (
        <>
          <span className="absolute -right-1 -top-1 text-[11px] text-peach" style={{ animation: 'note-float 2.6s ease-out infinite' }}>
            ♪
          </span>
          <span className="absolute right-1 -top-2 text-[10px] text-rose" style={{ animation: 'note-float 2.6s ease-out 1.3s infinite' }}>
            ♫
          </span>
        </>
      )}
      {!enabled && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="h-[2px] w-[34px] -rotate-45 rounded bg-white/75" />
        </span>
      )}
    </span>
  )
}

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
  const { enabled, setEnabled } = useVoice()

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
          className="glass flex items-center justify-center rounded-full p-2 transition hover:scale-105 hover:border-peach/60"
        >
          <VoiceDisc enabled={enabled} />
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
