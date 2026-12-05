import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { voice } from '../data'

const VoiceCtx = createContext(null)
export const useVoice = () => useContext(VoiceCtx)

export function VoiceProvider({ children }) {
  const [enabled, setEnabledState] = useState(false)
  const [playingId, setPlayingId] = useState(null)
  const [caption, setCaption] = useState('')

  const audioRef = useRef(null)
  const currentId = useRef(null)
  const enabledRef = useRef(false)
  const played = useRef(new Set())

  const stop = useCallback(() => {
    const a = audioRef.current
    audioRef.current = null
    currentId.current = null
    setPlayingId(null)
    setCaption('')
    if (!a) return
    // quick fade-out so cuts never feel harsh
    let v = a.volume
    const t = setInterval(() => {
      v -= 0.12
      if (v <= 0) {
        clearInterval(t)
        a.pause()
      } else {
        a.volume = v
      }
    }, 40)
  }, [])

  const stopIf = useCallback(
    (id) => {
      if (currentId.current === id) stop()
    },
    [stop],
  )

  const play = useCallback(
    (id, text, { force = false } = {}) => {
      if (!enabledRef.current) return
      if (!force && played.current.has(id)) return
      played.current.add(id)
      stop()
      // accept any common audio format: drop hero.mp3, hero.m4a, hero.aac, hero.wav or hero.ogg
      const a = document.createElement('audio')
      a.preload = 'auto'
      const exts = ['mp3', 'm4a', 'aac', 'wav', 'ogg']
      exts.forEach((ext, k) => {
        const src = document.createElement('source')
        src.src = `/audio/${id}.${ext}`
        // an error on the last source means none of the formats exist
        if (k === exts.length - 1) src.addEventListener('error', () => a.dispatchEvent(new Event('error')))
        a.appendChild(src)
      })
      audioRef.current = a
      currentId.current = id
      a.addEventListener('playing', () => {
        if (audioRef.current === a) {
          setPlayingId(id)
          setCaption(text || '')
        }
      })
      a.addEventListener('ended', () => {
        if (audioRef.current === a) {
          audioRef.current = null
          currentId.current = null
          setPlayingId(null)
          setCaption('')
        }
      })
      a.addEventListener('error', () => {
        // no recording for this section yet — stay silent
        if (audioRef.current === a) {
          audioRef.current = null
          currentId.current = null
        }
      })
      a.play().catch(() => {})
    },
    [stop],
  )

  const setEnabled = useCallback(
    (v) => {
      enabledRef.current = v
      setEnabledState(v)
      try {
        localStorage.setItem('voice-enabled', v ? '1' : '0')
      } catch {}
      if (!v) stop()
    },
    [stop],
  )

  const value = useMemo(
    () => ({ enabled, setEnabled, play, stop, stopIf, playingId, caption }),
    [enabled, setEnabled, play, stop, stopIf, playingId, caption],
  )

  return <VoiceCtx.Provider value={value}>{children}</VoiceCtx.Provider>
}

/** Attach to a <section>: plays that section's clip when it crosses the middle of the screen. */
export function useVoiceSection(id) {
  const ref = useRef(null)
  const { play, stopIf } = useVoice()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) play(id, voice[id])
        else stopIf(id)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [id, play, stopIf])

  return ref
}
