import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { profile } from '../data'
import { useVoice } from '../lib/VoiceContext'

// Same Web3Forms key the old form used — messages are delivered to the email you register there.
const KEY = import.meta.env.VITE_WEB3FORMS_KEY
// Optional: a free Gemini key (aistudio.google.com/apikey) gives real, context-aware replies.
// Without it, the chat falls back to a small set of canned casual replies.
const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_MODEL = 'gemini-2.0-flash'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Chrome/Edge expose this; Safari/Firefox mostly don't — the mic button degrades gracefully when absent.
const SpeechRecognitionCtor =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

// Two short synthesised blips (not a ripped Apple sound) — rising for sent, falling for received.
let actx
function beep({ freq, glideTo, dur = 0.09, gain = 0.16 }) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)()
    if (actx.state === 'suspended') actx.resume()
    const o = actx.createOscillator()
    const g = actx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(freq, actx.currentTime)
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, actx.currentTime + dur)
    g.gain.setValueAtTime(gain, actx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur)
    o.connect(g).connect(actx.destination)
    o.start()
    o.stop(actx.currentTime + dur)
  } catch {
    /* audio blocked (autoplay policy) — silently skip, the UI still works */
  }
}
const sendPop = () => beep({ freq: 1180, glideTo: 1500, dur: 0.08 })
const receivePop = () => beep({ freq: 680, glideTo: 480, dur: 0.11 })

const timeNow = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

const GREETING = ['heyy 👋', "what's on your mind? ideas, roles, random compliments — I'm here for all of it 😌"]

const AUTOREPLIES = [
  "Got it — thanks for reaching out! I'll reply soon 😊",
  "Love that — just landed in my inbox, I'll get back to you shortly!",
  "Noted! That's heading straight to my inbox now.",
]

// Fallback replies when there's no Gemini key, or the call fails — kept varied so it doesn't repeat back to back.
const CASUAL_REPLIES = [
  'haha love this 😄',
  'ooh tell me more!',
  'okay noted 👀',
  "that's so sweet, thank you!",
  'interesting — go on!',
  "I'm listening 🙂",
]
const ASK_EMAIL_FALLBACK = "loving this — what's a good email for you? so it actually lands in my inbox 📬"
const IMAGE_REPLIES = ['ooh nice pic! 📸', 'love this one 😍', "that's a great shot!", 'omg this made me smile 😊']

function pickReply(pool, avoid) {
  const options = pool.filter((r) => r !== avoid)
  return options[Math.floor(Math.random() * options.length)] ?? pool[0]
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// Calls Gemini with the chat so far (text and, optionally, an attached photo); throws on any
// failure so the caller can fall back cleanly.
async function askGemini(historyWithLatest, shouldAskEmail) {
  const contents = historyWithLatest.map((m) => {
    const parts = []
    if (m.text) parts.push({ text: m.text })
    if (m.imageBase64) parts.push({ inlineData: { mimeType: m.imageMime || 'image/jpeg', data: m.imageBase64 } })
    return { role: m.from === 'me' ? 'user' : 'model', parts }
  })
  const systemInstruction = {
    parts: [
      {
        text:
          "You are Vanshika, replying casually in your own portfolio's contact-chat widget (an iMessage-style box). " +
          'Keep every reply SHORT — one short sentence, under ~20 words, like a real person texting, not a support bot. ' +
          'Never say you are an AI or a language model, and never break character.' +
          (shouldAskEmail
            ? " The visitor hasn't shared an email yet — naturally work in asking for it this one time, casually, so their message can actually reach your inbox."
            : ''),
      },
    ],
  }
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, systemInstruction, generationConfig: { maxOutputTokens: 60, temperature: 0.9 } }),
    },
  )
  const data = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
  if (!text) throw new Error('empty Gemini response')
  return text
}

