import { useState } from 'react'

/** Short text for an icon with no image: the challenge day, a custom emoji `icon`, or the title's initials. */
export function glyphOf(p) {
  if (p.icon && !/^(https?:|\/)/.test(p.icon)) return p.icon
  if (p.day != null) return String(p.day).padStart(2, '0')
  const w = p.title.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean)
  const g = w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)
  return g[0].toUpperCase() + g.slice(1).toLowerCase()
}

/**
 * The picture for a project's icon, best first:
 *  1. `icon`, a real logo (a URL or /path)
 *  2. the project's own screenshot, cropped square
 * Returns null if neither exists (the caller then shows letters). GitHub's generic repo card is skipped: it is mostly text.
 */
export function iconSrc(p) {
  if (p.icon && /^(https?:|\/)/.test(p.icon)) return { src: p.icon, logo: true }
  if (p.image && !/opengraph\.githubassets\.com/.test(p.image)) return { src: p.image, logo: false }
  return null
}

/** Glossy rounded-square app icon. Sized by its parent's width. */
export default function AppIcon({ project, className = '' }) {
  const a = project.accent
  const [broken, setBroken] = useState(false)
  const pic = !broken && iconSrc(project)
  return (
    <div
      data-tile
      className={`relative aspect-square w-full overflow-hidden ${className}`}
      style={{
        containerType: 'inline-size',
        borderRadius: '23%',
        background: `linear-gradient(150deg, ${a} 0%, ${a}d9 42%, color-mix(in srgb, ${a} 38%, #0d0820) 100%)`,
        boxShadow: `inset 0 1px 1px rgba(255,255,255,.55), inset 0 -8px 14px rgba(13,8,32,.28), 0 8px 18px -6px ${a}88`,
      }}
    >
      {pic ? (
        <>
          <img
            src={pic.src}
            alt=""
            draggable={false}
            onError={() => setBroken(true)}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: pic.logo ? 'center' : '50% 20%', transform: pic.logo && project.iconScale ? `scale(${project.iconScale})` : undefined }}
          />
          {project.day != null && (
            <span className="absolute left-[8%] top-[8%] rounded-full bg-black/60 px-[6%] py-[1.5%] font-display text-[13cqw] font-bold leading-tight tracking-wide text-white backdrop-blur-sm">
              D{String(project.day).padStart(2, '0')}
            </span>
          )}
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center font-display font-bold leading-none text-ink">
          {project.day != null && !project.icon && <span className="mb-[3cqw] text-[14cqw] tracking-[0.18em] opacity-70">DAY</span>}
          <span style={{ fontSize: project.day != null && !project.icon ? '42cqw' : '46cqw' }}>{glyphOf(project)}</span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent" />
    </div>
  )
}
