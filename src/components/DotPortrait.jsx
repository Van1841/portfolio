import { useEffect, useRef } from 'react'

// dot grid resolution (higher = more detail, heavier); small screens get a lighter grid
const COLS = typeof window !== 'undefined' && window.innerWidth < 768 ? 72 : 96
const ASSEMBLE_MS = 2800
const EXPLODE_MS = 1500 // how long the soft streaks live

/** Fallback if /me.jpg doesn't exist yet: a soft bust silhouette. */
function drawSilhouette(ctx, w, h) {
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  const head = ctx.createRadialGradient(w * 0.46, h * 0.3, w * 0.02, w * 0.5, h * 0.34, w * 0.26)
  head.addColorStop(0, '#fff')
  head.addColorStop(1, '#6a6a6a')
  ctx.fillStyle = head
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.34, w * 0.19, h * 0.21, 0, 0, Math.PI * 2)
  ctx.fill()
  const body = ctx.createRadialGradient(w * 0.46, h * 0.78, w * 0.05, w * 0.5, h * 0.86, w * 0.5)
  body.addColorStop(0, '#e8e8e8')
  body.addColorStop(1, '#4a4a4a')
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.98, w * 0.42, h * 0.3, 0, Math.PI, 0)
  ctx.fill()
  ctx.fillStyle = '#9a9a9a'
  ctx.fillRect(w * 0.44, h * 0.5, w * 0.12, h * 0.1)
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/**
 * Turns a photo into dots on a black screen. Dots fly in from random places,
 * form the portrait, shimmer, and scatter away from the cursor.
 * When `explode` turns true (the visitor scrolls on), every dot streaks outward as a soft line and fades.
 */
