<div align="center">

# Vanshika Bhojani · Portfolio

**A cinematic, motion-heavy developer portfolio with a voice tour, a dotted-pixel intro and a working contact form.**

![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite_8-646cff?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-0f172a?logo=tailwindcss&logoColor=38bdf8)
![Motion](https://img.shields.io/badge/Motion-ff0055?logo=framer&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel&logoColor=white)

**[Live site → vanbhojani.vercel.app](https://vanbhojani.vercel.app/)**

![Intro screen](docs/screenshots/intro.jpg)

</div>

## Highlights

- **Dotted-pixel intro.** A photo assembles itself out of dots on a black screen, then the visitor chooses *Enter with voice* or *Enter silently*. The dots scatter away from the cursor.
- **Voice tour.** Each section plays a short clip of my own voice as you scroll to it, with live captions. Visitors can mute it any time. Missing clips simply stay silent.
- **Hero media carousel.** A 3D coverflow of photos and a video. Drag, swipe, or click the cards on either side.
- **Reel → browser → phone.** Scrolling moves sideways through the first three projects, then the reel blurs away and a browser window rises: one tab per project, plus a new-tab page full of shortcut icons. Keep scrolling and the whole browser revolves in 3D and turns into a phone whose home screen holds the mobile apps (icons pop in one by one, swipe for more pages). Tapping a project or an app grows a big popup out of the spot you tapped, with screenshots, the in-page YouTube demo, details and links.
- **Optional GitHub import.** `npm run sync` pulls only the repos you choose (never everything). It also runs before every build.
- **Contact form that reaches my inbox.** Submissions go through [Web3Forms](https://web3forms.com), with a honeypot field against spam and a `mailto:` fallback when no key is set.
- **Cursor and hover effects.** A single precise cursor dot with a comet trail that swells into a labelled bubble over interactive elements, plus magnetic buttons, tilt cards and letter-by-letter hover text.
- **Atmosphere.** A dark background whose colours shift as you scroll, a cursor-following light, and a film-grain overlay.
- **Responsive.** Tuned for desktop and phone, with no horizontal overflow.

<table>
<tr>
<td><img src="docs/screenshots/hero.jpg" alt="Hero with media carousel"></td>
<td><img src="docs/screenshots/project-popup.jpg" alt="Project popup"></td>
</tr>
<tr>
<td><img src="docs/screenshots/skills.jpg" alt="Skills"></td>
<td><img src="docs/screenshots/contact.jpg" alt="Contact"></td>
</tr>
</table>

## Tech stack

| Area | Tools |
|---|---|
| Framework | React 19, Vite 8 |
| Styling | Tailwind CSS v4 (design tokens in `@theme`), custom CSS for glass, glow and grain |
| Animation | [Motion](https://motion.dev) (`motion/react`), canvas 2D for the dot portrait and cursor trail |
| Smooth scroll | [Lenis](https://lenis.darkroom.engineering) |
| Voice | Plain `<audio>` elements with an `IntersectionObserver` per section |
| Contact | Web3Forms (client-side POST, no backend) |
| Fonts | Satoshi and Cabinet Grotesk (Fontshare) |

The production bundle is about 145 KB gzipped JavaScript.

## Getting started

```bash
git clone https://github.com/Van1841/portfolio.git
cd portfolio
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
npm run preview    # serve the build locally
```

### Contact form

1. Get a free access key at [web3forms.com](https://web3forms.com). Use the email where you want messages delivered.
2. Copy `.env.example` to `.env` and paste the key:
   ```
   VITE_WEB3FORMS_KEY=your-key-here
   ```
3. Restart the dev server. On Vercel, add the same variable in **Project Settings → Environment Variables** and redeploy, because Vite bakes it in at build time.

Every submission is also saved in the Web3Forms dashboard, so nothing is lost if an email is delayed.

## Editing the content

All text lives in one file: **[`src/data.js`](src/data.js)**.

| Export | What it controls |
|---|---|
| `profile` | Name, email, social links, resume path, roles and tagline |
| `media` | Hero carousel items (`image` or `video`) |
| `aboutText`, `stats` | About paragraph and the four stat tiles |
| `experience` | Timeline cards |
| `projects` | The project reel and popups |
| `skills`, `marqueeItems` | Skill groups and the scrolling strip |
| `achievements`, `certifications`, `education` | Wins section and About footer |
| `voice` | Caption text for each voice clip |

### Importing chosen repos from GitHub

Nothing is imported unless you pick it. Pick a repo in either way:

- add its name in `github.config.json` → `"include": { "web": ["my-repo"], "mobile": ["my-app"] }`, or
- give the repo the GitHub topic `portfolio` (a tab in the browser) or `portfolio-mobile` (an app on the phone).

```bash
npm run sync      # fetches the chosen repos into src/github-repos.json
```

- **Browser tabs** are `projects` in `data.js`; **phone apps** are `curatedMobile` in `data.js` (empty template at the bottom of the file) plus any `portfolio-mobile` repos.
- A hand-written entry always wins. A repo counts as "the same project" if its GitHub or live URL appears in that entry's links, so nothing is listed twice.
- `featuredCount` in `data.js` decides how many projects get the big sideways reel (default 3). All of them are browser tabs.
- **30 days, 30 apps:** name each repo `day-07-weather-app` (or give it the `30-days-30-apps` topic). It gets a DAY badge on its icon and counts toward the progress bar next to the phone.
- Builds never fail because of GitHub: if it is unreachable (or rate-limited) the last saved list is used. Add a `GITHUB_TOKEN` environment variable in Vercel / Amplify for a higher rate limit.
- Add a repo description, a homepage URL and a screenshot in its README for the best-looking card.

### Adding a project

Copy any block in `projects`, change the text and point it at your files:

```js
{
  title: 'My Project',
  kicker: 'One-line description',
  date: 'Jan 2026',
  image: '/projects/my-project/1.jpg',        // cover shown in the reel
  links: [
    { label: 'Live', href: 'https://example.com' },
    { label: 'GitHub', href: 'https://github.com/you/repo' },
  ],
  tags: ['React', 'Node.js'],
  points: ['What you built.', 'What it achieved.'],
  media: [
    { type: 'youtube', id: 'VIDEO_ID' },       // plays inside the popup
    { type: 'image', src: '/projects/my-project/1.jpg' },
  ],
  accent: '#b9a5ff',
}
```

Media entries whose file does not exist are skipped on the live site, so a half-filled project never shows empty boxes.

### Assets (`public/`)

```
public/
├── me.jpg                       portrait used for the dotted intro
├── Vanshika_Bhojani_Resume.pdf  shown as the Resume button
├── media/                       hero carousel photos and video
├── projects/<project>/          screenshots per project
└── audio/                       hero, about, experience, projects, achievements, contact
```

- **Portrait tips:** a clear face, good light and a simple background work best. Light backgrounds are detected and inverted automatically. Detail and speed are tuned at the top of `src/components/DotPortrait.jsx` (`COLS`, `ASSEMBLE_MS`).
- **Voice clips:** the lines to record are in [`docs/VOICE-SCRIPTS.md`](docs/VOICE-SCRIPTS.md). `.mp3`, `.m4a`, `.aac`, `.wav` and `.ogg` are all picked up automatically. Browsers block autoplay, which is why the intro asks before entering.

## Project structure

```
src/
├── App.jsx                 page composition, smooth scroll, intro gate
├── data.js                 all content
├── index.css               theme tokens and shared effects
├── lib/
│   ├── VoiceContext.jsx    voice playback, captions and per-section triggers
│   └── spotlight.js        pointer-follow glow helper
└── components/
    ├── Gate.jsx            intro screen
    ├── DotPortrait.jsx     photo → dots (canvas)
    ├── Cursor.jsx          cursor dot, trail and labelled bubble
    ├── Backdrop.jsx        scroll-driven background
    ├── Hero.jsx · MediaCarousel.jsx
    ├── Projects.jsx · ProjectModal.jsx
    └── About, Experience, Skills, Achievements, Contact, Footer…
```

## Customising the look

- **Colours:** `--color-peach / rose / lilac / mint / ink` in `src/index.css`. The scroll-shifting background palette is in `src/components/Backdrop.jsx`.
- **Fonts:** set in `src/index.css` (`@theme`) and the Fontshare link in `index.html`. Open the site with `?fonts=1` to try other fonts live.

## Deploying to Vercel

1. Push this repo to GitHub.
2. In Vercel choose **Add New → Project** and import it. The Vite preset needs no changes (build `npm run build`, output `dist`).
3. Add `VITE_WEB3FORMS_KEY` under Environment Variables, then redeploy.
4. Every later `git push` redeploys automatically.

## Browser support

Current Chrome, Edge, Safari and Firefox. The custom cursor only appears on devices with a mouse. On touch devices the page uses the normal scroll and swipe gestures.

## License

© Vanshika Bhojani. All rights reserved. The code is public for reference. Please don't reuse the photos, recordings, text or resume.
