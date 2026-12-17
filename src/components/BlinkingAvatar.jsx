import { useEffect, useRef, useState } from 'react'

// Ported from the eyelid-drawing tool in the sculpt-studio project this portrait came from
// (InteractiveEyePortrait.tsx) — same source image, same hand-placed eyelid control points,
// so the blink is a real hand-rigged eyelid sweep over the original art, not a faked overlay.

const IMG_W = 517
const IMG_H = 538

const LEFT_LID = {
  id: 'left',
  outerCorner: [173, 219],
  innerCorner: [239, 225],
  creaseCp1: [186, 189],
  creaseCp2: [224, 192],
  openUpperCp1: [186, 193],
  openUpperCp2: [223, 196],
  closedCp1: [190, 234],
  closedCp2: [224, 235],
  lowerCp1: [224, 239],
  lowerCp2: [188, 239],
  skinTop: '#D49272',
  skinMid: '#C78262',
  skinEdge: '#AD6B4E',
  glossHighlight: 'rgba(255, 225, 206, 0.24)',
  wingTip: [167, 214],
}

const RIGHT_LID = {
  id: 'right',
  outerCorner: [374, 218],
  innerCorner: [307, 225],
  creaseCp1: [322, 191],
  creaseCp2: [360, 188],
  openUpperCp1: [323, 196],
  openUpperCp2: [360, 192],
  closedCp1: [322, 235],
  closedCp2: [357, 234],
  lowerCp1: [358, 239],
  lowerCp2: [322, 239],
  skinTop: '#B97B5F',
  skinMid: '#AA6D52',
  skinEdge: '#92583F',
  glossHighlight: 'rgba(244, 206, 186, 0.18)',
  wingTip: [380, 212],
}

const lerp = (a, b, t) => a + (b - a) * t

function drawNaturalBlinkLid(ctx, lid, blink) {
  if (blink <= 0.004) return

  const isLeft = lid.id === 'left'
  const start = isLeft ? lid.outerCorner : lid.innerCorner
  const end = isLeft ? lid.innerCorner : lid.outerCorner

  const upperT = Math.min(1, blink * 0.94)
  const lowerT = blink * 0.12

  const uCp1Y = lerp(lid.openUpperCp1[1], lid.closedCp1[1], upperT)
  const uCp2Y = lerp(lid.openUpperCp2[1], lid.closedCp2[1], upperT)
  const uCp1X = lerp(lid.openUpperCp1[0], lid.closedCp1[0], upperT)
  const uCp2X = lerp(lid.openUpperCp2[0], lid.closedCp2[0], upperT)

  const lCp1Y = lerp(lid.lowerCp1[1], lid.closedCp2[1] + 2, lowerT)
  const lCp2Y = lerp(lid.lowerCp2[1], lid.closedCp1[1] + 2, lowerT)

  ctx.save()

  ctx.beginPath()
  ctx.moveTo(start[0] - 2, start[1])
  ctx.bezierCurveTo(lid.creaseCp1[0], lid.creaseCp1[1], lid.creaseCp2[0], lid.creaseCp2[1], end[0] + 2, end[1])
  ctx.bezierCurveTo(lid.lowerCp1[0], lid.lowerCp1[1], lid.lowerCp2[0], lid.lowerCp2[1], start[0] - 2, start[1])
  ctx.closePath()
  ctx.clip()

  ctx.globalAlpha = Math.min(1, blink * 4.5)

  if (lowerT > 0.01) {
    ctx.beginPath()
    ctx.moveTo(start[0] - 3, start[1])
    ctx.bezierCurveTo(lid.lowerCp2[0], lCp2Y, lid.lowerCp1[0], lCp1Y, end[0] + 3, end[1])
    ctx.lineTo(end[0] + 4, end[1] + 24)
    ctx.lineTo(start[0] - 4, start[1] + 24)
    ctx.closePath()
    ctx.fillStyle = lid.skinMid
    ctx.fill()
  }

  const midY = (uCp1Y + uCp2Y) / 2
  const topY = Math.min(lid.creaseCp1[1], lid.creaseCp2[1])
  const lidGrad = ctx.createLinearGradient(0, topY, 0, midY)
  lidGrad.addColorStop(0, lid.skinTop)
  lidGrad.addColorStop(0.62, lid.skinMid)
  lidGrad.addColorStop(1, lid.skinEdge)

  ctx.beginPath()
  ctx.moveTo(start[0] - 4, start[1])
  ctx.bezierCurveTo(lid.creaseCp1[0], lid.creaseCp1[1] - 2, lid.creaseCp2[0], lid.creaseCp2[1] - 2, end[0] + 4, end[1])
  ctx.bezierCurveTo(uCp2X, uCp2Y, uCp1X, uCp1Y, start[0] - 4, start[1])
  ctx.closePath()
  ctx.fillStyle = lidGrad
  ctx.fill()

  const centerX = (start[0] + end[0]) / 2
  const sheenY = lerp(topY + 8, midY - 6, 0.55)
  const sheenGrad = ctx.createRadialGradient(centerX - 4, sheenY, 2, centerX - 2, sheenY, 26)
  sheenGrad.addColorStop(0, lid.glossHighlight)
  sheenGrad.addColorStop(1, 'rgba(255, 225, 206, 0)')
  ctx.fillStyle = sheenGrad
  ctx.fillRect(centerX - 38, topY - 4, 76, 48)

  ctx.beginPath()
  ctx.moveTo(start[0] + 3, start[1] - 4)
  ctx.bezierCurveTo(lid.creaseCp1[0], lid.creaseCp1[1] + 1, lid.creaseCp2[0], lid.creaseCp2[1] + 1, end[0] - 3, end[1] - 3)
  ctx.strokeStyle = 'rgba(110, 56, 36, 0.28)'
  ctx.lineWidth = 1.4
  ctx.stroke()

  if (blink < 0.92) {
    ctx.beginPath()
    ctx.moveTo(start[0], start[1])
    ctx.bezierCurveTo(uCp1X, uCp1Y + 2.2, uCp2X, uCp2Y + 2.2, end[0], end[1])
    ctx.strokeStyle = 'rgba(28, 12, 6, 0.25)'
    ctx.lineWidth = 3.5
    ctx.stroke()
  }

  ctx.beginPath()
  ctx.moveTo(start[0], start[1])
  ctx.bezierCurveTo(uCp1X, uCp1Y, uCp2X, uCp2Y, end[0], end[1])
  ctx.strokeStyle = '#1E100A'
  ctx.lineWidth = lerp(4.2, 3.0, blink)
  ctx.lineCap = 'round'
  ctx.stroke()

  const wingDropY = lerp(lid.wingTip[1], lid.outerCorner[1] + 2.5, blink)
  ctx.beginPath()
  ctx.moveTo(lid.outerCorner[0], lid.outerCorner[1])
  ctx.quadraticCurveTo(lerp(lid.outerCorner[0], lid.wingTip[0], 0.5), lerp(lid.outerCorner[1], wingDropY, 0.7), lid.wingTip[0], wingDropY)
  ctx.strokeStyle = '#1E100A'
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.stroke()

  const glassSheen = ctx.createLinearGradient(centerX - 24, topY, centerX + 20, midY + 12)
  glassSheen.addColorStop(0, 'rgba(255, 255, 255, 0)')
  glassSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.06)')
  glassSheen.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = glassSheen
  ctx.fillRect(centerX - 38, topY - 4, 76, 52)

  ctx.restore()
}

