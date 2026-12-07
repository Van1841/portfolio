// Pulls ONLY the repos you choose from GitHub into src/github-repos.json (nothing is added on its own).
//
// Choose a repo in either way:
//   1. put its name in github.config.json  → "include": { "web": ["my-repo"], "mobile": ["my-app"] }
//   2. or add the GitHub topic `portfolio` (shows in the browser) / `portfolio-mobile` (shows on the phone)
//
//   npm run sync                  fetch the chosen repos
//   GITHUB_TOKEN=... npm run sync only needed if you hit the 60 requests/hour anonymous limit
//
// Runs automatically before every `npm run build`. It never fails the build: if GitHub is unreachable
// the last saved list is kept.
//
// What it reads per repo: name, description, homepage (live link), language, topics, stars, dates,
// plus the README's first real paragraph, a features list and the first screenshot.
// Name a repo `day-07-weather-app` (or give it the `30-days-30-apps` topic) and it counts as a challenge app.

import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outPath = path.join(root, 'src', 'github-repos.json')
const cfg = JSON.parse(await readFile(path.join(root, 'github.config.json'), 'utf8'))
const USER = process.env.GITHUB_USER || cfg.username
const TOKEN = process.env.GITHUB_TOKEN
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'portfolio-sync',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
}

const lc = (s) => String(s || '').toLowerCase()
const pickNames = {
  web: new Set((cfg.include?.web || []).map(lc)),
  mobile: new Set((cfg.include?.mobile || []).map(lc)),
}
const pickTopic = { web: lc(cfg.topics?.web || 'portfolio'), mobile: lc(cfg.topics?.mobile || 'portfolio-mobile') }
const challengeTopics = new Set((cfg.challengeTopics || []).map(lc))

async function fetchText(url, ms = 15000) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    const res = await fetch(url, { headers, signal: ctrl.signal })
    return res.ok ? await res.text() : null
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

async function listRepos() {
  const all = []
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&page=${page}&sort=pushed`, { headers })
    if (!res.ok) {
      const rate = res.headers.get('x-ratelimit-remaining')
      throw new Error(`GitHub answered ${res.status}${rate === '0' ? ' (rate limit: set GITHUB_TOKEN or wait an hour)' : ''}`)
    }
    const batch = await res.json()
    all.push(...batch)
    if (batch.length < 100) break
  }
  return all
}

// ── README parsing ───────────────────────────────────────────
const BAD_IMAGE = /shields\.io|badge|badgen|travis-ci|\/actions\/|\/workflows\/|\.svg(\?|#|$)|vercel\.com\/button|netlify\.com|buymeacoffee|komarev|capsule-render|readme-stats|github-readme|contrib\.rocks|visitor/i
const IMAGE_EXT = /\.(png|jpe?g|gif|webp)(\?|#|$)/i

function firstImage(md, owner, repo) {
  const base = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/`
  const re = /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)|<img[^>]+src=["']([^"']+)["']/gi
  for (const m of md.matchAll(re)) {
    const src = (m[1] || m[2] || '').trim()
    if (!src || BAD_IMAGE.test(src)) continue
    if (!IMAGE_EXT.test(src) && !/githubusercontent\.com|user-attachments/i.test(src)) continue
    try {
      return /^https?:/i.test(src) ? src : new URL(src.replace(/^\.?\//, ''), base).href
    } catch {
      /* try the next image */
    }
  }
  return null
}

const plain = (s) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`~>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

function clip(s, max) {
  if (s.length <= max) return s
  const cut = s.slice(0, max)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  return end > max * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…'
}

function readmeInfo(md, owner, repo) {
  const text = md.replace(/<!--[\s\S]*?-->/g, '').replace(/```[\s\S]*?```/g, '')
  const paras = text.split(/\n\s*\n/).map((p) => p.trim())
  let summary = ''
  for (const p of paras) {
    if (/^(#|\||[-*+] |\d+\. |={3,}|-{3,})/.test(p)) continue
    const t = plain(p)
    if (t.length >= 40 && !/^(table of contents|contents)\b/i.test(t)) {
      summary = clip(t, 260)
      break
    }
  }

  const features = []
  const lines = text.split('\n')
  const at = lines.findIndex((l) => /^#{1,4}\s.*(features?|highlights?|what it does|key points)/i.test(l))
  if (at >= 0) {
    for (const l of lines.slice(at + 1)) {
      if (/^#{1,4}\s/.test(l)) break
      const m = l.match(/^\s*[-*+]\s+(.*)$/)
      if (m) {
        const t = plain(m[1])
        if (t.length >= 12) features.push(clip(t, 170))
        if (features.length === 3) break
      }
    }
  }
  return { summary, features, image: firstImage(md, owner, repo) }
}

// ── naming ───────────────────────────────────────────────────
const titleCase = (s) => s.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase())

function nameInfo(name) {
  let day = null
  let rest = name
  const m = name.match(/^day[-_ ]?0*(\d{1,3})(?:[-_ ]+(.*))?$/i) || name.match(/^0*(\d{1,2})[-_ ]+(.*)$/)
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 365) {
    day = Number(m[1])
    rest = m[2] || name
  }
  let title = rest.replace(/[-_]+/g, ' ').trim()
  const acronym = title === title.toUpperCase() && !/\s/.test(title) && title.length <= 4
  if (!acronym && (title === title.toLowerCase() || title === title.toUpperCase())) title = titleCase(title)
  return { day, title: title || name }
}

function normHome(h) {
  const s = String(h || '').trim()
  if (!s) return ''
  return /^https?:\/\//i.test(s) ? s : `https://${s}`
}

