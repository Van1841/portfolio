import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'

const DEV = import.meta.env.DEV

/** YouTube demo: shows the thumbnail first, then plays right here on the page when clicked. */
function YouTube({ id, active }) {
  const [play, setPlay] = useState(false)
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`)

  useEffect(() => {
    if (!active) setPlay(false) // stop the video when you swipe away
  }, [active])

  if (play) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
        title="Demo video"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="h-full w-full border-0 bg-black"
      />
    )
  }
  return (
    <button
      type="button"
      onClick={() => setPlay(true)}
      data-cursor="Play"
      aria-label="Play demo video"
      className="group relative flex h-full w-full items-center justify-center bg-black"
    >
      <img
        src={thumb}
        alt=""
        draggable={false}
        onError={() => setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}
        className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
      />
      <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-peach text-ink shadow-[0_0_50px_8px_rgba(255,184,140,0.5)] transition group-hover:scale-110">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span className="absolute bottom-3 left-4 text-xs text-white/80">Watch the demo</span>
    </button>
  )
}

/** One card. Image, video or YouTube. Reports a missing file so the carousel can skip it. */
function Card({ item, active, wide, onFail }) {
  const [failed, setFailed] = useState(false)
  const vid = useRef(null)

  useEffect(() => {
    const v = vid.current
    if (!v) return
    if (active) v.play().catch(() => {})
    else v.pause()
  }, [active])

  const fail = () => {
    setFailed(true)
    onFail?.()
  }

  if (item.type === 'youtube') return <YouTube id={item.id} active={active} />

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-lilac/30 via-rose/20 to-peach/25 p-6 text-center">
        <div className="text-3xl text-white/40">{item.type === 'video' ? '▶' : '＋'}</div>
        {DEV && (
          <div className="text-xs text-white/60">
            Add your {item.type === 'video' ? 'video' : 'photo'}
            <br />
            <span className="text-peach">public{item.src}</span>
          </div>
        )}
      </div>
    )
  }
  if (item.type === 'video') {
    return (
      <video
        ref={vid}
        src={item.src}
        muted
        loop
        playsInline
        preload="metadata"
        onError={fail}
        className={`h-full w-full ${wide ? 'object-contain' : 'object-cover'}`}
      />
    )
  }
  if (wide) {
    // screenshots keep their full shape; a blurred copy fills the sides
    return (
      <>
        <img src={item.src} alt="" aria-hidden draggable={false} className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-2xl" />
        <img src={item.src} alt={item.caption || ''} draggable={false} onError={fail} className="relative h-full w-full object-contain" />
      </>
    )
  }
  return <img src={item.src} alt={item.caption || ''} draggable={false} onError={fail} className="h-full w-full object-cover" />
}

/**
 * 3D coverflow carousel for photos, videos and YouTube demos. Drag, swipe, click the cards on either side, or let it autoplay.
 * items: [{ type: 'image' | 'video' | 'youtube', src?: '/media/1.jpg', id?: 'YouTubeId', caption?: string }]
 * Files that don't exist are skipped on the live site (and shown as "add your file" while developing).
 */
export default function MediaCarousel({ items, autoplay = true, wide = false, fallback = null, className = '' }) {
  const [failed, setFailed] = useState({})
  const list = items.map((m, k) => ({ m, k })).filter(({ k }) => DEV || !failed[k])
  const n = list.length
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const dragging = useRef(false)

  useEffect(() => {
    if (n > 0 && i >= n) setI(0)
  }, [n, i])

  useEffect(() => {
    if (!autoplay || paused || n < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % n), 4200)
    return () => clearInterval(t)
  }, [autoplay, paused, n])

  if (n === 0) return fallback

  const cur = Math.min(i, n - 1)
  const go = (d) => setI((v) => (v + d + n) % n)
  const offset = (idx) => {
    let d = idx - cur
    if (d > n / 2) d -= n
    if (d < -n / 2) d += n
    return d
  }

  return (
    <div
      className={`relative w-full overflow-hidden py-2 ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        drag="x"
        dragSnapToOrigin
        dragElastic={0.15}
        onDragStart={() => {
          dragging.current = true
        }}
        onDragEnd={(_, info) => {
          setTimeout(() => {
            dragging.current = false
          }, 60)
          if (info.offset.x < -50) go(1)
          else if (info.offset.x > 50) go(-1)
        }}
        className={`relative mx-auto w-full touch-pan-y select-none ${
          wide ? 'aspect-video max-h-[460px] md:aspect-auto md:h-[min(50vh,460px)]' : 'h-[min(54vh,470px)]'
        }`}
        style={{ perspective: 1400 }}
        data-cursor="Drag"
      >
        {list.map(({ m, k }, idx) => {
          const d = offset(idx)
          const a = Math.abs(d)
          const isYT = m.type === 'youtube'
          return (
            <motion.div
              key={k}
              onClick={() => !dragging.current && d !== 0 && setI(idx)}
              data-cursor={d > 0 ? 'Next' : d < 0 ? 'Prev' : undefined}
              animate={{
                x: `${d * (wide ? 56 : 50)}%`,
                scale: 1 - a * 0.17,
                rotateY: -d * 30,
                opacity: a > 2 ? 0 : 1 - a * 0.3,
              }}
              transition={{ type: 'spring', stiffness: 130, damping: 20 }}
              style={{ zIndex: 10 - a, pointerEvents: a > 2 ? 'none' : 'auto', translate: '-50% -50%' }}
              className={`absolute left-1/2 top-1/2 overflow-hidden rounded-3xl border border-white/15 bg-black/40 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] ${
                wide ? 'aspect-video h-[88%]' : 'aspect-[4/5] h-[92%]'
              }`}
            >
              <Card item={m} active={d === 0} wide={wide} onFail={() => setFailed((f) => ({ ...f, [k]: true }))} />
              {d === 0 && n > 1 && !isYT && (
                <>
                  <span onClick={() => !dragging.current && go(-1)} data-cursor="Prev" className="absolute inset-y-0 left-0 w-1/2" />
                  <span onClick={() => !dragging.current && go(1)} data-cursor="Next" className="absolute inset-y-0 right-0 w-1/2" />
                </>
              )}
            </motion.div>
          )
        })}
      </motion.div>

      {list[cur]?.m.caption && <p className="mt-2 text-center text-sm text-white/60">{list[cur].m.caption}</p>}
    </div>
  )
}
