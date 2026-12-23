import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { marqueeItems, skills } from '../data'
import { spotlight } from '../lib/spotlight'
import Chapter from './Chapter'
import HoverText from './HoverText'
import Marquee from './Marquee'

const ACCENTS = ['#f08c62', '#9d7ff2', '#35b89a', '#e8689d', '#6b9ef5', '#e3b252']

export default function Skills() {
  const [active, setActive] = useState(0)
  const [hoveredTool, setHoveredTool] = useState(null)
  const group = skills[active]
  const accent = ACCENTS[active % ACCENTS.length]

  return (
    <section id="skills" className="relative overflow-hidden py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <Chapter id="skills" num="04" title="Toolkit" />

        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-display text-[clamp(2.2rem,5vw,4.3rem)] font-medium leading-[1.04] tracking-tight text-[var(--fg)]">
            <HoverText>Things I </HoverText>
            <HoverText className="stroke-text">build with</HoverText>
          </h2>
          <div className="hidden items-center gap-2 font-mono text-[11.5px] text-[var(--fg-subtle)] md:flex">
            <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
            <span>
              {hoveredTool ? `inspecting: ${hoveredTool}` : `${group.items.length} tools in ${group.group.toLowerCase()}`}
            </span>
          </div>
        </div>

        {/* Interactive bento layout: left vertical category rail + right glowing tool matrix */}
        <div className="mt-10 grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* Left vertical interactive rail */}
          <div className="flex flex-row gap-2 overflow-x-auto pb-2 no-scrollbar lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0">
            {skills.map((g, i) => {
              const isActive = i === active
              const c = ACCENTS[i % ACCENTS.length]
              return (
                <button
                  key={g.group}
                  type="button"
                  onClick={() => {
                    setActive(i)
                    setHoveredTool(null)
                  }}
                  data-cursor="Select"
                  className={`relative flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 md:text-[13.5px] ${
                    isActive
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-tint)] hover:text-[var(--fg)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="skills-rail-active"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="glass absolute inset-0 -z-10 rounded-2xl"
                      style={{ borderColor: `${c}66`, boxShadow: `0 12px 30px -18px ${c}88` }}
                    />
                  )}
                  <span className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full transition-transform" style={{ background: c, transform: isActive ? 'scale(1.25)' : 'scale(0.85)', opacity: isActive ? 1 : 0.45 }} />
                    <span>{g.group}</span>
                  </span>
                  <span className="font-mono text-[10px] tabular-nums opacity-55">
                    {String(g.items.length).padStart(2, '0')}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Right interactive terminal-meets-editorial tool grid */}
          <div
            onMouseMove={spotlight}
            className="glass spot relative overflow-hidden rounded-3xl p-6 md:p-9"
          >
            {/* Subtle category accent glow corner */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-25 blur-3xl transition-colors duration-500"
              style={{ background: accent }}
            />

            <div className="relative mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--line)] pb-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs tabular-nums" style={{ color: accent }}>
                  0{active + 1}
                </span>
                <h3 className="font-display text-2xl font-medium text-[var(--fg)] md:text-[28px]">{group.group}</h3>
              </div>
              <span className="font-mono text-[11px] text-[var(--fg-subtle)]">
                ~/stack/{group.group.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={group.group}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
              >
                {group.items.map((item, k) => (
                  <motion.div
                    key={item}
                    onMouseEnter={() => setHoveredTool(item)}
                    onMouseLeave={() => setHoveredTool(null)}
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.025 * k, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -3 }}
                    className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-3.5 transition-colors hover:border-[var(--line-strong)]"
                  >
                    <span
                      className="h-6 w-[2px] shrink-0 rounded-full opacity-45 transition-all duration-200 group-hover:h-7 group-hover:opacity-100"
                      style={{ background: accent }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-medium text-[var(--fg)]">{item}</div>
                      <div className="font-mono text-[9.5px] tabular-nums text-[var(--fg-subtle)]">
                        #{String(k + 1).padStart(2, '0')}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Opposing kinetic ribbon marquee */}
      <div className="mt-16 space-y-2 border-y border-[var(--line)] py-4">
        <Marquee items={marqueeItems} baseVelocity={-1.1} className="font-display text-[clamp(1.05rem,1.9vw,1.45rem)] font-medium leading-none text-[var(--fg-muted)]" />
        <Marquee items={[...marqueeItems].reverse()} baseVelocity={1.1} className="font-mono text-[clamp(0.85rem,1.3vw,1rem)] font-normal leading-none text-[var(--fg-subtle)]" />
      </div>
    </section>
  )
}
