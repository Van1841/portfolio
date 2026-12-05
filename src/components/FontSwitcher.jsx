import { useEffect, useState } from 'react'

// Open the site with ?fonts=1 to try fonts live. Your pick is remembered in this browser.
const FONTSHARE = { Satoshi: 'satoshi', 'General Sans': 'general-sans', Switzer: 'switzer', 'Cabinet Grotesk': 'cabinet-grotesk' }
const GOOGLE = ['Inter', 'Plus Jakarta Sans', 'Manrope', 'DM Sans', 'Poppins']
const FONTS = [...Object.keys(FONTSHARE), ...GOOGLE]

const apply = (name) => {
  const stack = `"${name}", system-ui, sans-serif`
  const r = document.documentElement.style
  r.setProperty('--font-display', stack)
  r.setProperty('--font-sans', stack)
  r.setProperty('--font-mono', stack)
}

const addCss = (id, href) => {
  if (document.getElementById(id)) return
  const l = document.createElement('link')
  l.id = id
  l.rel = 'stylesheet'
  l.href = href
  document.head.appendChild(l)
}

export default function FontSwitcher() {
  const show = new URLSearchParams(window.location.search).has('fonts')
  const [cur, setCur] = useState(() => localStorage.getItem('site-font-v2') || 'Satoshi')

  useEffect(() => {
    if (!show && cur === 'Satoshi') return
    addCss(
      'fs-css',
      'https://api.fontshare.com/v2/css?' +
        Object.values(FONTSHARE).map((f) => `f[]=${f}@300,400,500,700`).join('&') +
        '&display=swap',
    )
    addCss(
      'gf-css',
      'https://fonts.googleapis.com/css2?' +
        GOOGLE.map((f) => `family=${f.replace(/ /g, '+')}:wght@300;400;500;700`).join('&') +
        '&display=swap',
    )
    apply(cur)
    localStorage.setItem('site-font-v2', cur)
  }, [cur, show])

  if (!show) return null
  return (
    <div className="fixed bottom-4 left-4 z-[300] flex max-w-[92vw] flex-wrap gap-2 rounded-2xl border border-white/15 bg-black/80 p-3 backdrop-blur-md">
      <span className="w-full text-xs text-white/50">Pick a font (tell Claude the name you like)</span>
      {FONTS.map((f) => (
        <button
          key={f}
          onClick={() => setCur(f)}
          style={{ fontFamily: `"${f}", sans-serif` }}
          className={`rounded-full border px-3 py-1 text-sm ${cur === f ? 'border-peach bg-peach text-ink' : 'border-white/25 text-white/80 hover:border-white'}`}
        >
          {f}
        </button>
      ))}
    </div>
  )
}