export default function DotPortrait({ src = '/me.jpg', onProgress, onReady, explode = false }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const fx = useRef(null) // full-screen layer, so the streaks can leave the portrait's box
  const boom = useRef(null) // set by the effect below; called once when `explode` goes true

  useEffect(() => {
    let raf
    let dead = false
    const cv = canvas.current
    const ctx = cv.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let W = 0
    let H = 0
    let parts = []
    let start = 0
    let readyFired = false
    let lastPct = -1
    let skip = false
    let cachedImg = null
    const mouse = { x: -9999, y: -9999 }
    let ex = null // explosion state, null until triggered

    boom.current = () => {
      if (ex || !parts.length) return
      const rect = wrap.current.getBoundingClientRect()
      const fc = fx.current
      const fctx = fc.getContext('2d')
      fc.width = window.innerWidth * dpr
      fc.height = window.innerHeight * dpr
      fc.style.width = window.innerWidth + 'px'
      fc.style.height = window.innerHeight + 'px'
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const reach = Math.hypot(window.innerWidth, window.innerHeight)
      for (const p of parts) {
        // outward from the middle of the portrait, with a little sideways swirl and jitter so it feels airy, not mechanical
        const a = Math.atan2(p.y - H / 2, p.x - W / 2) + (Math.random() - 0.5) * 0.5
        const sp = reach * (0.16 + Math.random() * 0.34) // px travelled over the whole animation: a gentle drift, not a blast
        p.ex = Math.cos(a) * sp
        p.ey = Math.sin(a) * sp
        const sw = (Math.random() - 0.5) * sp * 0.18
        p.ex += -Math.sin(a) * sw
        p.ey += Math.cos(a) * sw
        p.sx = p.x + rect.left
        p.sy = p.y + rect.top
        p.len = Math.random() // varies each streak's length a little
        p.keep = Math.random() < 0.6 // only some dots become streaks, so it stays airy
      }
      ex = { t0: performance.now(), fctx, ox: rect.left, oy: rect.top }
    }

    // (re)computes canvas size + dot targets from the wrapper's current box.
    // Called on mount, and again whenever the box actually resizes (mobile address-bar
    // show/hide changes the viewport after load, which the canvas must track or the
    // portrait ends up the wrong size and off-centre inside its own container).
    const relayout = () => {
      const rect = wrap.current.getBoundingClientRect()
      const nw = rect.width
      const nh = rect.height
      if (Math.abs(nw - W) < 1 && Math.abs(nh - H) < 1) return
      W = nw
      H = nh
      cv.width = W * dpr
      cv.height = H * dpr
      cv.style.width = W + 'px'
      cv.style.height = H + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const rows = Math.round(COLS * (H / W))
      const off = document.createElement('canvas')
      off.width = COLS
      off.height = rows
      const octx = off.getContext('2d', { willReadFrequently: true })

      if (cachedImg) {
        // cover-fit, biased toward the top so a headshot's face lands in frame
        const s = Math.max(COLS / cachedImg.width, rows / cachedImg.height)
        const dw = cachedImg.width * s
        const dh = cachedImg.height * s
        const dx = (COLS - dw) / 2
        const dy = (rows - dh) * 0.25
        octx.fillStyle = '#000'
        octx.fillRect(0, 0, COLS, rows)
        octx.drawImage(cachedImg, dx, dy, dw, dh)
      } else {
        drawSilhouette(octx, COLS, rows)
      }
      const { data } = octx.getImageData(0, 0, COLS, rows)

      // luminance grid
      const lum = new Float32Array(COLS * rows)
      for (let i = 0; i < COLS * rows; i++) {
        lum[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255
      }
      // light background? (border brighter than 55%) → invert so the person becomes the dots
      let border = 0
      let bc = 0
      for (let x = 0; x < COLS; x++) {
        border += lum[x] + lum[(rows - 1) * COLS + x]
        bc += 2
      }
      for (let y = 0; y < rows; y++) {
        border += lum[y * COLS] + lum[y * COLS + COLS - 1]
        bc += 2
      }
      const invert = border / bc > 0.55

      const cell = W / COLS
      const maxR = cell * 0.52
      const next = []
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < COLS; x++) {
          const i = y * COLS + x
          let v = lum[i]
          if (invert) v = 1 - v
          v = Math.min(1, Math.max(0, (v - 0.5) * 1.7 + 0.5))
          if (v < 0.14) continue

          const tx = x * cell + cell / 2
          const ty = y * cell + cell / 2
          const p = {
            tx,
            ty,
            vx: 0,
            vy: 0,
            r: Math.max(0.35, Math.pow(v, 0.85) * maxR),
            ph: Math.random() * Math.PI * 2,
            tint: x / COLS,
          }
          if (readyFired) {
            // already assembled: snap straight to the new spot, no re-scatter
            p.x = tx
            p.y = ty
            p.delay = 0
          } else {
            const ang = Math.random() * Math.PI * 2
            const dist = Math.max(W, H) * (0.6 + Math.random() * 0.9)
            p.x = W / 2 + Math.cos(ang) * dist
            p.y = H / 2 + Math.sin(ang) * dist
            p.delay = Math.random() * 900 + (Math.hypot(tx - W / 2, ty - H / 2) / W) * 500
          }
          next.push(p)
        }
      }
      parts = next
      if (!readyFired) start = performance.now()
    }

    const build = async () => {
      cachedImg = await loadImage(src)
      if (dead) return
      relayout()
      loop()
    }

    const loop = () => {
      if (dead) return
      const now = performance.now()
      const t = now - start
      const pct = Math.min(1, t / ASSEMBLE_MS)
      const shownPct = Math.round(pct * 100)
      if (shownPct !== lastPct) {
        lastPct = shownPct
        onProgress?.(shownPct)
      }
      if (ex) {
        const e = Math.min(1, (now - ex.t0) / EXPLODE_MS)
        // ease-out: a quick burst that settles, so it feels like a breath rather than a bang
        const k = 1 - Math.pow(1 - e, 3)
        const kPrev = 1 - Math.pow(1 - Math.max(0, e - 0.035), 3)
        const f = ex.fctx
        ctx.clearRect(0, 0, W, H)
        f.clearRect(0, 0, window.innerWidth, window.innerHeight)
        f.lineCap = 'round'
        const alpha = Math.pow(1 - e, 2) * 0.24 // very soft: faint to begin with, gone by the end
        const tints = ['255,226,208', '255,255,255', '222,212,255']
        for (let b = 0; b < 3; b++) {
          f.strokeStyle = `rgba(${tints[b]},${alpha})`
          f.beginPath()
          for (const p of parts) {
            if (!p.keep || (p.tint < 0.34 ? 0 : p.tint < 0.67 ? 1 : 2) !== b) continue
            const x1 = p.sx + p.ex * k
            const y1 = p.sy + p.ey * k
            const x0 = p.sx + p.ex * (k - (k - kPrev) * (1 + p.len * 2.2))
            const y0 = p.sy + p.ey * (k - (k - kPrev) * (1 + p.len * 2.2))
            f.moveTo(x0, y0)
            f.lineTo(x1, y1)
          }
          f.lineWidth = 0.8
          f.stroke()
        }
        if (e >= 1) f.clearRect(0, 0, window.innerWidth, window.innerHeight)
        raf = requestAnimationFrame(loop)
        return
      }
      // once assembled, redraw every other frame (still smooth, half the work)
      if (t > ASSEMBLE_MS + 1200) {
        skip = !skip
        if (skip) {
          raf = requestAnimationFrame(loop)
          return
        }
      }
      if (pct >= 1 && !readyFired) {
        readyFired = true
        onReady?.()
      }

      ctx.clearRect(0, 0, W, H)
      const R = Math.max(55, W * 0.13)
      const time = now / 1000

      // three soft tint bands across the grid (peach · white · lilac), batched so each
      // is one fill call instead of one per dot
      const bands = [[], [], []]
      for (const p of parts) {
        if (t > p.delay) {
          let ax = (p.tx - p.x) * 0.055
          let ay = (p.ty - p.y) * 0.055
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1
            const f = (1 - d / R) * 11
            ax += (dx / d) * f
            ay += (dy / d) * f
          }
          p.vx = (p.vx + ax) * 0.84
          p.vy = (p.vy + ay) * 0.84
          p.x += p.vx
          p.y += p.vy
        }
        const shimmer = 1 + Math.sin(time * 1.6 + p.ph) * 0.14
        const band = p.tint < 0.34 ? 0 : p.tint < 0.67 ? 1 : 2
        bands[band].push(p.x, p.y, p.r * shimmer)
      }
      const colors = ['rgba(255,226,208,0.95)', 'rgba(255,255,255,0.95)', 'rgba(222,212,255,0.95)']
      for (let b = 0; b < 3; b++) {
        ctx.fillStyle = colors[b]
        ctx.beginPath()
        const pts = bands[b]
        for (let k = 0; k < pts.length; k += 3) {
          ctx.moveTo(pts[k] + pts[k + 2], pts[k + 1])
          ctx.arc(pts[k], pts[k + 1], pts[k + 2], 0, Math.PI * 2)
        }
        ctx.fill()
      }
      raf = requestAnimationFrame(loop)
    }

    const move = (e) => {
      const r = cv.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const leave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerleave', leave)

    // mobile browsers change the viewport after load (address bar collapsing on
    // scroll/interaction) — re-measure and re-target the dots when that happens
    let resizeTimer
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        if (dead || !cachedImg) return
        relayout()
      }, 120)
    })
    ro.observe(wrap.current)

    build()
    return () => {
      dead = true
      clearTimeout(resizeTimer)
      ro.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerleave', leave)
    }
  }, [src, onProgress, onReady])

  useEffect(() => {
    if (explode) boom.current?.()
  }, [explode])

  return (
    <div ref={wrap} className="relative aspect-[4/5] h-[min(52dvh,500px)]">
      <canvas ref={canvas} className="absolute inset-0" />
      <canvas ref={fx} className="pointer-events-none fixed left-0 top-0 z-[5]" aria-hidden />
    </div>
  )
}
