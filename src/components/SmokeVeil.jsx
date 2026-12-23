import { useEffect, useRef } from 'react'

const CLOUD_LOBES = Array.from({ length: 38 }, (_, i) => {
  const ring = i < 6 ? 0 : i < 16 ? 1 : i < 27 ? 2 : 3
  const angle = (i * 2.399963) % (Math.PI * 2)
  const distByRing = [0.06, 0.24, 0.5, 0.84][ring]
  return {
    angle,
    distRatio: distByRing + ((i * 17) % 10) * 0.025,
    baseRadius: 0.28 + ((i * 29) % 14) * 0.024 + ring * 0.05,
    speedMul: 0.72 + ((i * 13) % 7) * 0.06,
    driftX: Math.cos(angle) * (0.34 + ring * 0.16),
    driftY: Math.sin(angle) * (0.28 + ring * 0.14) - 0.1,
    delay: ring * 0.075 + ((i * 7) % 10) * 0.014,
    clearEnd: 0.68 + ((i * 11) % 10) * 0.032,
  }
})

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Full-screen volumetric smoke cloud wipe billowing from the locomotive stack
 * and parting smoothly over the Projects section. Adapts softly to Winter Dusk & Spring Morning.
 */
export function SmokeVeil({ coverProgress, clearProgress, chimneyOrigin, isDark = true }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({ coverProgress, clearProgress, chimneyOrigin, isDark })
  stateRef.current = { coverProgress, clearProgress, chimneyOrigin, isDark }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const buildStamp = (dark) => {
      const sz = 256
      const s = document.createElement('canvas')
      s.width = sz
      s.height = sz
      const sc = s.getContext('2d')
      const g = sc.createRadialGradient(128, 128, 12, 128, 128, 126)
      if (dark) {
        g.addColorStop(0, 'rgba(232, 220, 240, 1)')
        g.addColorStop(0.42, 'rgba(182, 162, 206, 0.92)')
        g.addColorStop(0.75, 'rgba(84, 66, 114, 0.45)')
        g.addColorStop(1, 'rgba(14, 10, 26, 0)')
      } else {
        g.addColorStop(0, 'rgba(255, 250, 246, 1)')
        g.addColorStop(0.44, 'rgba(250, 236, 232, 0.96)')
        g.addColorStop(0.75, 'rgba(240, 218, 216, 0.52)')
        g.addColorStop(1, 'rgba(240, 218, 216, 0)')
      }
      sc.fillStyle = g
      sc.fillRect(0, 0, sz, sz)
      return s
    }

    let stampDark = buildStamp(true)
    let stampLight = buildStamp(false)

    let rafId = 0
    let time = 0
    let lastTime = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      time += dt

      const { coverProgress: cover, clearProgress: clear, chimneyOrigin: origin, isDark: dark } = stateRef.current
      const w = window.innerWidth
      const h = window.innerHeight
      const diag = Math.hypot(w, h)

      ctx.clearRect(0, 0, w, h)

      if (cover <= 0.005 || clear >= 0.995) {
        rafId = requestAnimationFrame(draw)
        return
      }

      const ox = origin.x * w
      const oy = origin.y * h

      // Smooth solid seam veil so the pin release into Projects is completely invisible
      const solidVeilAlpha = smoothstep(0.55, 0.95, cover) * (1 - smoothstep(0.05, 0.65, clear)) * 0.88
      if (solidVeilAlpha > 0.005) {
        ctx.save()
        ctx.globalAlpha = solidVeilAlpha
        ctx.fillStyle = dark ? '#0e0a1a' : '#fcf4ee'
        ctx.fillRect(0, 0, w, h)
        ctx.restore()
      }

      const stamp = dark ? stampDark : stampLight
      const overallAlpha = smoothstep(0.0, 0.24, cover) * (1 - smoothstep(0.42, 0.99, clear)) * 0.92

      if (overallAlpha > 0.005) {
        for (let i = 0; i < CLOUD_LOBES.length; i++) {
          const lobe = CLOUD_LOBES[i]
          const localCover = smoothstep(lobe.delay, Math.min(0.99, lobe.delay + 0.52), cover)
          if (localCover <= 0.01) continue

          const swayX = Math.sin(time * 0.58 * lobe.speedMul + i) * 20
          const swayY = Math.cos(time * 0.48 * lobe.speedMul + i * 1.3) * 14

          const spread = localCover * lobe.distRatio * diag * 0.72
          const partShift = smoothstep(0.0, 1.0, clear) * diag * 0.66

          const cx = ox + Math.cos(lobe.angle) * spread + lobe.driftX * partShift + swayX
          const cy = oy + Math.sin(lobe.angle) * spread + lobe.driftY * partShift + swayY
          const radius = lobe.baseRadius * diag * 0.82 * (0.24 + 0.96 * localCover) * (1 + clear * 0.5)

          const lobeFade = localCover * (1 - smoothstep(0.1 + (i % 6) * 0.055, lobe.clearEnd, clear))
          if (lobeFade <= 0.01) continue

          ctx.save()
          ctx.globalAlpha = Math.min(1, lobeFade * 0.65)
          ctx.drawImage(stamp, cx - radius, cy - radius, radius * 2, radius * 2)
          ctx.restore()
        }
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      stampDark = null
      stampLight = null
    }
  }, [])

  const isVisible = coverProgress > 0.005 && clearProgress < 0.995

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      style={{ opacity: isVisible ? 1 : 0 }}
    />
  )
}