/** The portrait, pixel-for-pixel, with a real hand-rigged eyelid sweep that auto-blinks every
 * few seconds while `autoBlinkEnabled` is true, and on click any time. */
export default function BlinkingAvatar({ src = '/avatar.png', autoBlinkEnabled = true, className = '' }) {
  const canvasRef = useRef(null)
  const imageRef = useRef(null)
  const [loaded, setLoaded] = useState(false)

  const blinkState = useRef({ active: false, startTime: 0, doubleQueued: false, value: 0 })
  const autoBlinkRef = useRef(autoBlinkEnabled)
  autoBlinkRef.current = autoBlinkEnabled

  const startBlink = (allowDouble = false) => {
    const now = performance.now()
    if (!blinkState.current.active) {
      blinkState.current.active = true
      blinkState.current.startTime = now
      blinkState.current.doubleQueued = allowDouble && Math.random() < 0.16
    }
  }

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      imageRef.current = img
      setLoaded(true)
    }
    img.src = src
  }, [src])

  useEffect(() => {
    let timeoutId
    const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const scheduleNext = () => {
      timeoutId = window.setTimeout(
        () => {
          if (autoBlinkRef.current && !reducedMotion) startBlink(true)
          scheduleNext()
        },
        2600 + Math.random() * 2600,
      )
    }
    const initialId = window.setTimeout(() => {
      if (autoBlinkRef.current && !reducedMotion) startBlink(false)
      scheduleNext()
    }, 1100)
    return () => {
      window.clearTimeout(initialId)
      window.clearTimeout(timeoutId)
    }
  }, [])

  useEffect(() => {
    if (!loaded) return
    const canvas = canvasRef.current
    const img = imageRef.current
    if (!canvas || !img) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = IMG_W * dpr
    canvas.height = IMG_H * dpr
    const ctx = canvas.getContext('2d')
    let rafId

    const render = (now) => {
      const bs = blinkState.current
      if (bs.active) {
        const elapsed = now - bs.startTime
        const closeDur = 85
        const holdDur = 26
        const openDur = 140
        const total = closeDur + holdDur + openDur
        if (elapsed < closeDur) {
          const t = elapsed / closeDur
          bs.value = t * t
        } else if (elapsed < closeDur + holdDur) {
          bs.value = 1
        } else if (elapsed < total) {
          const t = (elapsed - closeDur - holdDur) / openDur
          bs.value = Math.pow(1 - t, 2.1)
        } else {
          bs.value = 0
          if (bs.doubleQueued) {
            bs.doubleQueued = false
            bs.startTime = now + 85
          } else {
            bs.active = false
          }
        }
      }

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, IMG_W, IMG_H)
      ctx.drawImage(img, 0, 0, IMG_W, IMG_H)
      if (bs.value > 0.004) {
        drawNaturalBlinkLid(ctx, LEFT_LID, bs.value)
        drawNaturalBlinkLid(ctx, RIGHT_LID, bs.value)
      }
      ctx.restore()
      rafId = window.requestAnimationFrame(render)
    }
    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [loaded])

  return (
    <canvas
      ref={canvasRef}
      onClick={() => startBlink(false)}
      className={`h-full w-full cursor-pointer object-cover ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  )
}
