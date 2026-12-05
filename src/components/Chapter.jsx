/** Section label ("01 — About"). Voice for the section plays automatically when you scroll to it. */
export default function Chapter({ num, title }) {
  return (
    <div className="flex items-center gap-4 text-xs tracking-wide text-white/60">
      <span className="text-peach">{num}</span>
      <span className="h-px w-14 bg-white/30" />
      <span>{title}</span>
    </div>
  )
}
