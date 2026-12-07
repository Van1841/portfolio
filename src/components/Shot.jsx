import { useState } from 'react'

/** A screenshot that falls back to a tinted card with the project's name if the image does not load. */
export default function Shot({ src, project, className = '' }) {
  const [ok, setOk] = useState(true)
  if (ok && src)
    return <img src={src} alt="" loading="lazy" draggable={false} onError={() => setOk(false)} className={`h-full w-full object-cover ${className}`} />
  return (
    <div
      className="flex h-full w-full items-center justify-center p-3 text-center font-display text-xl font-semibold text-white/80"
      style={{ background: `radial-gradient(circle at 30% 20%, ${project.accent}88, transparent 65%), #0b0b14` }}
    >
      {project.title}
    </div>
  )
}
