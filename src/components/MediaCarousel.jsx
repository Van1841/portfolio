import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const DEV = import.meta.env.DEV

/** YouTube demo: shows thumbnail first, then embeds player on click. */
function YouTube({ id, active }) {
  const [play, setPlay] = useState(false)
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`)

  useEffect(() => {
    if (!active) setPlay(false)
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
        referrerPolicy="no-referrer"
        onError={() => setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}
        className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
      />
      <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#f5c3a4] text-[#181326] shadow-[0_0_50px_8px_rgba(245,195,164,0.45)] transition group-hover:scale-110">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span className="absolute bottom-3 left-4 text-xs text-white/85">Watch demo</span>
    </button>
  )
}

function Card({ item, active, wide, onFail, thumb = false }) {
  const [failed, setFailed] = useState(false)
  const vid = useRef(null)

  useEffect(() => {
    const v = vid.current
    if (!v) return
    if (active && !thumb) v.play().catch(() => {})
    else v.pause()
  }, [active, thumb])

  const fail = () => {
    setFailed(true)
    onFail?.()
  }

  if (item.type === 'youtube') return <YouTube id={item.id} active={active} />

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#c7b1f8]/30 via-[#f3a8c8]/20 to-[#f5c3a4]/25 p-3 text-center">
        <div className="text-lg text-[var(--fg-subtle)]">{item.type === 'video' ? '▶' : '＋'}</div>
        {DEV && !thumb && <span className="font-mono text-[10px] text-[var(--accent-warm)]">public{item.src}</span>}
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
        preload={active || thumb ? 'metadata' : 'none'}
        onError={fail}
        className={`h-full w-full ${wide ? 'object-contain' : 'object-cover object-top'}`}
      />
    )
  }
  if (wide) {
    return <img src={item.src} alt={item.caption || ''} draggable={false} referrerPolicy="no-referrer" onError={fail} className="relative h-full w-full object-contain" />
  }
  return <img src={item.src} alt={item.caption || ''} draggable={false} referrerPolicy="no-referrer" onError={fail} className="h-full w-full object-cover object-[50%_22%]" />
}

const CHARM_NOTES = [
  'golden hour',
  'code & chai',
  'favorite frame',
  'in motion',
  'late night build',
  'sunlit mood',
  'little joys',
]

/**
 * Unique Pinterest-dreamy Botanical Arch Portrait Gallery draped with warm twinkling
 * fairy lights and an interactive clothesline of swaying miniature hanging photo charms.
 */
function FairyArchGallery({ items, autoplay = true, fallback = null, className = '' }) {
  const [failed, setFailed] = useState({})
  const list = items.map((m, k) => ({ m, k })).filter(({ k }) => DEV || !failed[k])
  const n = list.length
  const [activeIdx, setActiveIdx] = useState(0)
  const [playing, setPlaying] = useState(autoplay)
  const [hoverPaused, setHoverPaused] = useState(false)
  const [shutterKey, setShutterKey] = useState(0)

  useEffect(() => {
    if (n > 0 && activeIdx >= n) setActiveIdx(0)
  }, [n, activeIdx])

  useEffect(() => {
    if (!playing || hoverPaused || n < 2) return
    const t = setInterval(() => {
      setActiveIdx((v) => (v + 1) % n)
      setShutterKey((s) => s + 1)
    }, 4500)
    return () => clearInterval(t)
  }, [playing, hoverPaused, n])

  if (n === 0) return fallback

  const cur = Math.min(activeIdx, n - 1)
  const activeEntry = list[cur]
  const pick = (next) => {
    const wrapped = (next + n) % n
    if (wrapped === cur) return
    setActiveIdx(wrapped)
    setShutterKey((s) => s + 1)
  }

  return (
    <div
      className={`relative mx-auto flex w-full max-w-[590px] flex-col items-center select-none md:ml-auto md:mr-0 ${className}`}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
    >
      {/* Draped fairy-light arch stage */}
      <div className="relative flex w-full flex-col items-center pt-7">
        {/* Cute double-hairline botanical ARCH window holding the hero photo */}
        <div className="relative w-[min(90vw,410px)] sm:w-[440px] lg:w-[476px]">
          {/* Delicate curved SVG wire + glowing twinkling fairy lights hugging the arch top */}
          <svg
            viewBox="0 0 360 190"
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 left-1/2 z-20 w-[109%] -translate-x-1/2 overflow-visible"
          >
            <path
              d="M 10 158 C 12 42, 92 6, 180 6 C 268 6, 348 42, 350 158"
              fill="none"
              stroke="var(--line-strong)"
              strokeWidth="1.25"
            />
            {[
              { x: 14, y: 122, c: '#ffd99e', d: 0 },
              { x: 46, y: 66, c: '#ffbad6', d: 0.45 },
              { x: 102, y: 26, c: '#fff0c8', d: 0.9 },
              { x: 180, y: 8, c: '#d8c2ff', d: 1.3 },
              { x: 258, y: 26, c: '#ffd99e', d: 0.25 },
              { x: 314, y: 66, c: '#ffbad6', d: 1.1 },
              { x: 346, y: 122, c: '#fff0c8', d: 0.65 },
            ].map((b, idx) => (
              <g key={idx}>
                <motion.circle
                  cx={b.x}
                  cy={b.y}
                  r="11"
                  fill={b.c}
                  animate={{ opacity: [0.16, 0.5, 0.16], scale: [0.85, 1.2, 0.85] }}
                  transition={{ duration: 2.6 + (idx % 3) * 0.55, repeat: Infinity, delay: b.d, ease: 'easeInOut' }}
                />
                <circle cx={b.x} cy={b.y} r="3.6" fill="#fffaf0" />
                <circle cx={b.x} cy={b.y} r="2.3" fill={b.c} />
              </g>
            ))}
          </svg>

          {/* Outer delicate offset arch halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-t-[999px] rounded-b-[38px] border border-[var(--line-strong)] opacity-60"
          />

          <div
            onClick={() => n > 1 && pick(cur + 1)}
            data-cursor="Next"
            className="relative aspect-[4/4.35] w-full cursor-pointer overflow-hidden rounded-t-[999px] rounded-b-[30px] border border-[var(--line-strong)] bg-[#140e22] shadow-[0_34px_82px_-28px_rgba(32,12,42,0.55)]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeEntry.k}
                initial={{ opacity: 0.2, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.2, scale: 0.98 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <Card
                  item={activeEntry.m}
                  active
                  wide={false}
                  onFail={() => setFailed((f) => ({ ...f, [activeEntry.k]: true }))}
                />
              </motion.div>
            </AnimatePresence>

            {/* Subtle soft camera-flash shimmer when switching frames */}
            {shutterKey > 0 && (
              <motion.div
                key={shutterKey}
                aria-hidden="true"
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.42, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-0 bg-[#fff5eb]"
              />
            )}

            {/* Soft glass edge sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,0.14) 0%, transparent 34%, transparent 72%, rgba(16,8,28,0.34) 100%)',
              }}
            />

            {/* Tiny video badge when reel clip is playing */}
            {activeEntry.m.type === 'video' && (
              <span className="absolute right-5 top-10 rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-white/95 backdrop-blur-sm">
                Reel
              </span>
            )}

            {/* Bottom whisper caption */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/58 via-black/16 to-transparent px-6 pb-5 pt-14">
              <span className="font-hand text-[28px] leading-none text-[#fff7f0] drop-shadow">
                {activeEntry.m.caption || CHARM_NOTES[activeEntry.k % CHARM_NOTES.length]}
              </span>
              <span className="font-mono text-[10.5px] tracking-[0.14em] text-white/85">
                {String(cur + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Cute floating sticker stamp tucked playfully beside the arch */}
          <motion.button
            type="button"
            onClick={() => pick(cur + 1)}
            whileTap={{ scale: 0.9, rotate: -10 }}
            whileHover={{ scale: 1.08, rotate: 6 }}
            aria-label="Snap next photo"
            title="Next photo"
            className="glass absolute -bottom-3 -right-3 z-30 flex h-13 w-13 items-center justify-center rounded-full text-lg shadow-lg transition-colors hover:border-[var(--accent-warm)]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-[var(--fg)]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
          </motion.button>

          {/* Subtle play/pause chip tucked softly bottom-left edge */}
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            title={playing ? 'Pause' : 'Play'}
            className="glass absolute -left-3 bottom-7 z-30 flex h-10 w-10 items-center justify-center rounded-full text-[10px] text-[var(--fg-muted)] shadow-md transition hover:scale-105 hover:text-[var(--fg)]"
          >
            {playing ? '❚❚' : '▶'}
          </button>
        </div>
      </div>

      {/* Hanging Clothesline of swaying mini photo charms clipped with cute gold pins */}
      <div className="relative mt-6 w-full max-w-[560px] px-1">
        {/* Curved clothesline string SVG */}
        <svg viewBox="0 0 420 28" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-8 w-full overflow-visible">
          <path d="M 4 5 Q 210 28 416 5" fill="none" stroke="var(--line-strong)" strokeWidth="1.25" />
        </svg>

        <div className="relative flex items-start justify-center gap-2.5 pt-2 sm:gap-3">
          {list.map(({ m, k }, idx) => {
            const isAct = idx === cur
            const norm = n > 1 ? (idx / (n - 1)) * 2 - 1 : 0 // -1 .. 1
            const sag = Math.round((1 - norm * norm) * 12) // follows the curved wire!
            const restTilt = norm * -6 + (idx % 2 === 0 ? -1.5 : 1.5)
            return (
              <motion.button
                key={k}
                type="button"
                onClick={() => pick(idx)}
                style={{ marginTop: `${sag}px`, transformOrigin: '50% -4px' }}
                initial={false}
                animate={{
                  rotate: isAct ? 0 : restTilt,
                  scale: isAct ? 1.12 : 0.96,
                  y: isAct ? -2 : 0,
                }}
                whileHover={{
                  rotate: [restTilt, -restTilt * 0.9 - 4, restTilt * 0.5 + 3, 0],
                  scale: 1.14,
                  transition: { duration: 0.75, ease: 'easeInOut' },
                }}
                data-cursor={`#${idx + 1}`}
                aria-label={`View photo ${idx + 1}`}
                aria-pressed={isAct}
                className={`group relative flex flex-col items-center focus:outline-none ${isAct ? 'z-20' : 'z-10'}`}
              >
                {/* Tiny wooden/brass clothespin clip */}
                <span
                  aria-hidden="true"
                  className={`-mb-1.5 z-10 h-3.5 w-2 rounded-[1px] shadow-sm transition-colors ${
                    isAct
                      ? 'bg-[var(--accent-warm)]'
                      : 'bg-[#d8b08a]'
                  }`}
                />
                {/* Mini hanging Polaroid print */}
                <span
                  className={`block w-13 overflow-hidden rounded-[5px] bg-[#fffcf8] p-0.5 pb-2 shadow-md ring-1 transition-all sm:w-14 lg:w-[66px] ${
                    isAct
                      ? 'ring-[var(--accent-warm)] shadow-[0_12px_24px_-8px_rgba(232,126,90,0.68)]'
                      : 'ring-black/10 opacity-78 group-hover:opacity-100'
                  }`}
                >
                  <span className="block aspect-square w-full overflow-hidden rounded-[2px] bg-[#1a1426]">
                    <Card
                      item={m}
                      active={false}
                      thumb
                      wide={false}
                      onFail={() => setFailed((f) => ({ ...f, [k]: true }))}
                    />
                  </span>
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/**
 * Dual-mode media viewer:
 * - `monitor` = dreamy Fairy-Light Arch Gallery + swaying hanging photo charms for Hero
 * - default (`wide`) = smooth 3D coverflow carousel for Project modals
 */
export default function MediaCarousel({ items, autoplay = true, wide = false, monitor = false, fallback = null, className = '' }) {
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
    if (monitor || !autoplay || paused || n < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % n), 4200)
    return () => clearInterval(t)
  }, [monitor, autoplay, paused, n])

  if (monitor) return <FairyArchGallery items={items} autoplay={autoplay} fallback={fallback} className={className} />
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
              transition={{ type: 'spring', stiffness: 60, damping: 17, mass: 1.1 }}
              style={{ zIndex: 10 - a, pointerEvents: a > 2 ? 'none' : 'auto', translate: '-50% -50%', willChange: 'transform, opacity' }}
              className={`absolute left-1/2 top-1/2 overflow-hidden rounded-3xl border border-white/15 bg-black/60 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] ${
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

      {list[cur]?.m.caption && <p className="mt-2 text-center text-sm text-[var(--fg-muted)]">{list[cur].m.caption}</p>}
    </div>
  )
}
