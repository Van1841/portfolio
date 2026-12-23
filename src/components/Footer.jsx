import { useEffect, useState } from 'react'

function LocalClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="font-mono tabular-nums">
      {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase()} IST
    </span>
  )
}

export default function Footer() {
  const top = () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.8 })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <footer id="site-footer" className="relative mx-auto max-w-[1440px] border-t border-[var(--line)] px-5 py-10 md:px-10">
      <div className="flex flex-col items-center justify-between gap-4 text-xs text-[var(--fg-subtle)] md:flex-row">
        <div className="flex items-center gap-3">
          <span className="font-medium text-[var(--fg)]">© {new Date().getFullYear()} Vanshika Bhojani</span>
          <span aria-hidden="true">·</span>
          <LocalClock />
        </div>
        <span className="font-hand text-[22px] leading-none text-[var(--accent-primary)]">
          built with caffeine, curiosity & clean APIs ✦
        </span>
        <button
          type="button"
          onClick={top}
          data-cursor="Top"
          className="whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 font-mono text-[11px] font-medium text-[var(--fg)] transition hover:border-[var(--accent-warm)] hover:text-[var(--accent-warm)]"
        >
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