async function pool(items, size, fn) {
  const out = new Array(items.length)
  let i = 0
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (i < items.length) {
        const k = i++
        out[k] = await fn(items[k])
      }
    }),
  )
  return out
}

async function main() {
  const raw = await listRepos()
  // a repo is only used if you picked it: by name in the config, or by its GitHub topic
  const kindOf = (r) => {
    const n = lc(r.name)
    const t = (r.topics || []).map(lc)
    if (pickNames.mobile.has(n) || t.includes(pickTopic.mobile)) return 'mobile'
    if (pickNames.web.has(n) || t.includes(pickTopic.web)) return 'web'
    return null
  }
  const keep = raw.filter((r) => !r.private && !r.disabled && !r.archived && kindOf(r)).map((r) => ({ r, kind: kindOf(r) }))

  const repos = await pool(keep, 6, async ({ r, kind }) => {
    const { day, title } = nameInfo(r.name)
    const topics = r.topics || []
    const challenge = day != null || topics.some((t) => challengeTopics.has(lc(t)))
    let info = { summary: '', features: [], image: null }
    if (cfg.readmeSummaries !== false) {
      const md = await fetchText(`https://raw.githubusercontent.com/${r.owner.login}/${r.name}/HEAD/README.md`)
      if (md) info = readmeInfo(md, r.owner.login, r.name)
    }
    return {
      kind,
      name: r.name,
      title,
      url: r.html_url,
      homepage: normHome(r.homepage),
      description: r.description || '',
      language: r.language || '',
      topics,
      stars: r.stargazers_count || 0,
      createdAt: r.created_at,
      pushedAt: r.pushed_at,
      day,
      challenge,
      ...info,
    }
  })

  repos.sort((a, b) => new Date(b.pushedAt) - new Date(a.pushedAt))
  const web = repos.filter((r) => r.kind === 'web')
  const mobile = repos.filter((r) => r.kind === 'mobile')
  const data = { generatedAt: new Date().toISOString(), username: USER, web, mobile }
  await writeFile(outPath, JSON.stringify(data, null, 2) + '\n')
  console.log(`[sync-github] ${web.length} web + ${mobile.length} mobile chosen from ${raw.length} repos on github.com/${USER} → src/github-repos.json`)
  if (!web.length && !mobile.length) console.log('[sync-github] nothing chosen yet. Add repo names to github.config.json ("include") or give a repo the topic `portfolio` / `portfolio-mobile`.')
}

try {
  await main()
} catch (err) {
  console.warn(`[sync-github] could not reach GitHub: ${err.message}`)
  try {
    const old = JSON.parse(await readFile(outPath, 'utf8'))
    console.warn(`[sync-github] keeping the saved list (${(old.web?.length ?? 0) + (old.mobile?.length ?? 0)} repos).`)
  } catch {
    await writeFile(outPath, JSON.stringify({ generatedAt: null, username: USER, web: [], mobile: [] }, null, 2) + '\n')
    console.warn('[sync-github] no saved list yet, wrote an empty one. Run `npm run sync` again when online.')
  }
}
