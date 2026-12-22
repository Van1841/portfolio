import { useEffect, useRef } from 'react'

// Her 3D avatar: a still body + a head that switches between 17 poses as the cursor moves.
// [image index, x, y]  (x: -1 left … 1 right, y: -1 up … 1 down)
const POSES = [
  [10, 0, 0], [7, 0, -0.22], [6, 0, -0.5], [2, 0, -1], [5, -0.4, 0], [8, -1, 0], [1, -0.45, -0.5], [0, -0.9, -1],
  [4, 0.45, -0.5], [3, 0.9, -1], [11, 0.45, 0], [12, 1, 0], [13, -0.4, 0.4], [16, -0.9, 0.9], [14, 0, 0.4], [17, 0, 1], [18, 0.9, 0.9],
]
const src = (i) => `/avatar/p${i}.${i === 0 ? 'png' : 'webp'}`
const clamp = (v) => Math.max(-1, Math.min(1, v))

// one shared pointer for every avatar on the page
const ptr = { x: 0, y: 0, seen: false }
if (typeof window !== 'undefined') {
  ptr.x = window.innerWidth / 2
  ptr.y = window.innerHeight / 2
  window.addEventListener(
    'pointermove',
    (e) => {
      ptr.x = e.clientX
      ptr.y = e.clientY
      ptr.seen = true
    },
    { passive: true },
  )
  document.documentElement.addEventListener('pointerleave', () => {
    ptr.seen = false
  })
}

/**
 * The head follows the cursor; when nobody is around she looks about on her own.
 * `onReady` fires once every pose has finished decoding (so the first move never flashes).
 */
export default function AvatarHead({ className = '', onReady, parallax = true }) {
  const root = useRef(null)
  const figure = useRef(null)
  const imgs = useRef({})

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let alive = true

    // wait until all poses are decoded, then tell the page we're ready
    const all = Object.values(imgs.current)
    Promise.race([
      Promise.all(all.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()))),
      new Promise((r) => setTimeout(r, 6000)),
    ]).then(() => alive && onReady?.())

    let x = 0
    let y = 0
    let px = 0
    let py = 0
    let cur = 0
    let lastSwitch = 0
    let idleT = Math.random() * 10
    let last = 0
    let raf = 0
    const target = { x: 0, y: 0 }
    imgs.current[10]?.classList.add('on')

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      const el = root.current
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return // off screen: do nothing

      if (ptr.seen && !reduced) {
        const scale = Math.min(r.width / 864, r.height / 1152)
        const cx = r.left + r.width / 2
        const cy = r.top + (r.height - 1152 * scale) / 2 + 330 * scale
        const dx = ptr.x - cx
        const dy = ptr.y - cy
        target.x = clamp(dx / Math.max(90, dx < 0 ? cx * 0.8 : (window.innerWidth - cx) * 0.8))
        target.y = clamp(dy / Math.max(70, dy < 0 ? cy * 0.8 : (window.innerHeight - cy) * 0.8))
      } else if (!reduced) {
        idleT += dt
        target.x = Math.sin(idleT * 0.55) * 0.8
        target.y = Math.sin(idleT * 0.37 + 1) * 0.55
      }

      const ease = 1 - Math.exp(-dt / 0.16)
      x += (target.x - x) * ease
      y += (target.y - y) * ease

      // pick the closest pose, with a little hysteresis so it never flickers between two
      const d = (p) => (x - p[1]) ** 2 + (y - p[2]) ** 2
      let next = cur
      let best = d(POSES[cur])
      for (let i = 0; i < POSES.length; i++) {
        const im = imgs.current[POSES[i][0]]
        if (im && im.complete && im.naturalWidth && d(POSES[i]) < best) {
          best = d(POSES[i])
          next = i
        }
      }
      if (next !== cur && d(POSES[cur]) - best > 0.025 && now - lastSwitch > 60) {
        imgs.current[POSES[cur][0]].classList.remove('on')
        cur = next
        lastSwitch = now
        imgs.current[POSES[cur][0]].classList.add('on')
      }

      // the whole figure leans a hair toward the cursor, so movement between poses feels continuous
      if (parallax && figure.current && !reduced) {
        px += (x - px) * (1 - Math.exp(-dt / 0.35))
        py += (y - py) * (1 - Math.exp(-dt / 0.35))
        figure.current.style.transform = `translate3d(${(px * 10).toFixed(2)}px, ${(py * 5).toFixed(2)}px, 0) rotate(${(px * 0.7).toFixed(3)}deg)`
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [onReady, parallax])

  return (
    <div ref={root} className={`av-stage ${className}`} aria-hidden>
      <div ref={figure} className="av-figure">
        <img src={src(10)} alt="" draggable={false} />
        <div className="av-wrap">
          {POSES.map(([n]) => (
            <img key={n} ref={(el) => (imgs.current[n] = el)} src={src(n)} alt="" draggable={false} decoding="async" />
          ))}
        </div>
      </div>
    </div>
  )
}
