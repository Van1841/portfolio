import { useState } from 'react'
import { motion } from 'motion/react'
import { profile } from '../data'
import { useVoiceSection } from '../lib/VoiceContext'
import { spotlight } from '../lib/spotlight'
import Chapter from './Chapter'
import HoverText from './HoverText'
import ContactChat from './ContactChat'

export default function Contact() {
  const ref = useVoiceSection('contact')
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* fallback silently */
    }
  }

  return (
    <section id="contact" ref={ref} className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-16 md:px-10 md:pt-24">
      <Chapter id="contact" num="06" title="Contact" />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <h2 className="font-display text-[clamp(2.6rem,6.4vw,5.8rem)] font-medium leading-[1.01] tracking-tight text-[var(--fg)]">
          <HoverText>Let's build</HoverText> <br />
          <HoverText gradient>something</HoverText> <HoverText className="stroke-text">great.</HoverText>
        </h2>

        <motion.button
          type="button"
          onClick={copyEmail}
          whileTap={{ scale: 0.95 }}
          data-cursor={copied ? 'Copied!' : 'Copy'}
          className="glass mb-2 inline-flex items-center gap-3 rounded-full px-5 py-3 text-xs font-medium text-[var(--fg)] transition hover:border-[var(--accent-warm)]"
        >
          <span className="font-mono text-[11px] text-[var(--accent-warm)]">{copied ? '✓' : '⌘'}</span>
          <span className="whitespace-nowrap">{copied ? 'Email copied to clipboard' : profile.email}</span>
        </motion.button>
      </div>

      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="space-y-6">
          <p className="max-w-lg text-lg leading-relaxed text-[var(--fg-muted)]">
            Roles, collaborations, fun side-project ideas, or a quick hello — send a note and it lands straight in my inbox.
          </p>

          {/* Sleek interactive bento portal tiles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Tile
              icon="mail"
              label="Email"
              href={`mailto:${profile.email}`}
              text={profile.email}
              color="var(--accent-warm)"
              wide
            />
            <Tile icon="linkedin" label="LinkedIn" href={profile.linkedin} text="vanshika-bhojani" color="#5c98e6" />
            <Tile icon="github" label="GitHub" href={profile.github} text="Van1841" color="var(--fg)" />
            <Tile icon="leetcode" label="LeetCode" href={profile.leetcode} text="vanshikabhojani" color="#d98b24" />
            <Tile icon="resume" label="Resume" href={profile.resume} text="Download PDF" color="var(--accent-sage)" />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-[11px] tracking-wide text-[var(--fg-subtle)]">
            <span>{profile.location}</span>
            <span aria-hidden="true">·</span>
            <span className="font-hand text-[20px] leading-none text-[var(--accent-primary)]">
              replies faster than my builds pass ~
            </span>
          </div>
        </div>

        <ContactChat />
      </div>
    </section>
  )
}

const icons = {
  mail: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  ),
  resume: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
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

function Tile({ icon, label, href, text, color, wide = false }) {
  return (
    <motion.a
      href={href}
      target={href.startsWith('http') || href.startsWith('/') ? '_blank' : undefined}
      rel="noreferrer"
      whileHover={{ y: -3 }}
      onMouseMove={spotlight}
      data-cursor="Open"
      className={`glass spot glow-border group flex items-center gap-4 rounded-2xl p-4 md:p-5 ${wide ? 'sm:col-span-2' : ''}`}
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] p-2.5 transition-transform duration-300 group-hover:scale-110"
        style={{ color }}
      >
        {icons[icon]}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">{label}</span>
        <span className="block truncate text-[15px] font-medium text-[var(--fg)]">{text}</span>
      </span>
      <span className="shrink-0 text-base text-[var(--fg-subtle)] transition duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-warm)]">
        ↗
      </span>
    </motion.a>
  )
}
