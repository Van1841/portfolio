import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue } from 'motion/react'
import { useTheme } from '../lib/ThemeContext'

const TRAIL = 18
const DARK_PALETTE = ['245,195,164', '243,168,200', '199,177,248', '156,224,208']
const LIGHT_PALETTE = ['201,115,79', '184,92,135', '108,86,184', '46,141,119']

/**
 * One cursor: a small dot exactly on the pointer, with a thin comet trail behind it.
 * Over links/buttons the dot swells into a labelled bubble.
 */
export default function Cursor() {
  const { isDark } = useTheme()
  const isDarkRef = useRef(isDark)
  isDarkRef.current = isDark
  const [fine] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  )
  const [hover, setHover] = useState(false)
  const [down, setDown] = useState(false)
  const [label, setLabel] = useState('')
  const [shown, setShown] = useState(false)
  const canvas = useRef(null)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)

  useEffect(() => {
    if (!fine || !canvas.current) return
    document.body.classList.add('has-cursor')

    const cv = canvas.current
    const ctx = cv.getContext('2d')
    const resize = () => {
      // explicit CSS size = viewport, so canvas pixels and mouse pixels are 1:1
      cv.width = window.innerWidth
      cv.height = window.innerHeight
      cv.style.width = window.innerWidth + 'px'
      cv.style.height = window.innerHeight + 'px'
    }
    resize()

    const mouse = { x: -100, y: -100 }
    const pts = Array.from({ length: TRAIL }, () => ({ x: -100, y: -100 }))
    let first = true
    let raf = 0
    let idle = 0

    const wake = () => {
      idle = 0
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const move = (e) => {
      wake()
      mouse.x = e.clientX
      mouse.y = e.clientY
      x.set(e.clientX)
      y.set(e.clientY)
      if (first) {
        pts.forEach((p) => {
          p.x = e.clientX
          p.y = e.clientY
        })
        first = false
      }
      setShown(true)
    }
    const over = (e) => {
      const t = e.target.closest?.('a,button,[data-cursor],input,textarea')
      setHover(!!t)
      setLabel(t?.dataset?.cursor || '')
    }
    const press = () => setDown(true)
    const release = () => setDown(false)
    const leave = () => setShown(false)

    const frame = () => {
      ctx.clearRect(0, 0, cv.width, cv.height)
      const dark = isDarkRef.current
      const palette = dark ? DARK_PALETTE : LIGHT_PALETTE
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      pts[0].x = mouse.x // head is always exactly on the pointer
      pts[0].y = mouse.y
      let moving = 0
      for (let i = 1; i < TRAIL; i++) {
        const dx = pts[i - 1].x - pts[i].x
        const dy = pts[i - 1].y - pts[i].y
        pts[i].x += dx * 0.34
        pts[i].y += dy * 0.34
        moving += Math.abs(dx) + Math.abs(dy)
      }
      for (let i = 0; i < TRAIL - 1; i++) {
        const k = 1 - i / TRAIL
        ctx.strokeStyle = `rgba(${palette[Math.min(palette.length - 1, Math.floor((i / TRAIL) * palette.length))]},${k * (dark ? 0.58 : 0.42)})`
        ctx.lineWidth = 0.8 + k * 3.0
        ctx.beginPath()
        ctx.moveTo(pts[i].x, pts[i].y)
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y)
        ctx.stroke()
      }
      // trail has settled on the pointer: stop drawing until the mouse moves again
      idle = moving < 0.5 ? idle + 1 : 0
      if (idle > 3) {
        ctx.clearRect(0, 0, cv.width, cv.height)
        raf = 0
        return
      }
      raf = requestAnimationFrame(frame)
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', move, { passive: true })
    window.addEventListener('mouseover', over)
    window.addEventListener('mousedown', press)
    window.addEventListener('mouseup', release)
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      document.body.classList.remove('has-cursor')
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', over)
      window.removeEventListener('mousedown', press)
      window.removeEventListener('mouseup', release)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [fine, x, y])

  if (!fine) return null

  const size = hover ? (label ? 58 : 34) : 10
  return (
    <>
      <canvas
        ref={canvas}
        className="pointer-events-none fixed left-0 top-0 z-[249]"
        style={{ opacity: shown ? 1 : 0, transition: 'opacity .2s' }}
      />
      <motion.div style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-[250]">
        <motion.div
          animate={{
            width: size,
            height: size,
            scale: down ? 0.8 : 1,
            opacity: shown ? 1 : 0,
            backgroundColor: hover
              ? isDark ? 'rgba(245,195,164,0.94)' : 'rgba(29,23,42,0.92)'
              : isDark ? 'rgba(241,235,246,0.96)' : 'rgba(29,23,42,0.9)',
            color: isDark ? '#181326' : '#fff7f1',
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          style={{ translate: '-50% -50%' }}
          className="flex items-center justify-center rounded-full font-mono text-[10px] font-medium"
        >
          {hover && label && <span>{label}</span>}
        </motion.div>
      </motion.div>
    </>
  )
}
