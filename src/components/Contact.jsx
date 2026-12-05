import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { profile } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import Chapter from './Chapter'
import HoverText from './HoverText'
import Magnetic from './Magnetic'

// Free key from https://web3forms.com — messages are delivered to the email you register there.
const KEY = import.meta.env.VITE_WEB3FORMS_KEY

const field =
  'w-full border-0 border-b border-white/20 bg-transparent py-4 text-lg text-white outline-none transition placeholder:text-white/30 focus:border-peach'

export default function Contact() {
  const ref = useVoiceSection('contact')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    if (f.get('botcheck')) return // honeypot
    const name = f.get('name')
    const email = f.get('email')
    const message = f.get('message')

    // No key yet → open the visitor's mail app so the message still reaches you.
    if (!KEY) {
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`)
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Portfolio message from ' + name)}&body=${body}`
      return
    }

    setStatus('sending')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: KEY,
          subject: `Portfolio message from ${name}`,
          from_name: 'Portfolio',
          name,
          email,
          message,
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" ref={ref} className="relative px-5 pb-12 pt-12 md:px-10 md:pt-16">
      <Chapter id="contact" num="06" title="Contact" />

      <h2 className="mt-8 font-display text-[clamp(2.6rem,7vw,6.6rem)] font-medium leading-[1] tracking-tight">
        <HoverText>Let's build</HoverText> <br />
        <HoverText gradient>something</HoverText> <HoverText className="stroke-text">great.</HoverText>
      </h2>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-8">
          <p className="max-w-md text-lg text-white/70">
            Got a role, a project, or just an idea? Send a message. It lands straight in my inbox and I'll reply soon.
          </p>
          <div className="space-y-3">
            <Row icon="mail" label="Email" href={`mailto:${profile.email}`} text={profile.email} color="#ffb88c" />
            <Row icon="linkedin" label="LinkedIn" href={profile.linkedin} text="vanshika-bhojani" color="#6db3ff" />
            <Row icon="github" label="GitHub" href={profile.github} text="Van1841" color="#ffffff" />
            <Row icon="leetcode" label="LeetCode" href={profile.leetcode} text="vanshikabhojani" color="#ffa116" />
            <Row icon="resume" label="Resume" href={profile.resume} text="Download PDF" color="#8ef0d0" />
          </div>
          <div className="font-mono text-[11px] tracking-wide text-white/40">{profile.location}</div>
        </div>

        <div className="glass relative overflow-hidden rounded-3xl p-6 md:p-10" style={{ background: 'rgba(22,10,52,0.5)' }}>
          <AnimatePresence mode="wait">
            {status === 'sent' ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[360px] flex-col items-center justify-center gap-5 text-center"
              >
                <motion.svg width="84" height="84" viewBox="0 0 52 52" fill="none">
                  <motion.circle cx="26" cy="26" r="24" stroke="#ffb88c" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
                  <motion.path d="M15 27l8 8 14-16" stroke="#ffb88c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.5 }} />
                </motion.svg>
                <h3 className="font-display text-3xl font-medium">Message sent.</h3>
                <p className="text-white/60">Thanks for reaching out. I'll get back to you soon.</p>
                <button onClick={() => setStatus('idle')} className="font-mono text-xs tracking-widest text-peach underline-offset-4 hover:underline">
                  Send another
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" />
                <input required name="name" placeholder="Your name" className={field} />
                <input required type="email" name="email" placeholder="Your email" className={field} />
                <textarea required name="message" rows={4} placeholder="Tell me about your idea…" className={`${field} resize-none`} />

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <Magnetic>
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      data-cursor="Send"
                      className="btn-sweep rounded-full bg-peach px-8 py-4 text-sm text-ink disabled:opacity-60"
                    >
                      {status === 'sending' ? 'Sending…' : 'Send message →'}
                    </button>
                  </Magnetic>
                  {status === 'error' && (
                    <span className="text-sm text-rose">
                      Couldn't send. Please email me directly at {profile.email}.
                    </span>
                  )}
                  {!KEY && import.meta.env.DEV && (
                    <span className="font-mono text-[10px] tracking-widest text-white/35">
                      dev: no Web3Forms key — falls back to mailto
                    </span>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

const icons = {
  mail: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  ),
  resume: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  ),
  leetcode: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
    </svg>
  ),
}

function Row({ icon, label, href, text, color }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') || href.startsWith('/') ? '_blank' : undefined}
      rel="noreferrer"
      data-cursor="Open"
      style={{ '--c': color }}
      className="group flex items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 pr-5 transition duration-300 hover:-translate-y-0.5 hover:border-[color:var(--c)] hover:bg-white/[0.08]"
    >
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl p-3 transition duration-300 group-hover:scale-110 group-hover:-rotate-6"
        style={{ color, background: `color-mix(in srgb, ${color} 15%, transparent)` }}
      >
        {icons[icon]}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-white/50">{label}</span>
        <span className="block truncate text-base text-white/95 md:text-lg">{text}</span>
      </span>
      <span className="text-xl text-white/35 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[color:var(--c)]">↗</span>
    </a>
  )
}