/**
 * A real iMessage look-alike: one box to type in. Plain text just chats.
 * The moment what you type is a full, valid email address, it's recognised
 * automatically (blue while you finish it, red if it's broken) and sending it
 * delivers the whole conversation so far to that address — no separate form.
 */
export default function ContactChat() {
  const { playingId, stopIf } = useVoice()
  const [thread, setThread] = useState(() => GREETING.map((text) => ({ from: 'them', text })))
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [typing, setTyping] = useState(false)
  const [recording, setRecording] = useState(false)
  const sentUpto = useRef(0) // how many of her own messages are already emailed
  const askedForEmail = useRef(false)
  const lastCasual = useRef(null)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const recognitionRef = useRef(null)
  const baseDraftRef = useRef('')
  const fileInputRef = useRef(null)
  const [avatarLanded, setAvatarLanded] = useState(false)

  useEffect(() => {
    const onLand = (e) => setAvatarLanded(!!e.detail)
    window.addEventListener('avatar-landed', onLand)
    return () => window.removeEventListener('avatar-landed', onLand)
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [thread, sending, typing])

  useEffect(() => () => recognitionRef.current?.stop(), [])

  const toggleRecording = () => {
    if (!SpeechRecognitionCtor) return
    if (recording) {
      recognitionRef.current?.stop()
      return
    }
    const recognition = new SpeechRecognitionCtor()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true
    baseDraftRef.current = draft ? `${draft} ` : ''
    let finalTranscript = ''

    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript
        if (event.results[i].isFinal) finalTranscript += `${text} `
        else interim += text
      }
      setDraft(`${baseDraftRef.current}${finalTranscript}${interim}`)
    }
    recognition.onerror = () => setRecording(false)
    recognition.onend = () => setRecording(false)

    recognitionRef.current = recognition
    setRecording(true)
    recognition.start()
  }

  // the chat's own sounds must never play under the voice narration for this section
  const chime = (fn) => {
    if (playingId === 'contact') stopIf('contact')
    fn()
  }

  const pushMsg = (msg) => setThread((t) => [...t, msg])
  const push = (from, text) => pushMsg({ from, text })

  const mineCount = thread.filter((m) => m.from === 'me').length
  const lastIsMine = thread[thread.length - 1]?.from === 'me'
  const delivered = lastIsMine && !sending && sentUpto.current >= mineCount

  const looksLikeEmail = draft.includes('@')
  const draftIsValidEmail = EMAIL_RE.test(draft.trim())

  const deliver = async (email, transcript, images = []) => {
    setSending(true)
    let ok = true
    if (!KEY) {
      const note = images.length
        ? `\n\n(sent ${images.length} photo${images.length > 1 ? 's' : ''} too — your email app can't attach them for me automatically, so please drag them in before sending)`
        : ''
      const body = encodeURIComponent(`${transcript}${note}\n\n— ${email}`)
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Portfolio message')}&body=${body}`
    } else {
      try {
        if (transcript || images.length === 0) {
          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              access_key: KEY,
              subject: 'Portfolio message',
              from_name: 'Portfolio chat',
              name: email,
              email,
              message: transcript || '(no message — just says hi!)',
            }),
          })
          const data = await res.json()
          ok = ok && !!data.success
        }
        for (const file of images) {
          const fd = new FormData()
          fd.append('access_key', KEY)
          fd.append('subject', 'Portfolio message (photo)')
          fd.append('from_name', 'Portfolio chat')
          fd.append('name', email)
          fd.append('email', email)
          fd.append('message', 'Sent a photo from the portfolio chat.')
          fd.append('attachment', file, file.name || 'photo.jpg')
          const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd })
          const data = await res.json()
          ok = ok && !!data.success
        }
      } catch {
        ok = false
      }
    }

    setTimeout(() => {
      chime(receivePop)
      push(
        'them',
        ok
          ? `✓ Sent! ${AUTOREPLIES[Math.floor(Math.random() * AUTOREPLIES.length)]}`
          : `Hmm, that didn't send. Mind emailing me directly at ${profile.email}?`,
      )
      setSending(false)
    }, 600)
  }

  const handleImagePick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !file.type.startsWith('image/')) return
    if (file.size > 8 * 1024 * 1024) {
      push('them', "that photo's a bit big (over 8MB) — got a smaller one?")
      return
    }

    const imageEntry = { from: 'me', kind: 'image', text: 'sent a photo', image: URL.createObjectURL(file), file }
    chime(sendPop)
    pushMsg(imageEntry)
    setTyping(true)

    const shouldAskEmail = sentUpto.current === 0 && !askedForEmail.current && mineCount + 1 >= 2
    if (shouldAskEmail) askedForEmail.current = true

    const minDelay = new Promise((r) => setTimeout(r, 500))
    ;(async () => {
      let reply = null
      if (GEMINI_KEY) {
        try {
          const imageBase64 = await fileToBase64(file)
          reply = await askGemini([...thread, { ...imageEntry, imageBase64, imageMime: file.type }], shouldAskEmail)
        } catch {
          reply = null
        }
      }
      if (!reply) {
        reply = shouldAskEmail ? ASK_EMAIL_FALLBACK : pickReply(IMAGE_REPLIES, lastCasual.current)
        lastCasual.current = reply
      }
      await minDelay
      setTyping(false)
      chime(receivePop)
      push('them', reply)
    })()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const val = draft.trim()
    if (!val || sending) return

    if (EMAIL_RE.test(val)) {
      // it's a real email address — deliver everything typed (and any photos sent) so far to it
      const unsent = thread.filter((m) => m.from === 'me').slice(sentUpto.current)
      const transcript = unsent
        .filter((m) => m.kind !== 'image')
        .map((m) => m.text)
        .join('\n')
      const images = unsent.filter((m) => m.kind === 'image').map((m) => m.file)
      sentUpto.current = mineCount + 1
      chime(sendPop)
      push('me', val)
      setDraft('')
      deliver(val, transcript, images)
    } else {
      chime(sendPop)
      const snapshot = [...thread, { from: 'me', text: val }]
      push('me', val)
      setDraft('')
      setTyping(true)

      // nudge for an email once there's been a bit of back-and-forth and none has been given yet
      const shouldAskEmail = sentUpto.current === 0 && !askedForEmail.current && mineCount + 1 >= 2
      if (shouldAskEmail) askedForEmail.current = true

      const minDelay = new Promise((r) => setTimeout(r, 500))
      ;(async () => {
        let reply = null
        if (GEMINI_KEY) {
          try {
            reply = await askGemini(snapshot, shouldAskEmail)
          } catch {
            reply = null
          }
        }
        if (!reply) {
          reply = shouldAskEmail ? ASK_EMAIL_FALLBACK : pickReply(CASUAL_REPLIES, lastCasual.current)
          lastCasual.current = reply
        }
        await minDelay
        setTyping(false)
        chime(receivePop)
        push('them', reply)
      })()
    }
  }

  return (
    <div className="relative mx-auto flex h-[620px] w-full max-w-[360px] flex-col overflow-hidden rounded-[32px] border border-[var(--line)] bg-white shadow-[0_28px_70px_-28px_rgba(42,30,62,0.28)]">
      <a
        href={`mailto:${profile.email}`}
        className="flex flex-col items-center justify-center gap-0.5 border-b border-black/10 px-5 pb-3 pt-4 transition hover:bg-black/[0.02]"
      >
        <div id="contact-avatar-anchor" className="relative h-10 w-10 overflow-hidden rounded-full bg-gradient-to-br from-peach to-lilac">
          <motion.img
            src="/avatar.png"
            alt=""
            initial={false}
            animate={{ opacity: avatarLanded ? 1 : 0, scale: avatarLanded ? 1 : 0.6 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex items-center gap-1 text-[13px] font-medium text-black/90">
          Vanshika
          <svg width="7" height="12" viewBox="0 0 7 12" fill="none" className="mt-px opacity-35">
            <path d="M1 1l5 5-5 5" stroke="#000" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </a>

      <div ref={scrollRef} className="flex-1 space-y-1.5 overflow-y-auto px-4 py-4">
        <div className="pb-2 text-center text-[11px] font-medium text-black/35">Today {timeNow()}</div>
        <AnimatePresence initial={false}>
          {thread.map((m, i) => {
            const grouped = thread[i - 1]?.from === m.from
            const isLast = i === thread.length - 1
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className={`flex flex-col ${m.from === 'me' ? 'items-end' : 'items-start'} ${grouped ? 'mt-0.5' : 'mt-2'}`}
              >
                {m.kind === 'image' ? (
                  <img
                    src={m.image}
                    alt="Sent"
                    className={`max-w-[65%] rounded-[18px] object-cover ${m.from === 'me' ? 'rounded-br-[5px]' : 'rounded-bl-[5px]'}`}
                  />
                ) : (
                  <div
                    className={`max-w-[75%] px-[14px] py-[9px] text-[15px] leading-[1.35] ${
                      m.from === 'me'
                        ? 'rounded-[18px] rounded-br-[5px] bg-[#0b84ff] text-white'
                        : 'rounded-[18px] rounded-bl-[5px] bg-[#e9e9eb] text-black'
                    }`}
                  >
                    {m.text}
                  </div>
                )}
                {isLast && m.from === 'me' && (sending || delivered) && (
                  <div className="mr-1 mt-1 text-[11px] text-black/35">{sending ? 'Sending…' : 'Delivered'}</div>
                )}
              </motion.div>
            )
          })}
          {typing && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mt-2 flex justify-start"
            >
              <div className="flex items-center gap-1 rounded-[18px] rounded-bl-[5px] bg-[#e9e9eb] px-[14px] py-[11px]">
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="h-[6px] w-[6px] rounded-full bg-black/40"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-black/10 px-3 py-2.5">
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
        <button
          type="button"
          aria-label="Attach a photo"
          title="Send a photo"
          onClick={() => fileInputRef.current?.click()}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#0b84ff]/80 transition hover:bg-black/5"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="12" cy="12" r="10.5" />
            <path d="M12 7.5v9M7.5 12h9" strokeLinecap="round" />
          </svg>
        </button>
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={recording ? 'Listening…' : 'iMessage'}
          className={`flex-1 rounded-full border bg-white px-4 py-[7px] text-[15px] outline-none placeholder:text-black/35 ${
            recording
              ? 'border-[#ff3b30]/50 text-black'
              : !looksLikeEmail
                ? 'border-black/15 text-black focus:border-black/30'
                : draftIsValidEmail
                  ? 'border-[#0b84ff]/50 text-[#0b84ff]'
                  : 'border-[#ff3b30]/50 text-[#ff3b30]'
          }`}
        />
        {draft.trim() && !recording ? (
          <button
            type="submit"
            aria-label="Send"
            disabled={sending}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0b84ff] text-white disabled:opacity-40"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleRecording}
            aria-label={recording ? 'Stop recording' : 'Speak your message'}
            title={
              SpeechRecognitionCtor
                ? recording
                  ? 'Tap to stop — review the text, then hit send'
                  : 'Tap to speak — it gets turned into text here'
                : "Your browser doesn't support voice input — try Chrome or Edge"
            }
            className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
              recording ? 'bg-[#ff3b30] text-white' : 'text-black/40 hover:bg-black/5'
            } ${!SpeechRecognitionCtor ? 'cursor-not-allowed opacity-40' : ''}`}
          >
            {recording && (
              <motion.span
                className="absolute inset-0 rounded-full bg-[#ff3b30]"
                animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="relative">
              <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4" />
            </svg>
          </button>
        )}
      </form>
    </div>
  )
}
