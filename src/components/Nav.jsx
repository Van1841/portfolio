import { useState } from 'react'
import { motion } from 'motion/react'
import { useVoice } from '../lib/VoiceContext'
import { useTheme } from '../lib/ThemeContext'
import Magnetic from './Magnetic'

/** Cute icon-only pendant lamp toggle with animated pull chain to switch light & dark themes. */
function SeasonLamp() {
  const { isDark, toggleSeason } = useTheme()
  const [pulling, setPulling] = useState(false)

  const handleClick = () => {
    setPulling(true)
    toggleSeason()
    setTimeout(() => setPulling(false), 320)
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileTap={{ scale: 0.92 }}
      data-cursor={isDark ? 'Lights on' : 'Lights off'}
      aria-label={isDark ? 'Turn lamp on for light theme' : 'Turn lamp off for dark theme'}
      title={isDark ? 'Turn on light theme' : 'Turn on dark theme'}
      className={`group relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
        isDark
          ? 'border-[var(--line-strong)] bg-[var(--surface)] text-[var(--fg-muted)] hover:scale-105 hover:border-[var(--accent-warm)] hover:text-[var(--accent-warm)]'
          : 'border-[#e69e66]/65 bg-[#fff3e2] text-[#b85a2a] shadow-[0_0_28px_rgba(255,190,118,0.65)] hover:scale-105 hover:shadow-[0_0_36px_rgba(255,180,104,0.85)]'
      }`}
    >
      {/* Warm light halo cone when lamp is ON */}
      <motion.span
        aria-hidden="true"
        animate={{ opacity: isDark ? 0 : 1, scale: isDark ? 0.5 : 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute top-5 h-10 w-12 rounded-b-full"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(255, 198, 110, 0.78), rgba(255, 178, 130, 0.22) 58%, transparent 84%)',
        }}
      />
      <svg viewBox="0 0 24 24" className="relative h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        {/* Pendant cord */}
        <path d="M12 1.8v3.6" />
        {/* Cute scalloped dome lampshade */}
        <path
          d="M5.4 12.6c0-3.65 2.95-6.6 6.6-6.6s6.6 2.95 6.6 6.6H5.4Z"
          fill={isDark ? 'transparent' : '#ffb978'}
          stroke={isDark ? 'currentColor' : '#b4532a'}
        />
        {/* Cozy bulb */}
        <path
          d="M9.6 12.6a2.4 2.4 0 0 0 4.8 0"
          fill={isDark ? 'none' : '#fff5c2'}
          stroke={isDark ? 'currentColor' : '#b4532a'}
        />
        {/* Tiny sparkle rays when ON */}
        {!isDark && (
          <g stroke="#e08040" strokeWidth="1.3" opacity="0.9">
            <path d="M12 17.2v1.9" />
            <path d="M8.1 15.8l-1.15 1.4" />
            <path d="M15.9 15.8l1.15 1.4" />
          </g>
        )}
        {/* Cute interactive pull chain */}
        <motion.g
          animate={{ y: pulling ? 3 : 0 }}
          transition={{ type: 'spring', stiffness: 460, damping: 14 }}
        >
          <path d="M16.9 12.6v5.1" opacity="0.82" />
          <circle cx="16.9" cy="18.6" r="1.35" fill="currentColor" stroke="none" />
        </motion.g>
      </svg>
    </motion.button>
  )
}

function VoiceDisc({ enabled }) {
  return (
    <span className="relative block h-8 w-8" aria-hidden="true">
      <svg
        viewBox="0 0 40 40"
        className="h-8 w-8"
        style={{
          animation: 'spin-vinyl 3.6s linear infinite',
          animationPlayState: enabled ? 'running' : 'paused',
          filter: enabled ? 'none' : 'grayscale(0.9) opacity(0.55)',
          transition: 'filter .35s',
        }}
      >
        <defs>
          <linearGradient id="vd-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f5c3a4" />
            <stop offset="0.5" stopColor="#f3a8c8" />
            <stop offset="1" stopColor="#c7b1f8" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill="url(#vd-g)" />
        <circle cx="20" cy="20" r="13.5" fill="none" stroke="rgba(255,255,255,.48)" strokeWidth=".7" />
        <circle cx="20" cy="20" r="7" fill="#fff2e6" />
        <circle cx="20" cy="20" r="2.1" fill="#e67ca8" />
      </svg>
      {enabled && (
        <span className="absolute -right-1 -top-1 text-[10px] text-[var(--color-peach)]" style={{ animation: 'note-float 2.6s ease-out infinite' }}>
          ♪
        </span>
      )}
      {!enabled && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="h-[1.8px] w-[28px] -rotate-45 rounded bg-[var(--fg-muted)]" />
        </span>
      )}
    </span>
  )
}

const links = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Journey' },
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
]

export default function Nav({ visible }) {
  const { enabled, setEnabled } = useVoice()

  const go = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.45 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <motion.header
      initial={{ y: -70, opacity: 0 }}
      animate={visible ? { y: 0, opacity: 1 } : {}}
      transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed left-0 right-0 top-0 z-[85] flex items-center justify-between gap-4 px-5 py-4 md:px-10"
    >
      {/* Anchor for FloatingAvatar */}
      <button
        id="nav-avatar-anchor"
        onClick={() => go('hero')}
        data-cursor="Top"
        aria-label="Vanshika Bhojani — back to top"
        className="block h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[var(--surface)] ring-1 ring-[var(--line-strong)]"
      />

      {/* Minimal hairline nav strip */}
      <nav className="glass absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 rounded-full px-8 py-2.5 md:flex">
        {links.map((l) => (
          <button
            key={l.id}
            onClick={() => go(l.id)}
            className="relative whitespace-nowrap shrink-0 text-[13.5px] font-medium tracking-wide text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[var(--accent-warm)] after:transition-transform after:duration-300 hover:after:scale-x-100"
          >
            {l.label}
          </button>
        ))}
      </nav>

      {/* Right controls: Lamp season toggle + Voice disc + Hire button */}
      <div className="flex items-center gap-2.5 shrink-0">
        <SeasonLamp />

        <button
          onClick={() => setEnabled(!enabled)}
          data-cursor={enabled ? 'Mute' : 'Voice'}
          aria-pressed={enabled}
          aria-label={enabled ? 'Mute voice narration' : 'Turn on voice narration'}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] transition hover:scale-105 hover:border-[var(--accent-warm)]"
        >
          <VoiceDisc enabled={enabled} />
        </button>

        <Magnetic className="hidden sm:inline-block">
          <button
            onClick={() => go('contact')}
            data-cursor="Talk"
            className="btn-sweep h-10 rounded-full bg-[var(--fg)] px-5 text-xs font-medium tracking-wide text-[var(--bg)] whitespace-nowrap shrink-0"
            style={{ '--sweep': '#f5c3a4' }}
          >
            Hire me
          </button>
        </Magnetic>
      </div>
    </motion.header>
  )
}
