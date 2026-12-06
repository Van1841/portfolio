import { useEffect, useRef } from 'react'

// dot grid resolution (higher = more detail, heavier); small screens get a lighter grid
const COLS = typeof window !== 'undefined' && window.innerWidth < 768 ? 72 : 96
const ASSEMBLE_MS = 2800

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
 */
export default function DotPortrait({ src = '/me.jpg', onProgress, onReady }) {
  const wrap = useRef(null)
  const canvas = useRef(null)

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
    const mouse = { x: -9999, y: -9999 }

    const build = async () => {
      const rect = wrap.current.getBoundingClientRect()
      W = rect.width
      H = rect.height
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

      const img = await loadImage(src)
      if (dead) return
      if (img) {
        // cover-fit, face stays near the top
        const s = Math.max(COLS / img.width, rows / img.height)
        const dw = img.width * s
        const dh = img.height * s
        octx.fillStyle = '#000'
        octx.fillRect(0, 0, COLS, rows)
        octx.drawImage(img, (COLS - dw) / 2, (rows - dh) * 0.25, dw, dh)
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
      parts = []
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < COLS; x++) {
          let v = lum[y * COLS + x]
          if (invert) v = 1 - v
          v = Math.min(1, Math.max(0, (v - 0.5) * 1.7 + 0.5))
          if (v < 0.14) continue
          const tx = x * cell + cell / 2
          const ty = y * cell + cell / 2
          const ang = Math.random() * Math.PI * 2
          const dist = Math.max(W, H) * (0.6 + Math.random() * 0.9)
          parts.push({
            tx,
            ty,
            x: W / 2 + Math.cos(ang) * dist,
            y: H / 2 + Math.sin(ang) * dist,
            vx: 0,
            vy: 0,
            r: Math.max(0.35, Math.pow(v, 0.85) * maxR),
            delay: Math.random() * 900 + (Math.hypot(tx - W / 2, ty - H / 2) / W) * 500,
            ph: Math.random() * Math.PI * 2,
            tint: x / COLS,
          })
        }
      }
      start = performance.now()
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

      // three tint batches to keep draw calls low
      const batches = [[], [], []]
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
        batches[p.tint < 0.34 ? 0 : p.tint < 0.67 ? 1 : 2].push(p.x, p.y, p.r * shimmer)
      }
      const colors = ['rgba(255,226,208,0.95)', 'rgba(255,255,255,0.95)', 'rgba(222,212,255,0.95)']
      batches.forEach((b, i) => {
        ctx.fillStyle = colors[i]
        ctx.beginPath()
        for (let k = 0; k < b.length; k += 3) {
          ctx.moveTo(b[k] + b[k + 2], b[k + 1])
          ctx.arc(b[k], b[k + 1], b[k + 2], 0, Math.PI * 2)
        }
        ctx.fill()
      })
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

    build()
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerleave', leave)
    }
  }, [src, onProgress, onReady])

  return (
    <div ref={wrap} className="relative aspect-[4/5] h-[min(52vh,500px)]">
      <canvas ref={canvas} className="absolute inset-0" />
    </div>
  )
}
