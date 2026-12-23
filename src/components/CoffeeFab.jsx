import { useEffect, useState } from 'react'
import { motion } from 'motion/react'

/** A floating "buy me a coffee" bubble pinned to the bottom corner, with the mascot peeking
 * out beside it — pops in once, then just sits there steaming until it's tapped. Steps aside
 * once the footer (which has its own "Back to top" link in that same corner) scrolls into view. */
export default function CoffeeFab() {
  const [hover, setHover] = useState(false)
  const [clearOfFooter, setClearOfFooter] = useState(true)

  useEffect(() => {
    const footer = document.getElementById('site-footer')
    if (!footer) return
    const io = new IntersectionObserver(([entry]) => setClearOfFooter(!entry.isIntersecting), { rootMargin: '0px 0px -40px 0px' })
    io.observe(footer)
    return () => io.disconnect()
  }, [])

  return (
    <motion.a
      href="/coffee.html"
      target="_blank"
      rel="noreferrer"
      data-cursor="Open"
      initial={{ opacity: 0, scale: 0.4, y: 40 }}
      animate={{ opacity: clearOfFooter ? 1 : 0, scale: 1, y: 0 }}
      transition={{ opacity: { duration: 0.35 }, scale: { delay: 2.2, duration: 0.7, type: 'spring', stiffness: 160, damping: 14 }, y: { delay: 2.2, duration: 0.7, type: 'spring', stiffness: 160, damping: 14 } }}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      style={{ pointerEvents: clearOfFooter ? 'auto' : 'none', animation: 'coffee-bob 4s ease-in-out infinite' }}
      className="group fixed bottom-5 right-5 z-[95] flex items-center"
    >
      {/* mascot peeking out from behind, like she's nudging you toward the button */}
      <motion.img
        src="/avatar.png"
        alt=""
        aria-hidden
        animate={{ x: hover ? -6 : 0, rotate: hover ? -4 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className="h-11 w-11 -mr-4 shrink-0 rounded-full object-cover shadow-lg ring-2 ring-[var(--bg)]"
      />

      <motion.span
        animate={{ width: hover ? 156 : 0, paddingLeft: hover ? 14 : 0, paddingRight: hover ? 12 : 0, opacity: hover ? 1 : 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mr-1 overflow-hidden whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--surface-strong)] py-1.5 font-mono text-[11px] tracking-wide text-[var(--fg)] shadow-sm"
      >
        Buy me a coffee
      </motion.span>

      <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6f4a2e] to-[#3c2a1c] shadow-[0_10px_30px_-6px_rgba(0,0,0,0.65)] ring-1 ring-white/15 transition-transform duration-300 group-hover:scale-105">
        {/* steam wisps */}
        <span className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2">
          <i className="steam steam-a" />
          <i className="steam steam-b" />
        </span>
        {/* coffee cup */}
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path d="M4 9h13a1 1 0 0 1 1 1v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" fill="#f4e3cf" />
          <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" stroke="#f4e3cf" strokeWidth="1.6" fill="none" />
          <path d="M6 9c.4-1.3-.3-1.6 0-3M10 9c.4-1.3-.3-1.6 0-3" stroke="#f4e3cf" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
          <rect x="3" y="19" width="16" height="1.6" rx="0.8" fill="#f4e3cf" opacity="0.8" />
        </svg>
      </span>

      <style>{`
        @keyframes coffee-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .steam {
          position: absolute;
          bottom: 0;
          width: 3px;
          height: 10px;
          border-radius: 999px;
          background: rgba(255,255,255,0.55);
          filter: blur(1px);
          animation: steam-rise 2.4s ease-in infinite;
        }
        .steam-a { left: -4px; animation-delay: 0s; }
        .steam-b { left: 3px; animation-delay: 1.1s; }
        @keyframes steam-rise {
          0% { transform: translateY(0) scaleY(0.6); opacity: 0; }
          25% { opacity: 0.8; }
          100% { transform: translateY(-22px) scaleY(1.3); opacity: 0; }
        }
      `}</style>
    </motion.a>
  )
}
