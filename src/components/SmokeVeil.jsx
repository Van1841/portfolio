import { useEffect, useRef } from 'react'

// Ported from the "Timberline Express" reference project's latest revision — a denser (52
// lobe) cloud with per-lobe clear timing and a wider outward "parting" shift, so the smoke
// reads as genuinely clearing away rather than just fading in place. Recolored to clear to
// the portfolio's own dark background instead of the original cream.
const CLOUD_LOBES = Array.from({ length: 30 }, (_, i) => {
  const ring = i < 5 ? 0 : i < 13 ? 1 : i < 22 ? 2 : 3
  const angle = (i * 2.399963) % (Math.PI * 2)
  const distByRing = [0.05, 0.22, 0.48, 0.82][ring]
  return {
    angle,
    distRatio: distByRing + ((i * 17) % 10) * 0.025,
    baseRadius: 0.25 + ((i * 29) % 14) * 0.022 + ring * 0.045,
    speedMul: 0.8 + ((i * 13) % 7) * 0.06,
    driftX: Math.cos(angle) * (0.3 + ring * 0.16),
    driftY: Math.sin(angle) * (0.26 + ring * 0.14) - 0.08,
    delay: ring * 0.08 + ((i * 7) % 10) * 0.015,
    clearEnd: 0.65 + ((i * 11) % 10) * 0.035,
  }
})

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

export function SmokeVeil({ coverProgress, clearProgress, chimneyOrigin }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({ coverProgress, clearProgress, chimneyOrigin })
  stateRef.current = { coverProgress, clearProgress, chimneyOrigin }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const stampSize = 256
    const stamp = document.createElement('canvas')
    stamp.width = stampSize
    stamp.height = stampSize
    const sCtx = stamp.getContext('2d')
    const grad = sCtx.createRadialGradient(128, 128, 14, 128, 128, 126)
    grad.addColorStop(0, 'rgba(252, 246, 240, 1)')
    grad.addColorStop(0.42, 'rgba(245, 237, 230, 0.96)')
    grad.addColorStop(0.75, 'rgba(230, 218, 212, 0.52)')
    grad.addColorStop(1, 'rgba(230, 218, 212, 0)')
    sCtx.fillStyle = grad
    sCtx.fillRect(0, 0, stampSize, stampSize)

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

      const { coverProgress: cover, clearProgress: clear, chimneyOrigin: origin } = stateRef.current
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

      const solidVeilAlpha = smoothstep(0.48, 0.92, cover) * (1 - smoothstep(0.0, 0.58, clear)) * 0.58

      if (solidVeilAlpha > 0.005) {
        ctx.save()
        ctx.globalAlpha = solidVeilAlpha
        ctx.fillStyle = '#140b2e'
        ctx.fillRect(0, 0, w, h)
        ctx.restore()
      }

      const overallAlpha = smoothstep(0.0, 0.22, cover) * (1 - smoothstep(0.45, 0.99, clear)) * 0.88

      if (overallAlpha > 0.005) {
        for (let i = 0; i < CLOUD_LOBES.length; i++) {
          const lobe = CLOUD_LOBES[i]
          const localCover = smoothstep(lobe.delay, Math.min(0.99, lobe.delay + 0.54), cover)
          if (localCover <= 0.01) continue

          const swayX = Math.sin(time * 0.65 * lobe.speedMul + i) * 18
          const swayY = Math.cos(time * 0.52 * lobe.speedMul + i * 1.3) * 14

          const spread = localCover * lobe.distRatio * diag * 0.7
          const partShift = smoothstep(0.0, 1.0, clear) * diag * 0.62

          const cx = ox + Math.cos(lobe.angle) * spread + lobe.driftX * partShift + swayX
          const cy = oy + Math.sin(lobe.angle) * spread + lobe.driftY * partShift + swayY

          const radius = lobe.baseRadius * diag * 0.78 * (0.22 + 0.98 * localCover) * (1 + clear * 0.55)

          const lobeFade = localCover * (1 - smoothstep(0.12 + (i % 6) * 0.06, lobe.clearEnd, clear))

          if (lobeFade <= 0.01) continue

          ctx.save()
          ctx.globalAlpha = Math.min(1, lobeFade * 0.62)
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
