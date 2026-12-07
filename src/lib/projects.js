// Turns the repos pulled by `npm run sync` (src/github-repos.json) into portfolio projects,
// and merges them with the hand-written ones in data.js.
//
//  • A hand-written project always wins. A repo is treated as "the same project" when its GitHub URL
//    or its live (homepage) URL appears in that project's links, so nothing shows up twice.
//  • Every other repo becomes an app automatically (title, summary, screenshot, tags, links).

const PALETTE = ['#ffb88c', '#8ef0d0', '#ff8fb1', '#b9a5ff', '#8ea8ff', '#ffd98c']
const DAY = 24 * 3600 * 1000

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
const norm = (u) =>
  String(u || '')
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '')

const monthYear = (iso) => (iso ? new Date(iso).toLocaleString('en', { month: 'short', year: 'numeric' }) : '')

const linksOf = (p) => p.links || (p.link ? [p.link] : [])

function fromRepo(r) {
  const owner = r.url.split('/')[3]
  const links = [...(r.homepage ? [{ label: 'Live', href: r.homepage }] : []), { label: 'GitHub', href: r.url }]
  const shot = r.image || `https://opengraph.githubassets.com/1/${owner}/${r.name}`
  const points = r.features?.length ? r.features : [r.summary || r.description || 'Open the repository for the full details.']
  const kicker = r.challenge && r.day != null ? `Day ${String(r.day).padStart(2, '0')} · ${r.description || r.summary?.split(/(?<=[.!?])\s/)[0] || r.language || 'App'}` : r.description || r.summary?.split(/(?<=[.!?])\s/)[0] || (r.language ? `${r.language} project` : 'Project')
  return {
    title: r.title,
    kicker: kicker.length > 100 ? kicker.slice(0, 97).trimEnd() + '…' : kicker,
    date: monthYear(r.createdAt),
    image: shot,
    links,
    tags: [r.language, ...(r.topics || [])].filter(Boolean).slice(0, 7),
    points,
    media: [{ type: 'image', src: shot }],
    accent: PALETTE[hash(r.name) % PALETTE.length],
    day: r.day ?? null,
    challenge: !!r.challenge,
    stars: r.stars || 0,
    language: r.language || '',
    pushedAt: r.pushedAt,
    createdAt: r.createdAt,
    auto: true,
  }
}

export function buildProjects(curated, synced) {
  const repos = synced?.repos || []
  const byKey = new Map()
  for (const r of repos) {
    byKey.set(norm(r.url), r)
    if (r.homepage) byKey.set(norm(r.homepage), r)
  }

  const used = new Set()
  const mine = curated.map((p) => {
    const hit = linksOf(p)
      .map((l) => byKey.get(norm(l.href)))
      .find(Boolean)
    if (hit) used.add(hit.name)
    return {
      ...p,
      stars: hit?.stars ?? 0,
      language: p.language || hit?.language || '',
      day: p.day ?? hit?.day ?? null,
      challenge: p.challenge ?? hit?.challenge ?? false,
      createdAt: hit?.createdAt,
    }
  })

  const auto = repos
    .filter((r) => !used.has(r.name))
    .map(fromRepo)
    .sort((a, b) => (b.day ?? -1) - (a.day ?? -1) || new Date(b.pushedAt) - new Date(a.pushedAt))

  const now = Date.now()
  return [...mine, ...auto].map((p) => ({ ...p, isNew: !!p.createdAt && now - new Date(p.createdAt) < 30 * DAY }))
}
