// ─────────────────────────────────────────────────────────────
//  EVERYTHING you see on the site lives here. Edit freely.
// ─────────────────────────────────────────────────────────────

import synced from './github-repos.json'
import { buildProjects } from './lib/projects'

export const profile = {
  name: 'Vanshika Bhojani',
  email: 'vanshikabhojani@gmail.com',
  linkedin: 'https://www.linkedin.com/in/vanshika-bhojani-1a459b250/',
  github: 'https://github.com/Van1841',
  leetcode: 'https://leetcode.com/u/vanshikabhojani/',
  resume: '/Vanshika_Bhojani_Resume.pdf', // drop your PDF in /public with this name
  location: 'Indore, India',
  roles: ['Associate Product Engineer', 'Backend Developer', 'AI Builder', 'Full-Stack Developer'],
  tagline: 'Building at Skyshine Technologies',
}

// Photos & videos shown in the hero carousel. Drop files into /public/media with these names
// (or change the names). type: 'image' | 'video'. Add or remove as many as you like.
export const media = [
  { type: 'image', src: '/media/6.jpeg', caption: '' },
  { type: 'image', src: '/media/1.jpeg', caption: '' },
  { type: 'image', src: '/media/2.jpeg', caption: '' },
  { type: 'video', src: '/media/5.mp4', caption: '' },
  { type: 'image', src: '/media/3.jpeg', caption: '' },
  { type: 'image', src: '/media/4.jpeg', caption: '' },
  { type: 'image', src: '/media/7.jpeg', caption: '' },
]

export const aboutText =
  'Software engineer with hands-on experience in backend development, API integrations, and AI-enabled applications. Skilled in Java, Node.js, Spring Boot, and React.js, with a strong foundation in data structures, OOPS, and databases. Currently an Associate Product Engineer at Skyshine Technologies, focused on building scalable, reliable, and user-centric products.'

export const stats = [
  { to: 25, suffix: '%', label: 'less code complexity' },
  { to: 40, suffix: '%', label: 'higher test coverage' },
  { to: 200, suffix: '+', label: 'sellers onboarded' },
  { text: 'Freelance', label: 'projects on the side' },
]

export const marqueeItems = [
  'Java', 'Node.js', 'React', 'Spring Boot', 'LLM agents', 'PostgreSQL', 'MongoDB', 'AWS', 'Playwright', 'REST APIs',
]

export const experience = [
  {
    role: 'Associate Product Engineer',
    company: 'Skyshine Technologies',
    url: 'https://www.skyshine.tech',
    place: 'Indore',
    date: 'Dec 2026 — Present',
    current: true,
    points: [
      'Contribute to product implementation, testing, and quality validation, coordinating with engineering teams to deliver product changes.',
      'Building end-to-end product delivery experience, from requirements and implementation to release validation and issue analysis.',
    ],
  },
  {
    role: 'SDE Intern',
    company: 'Skyshine Technologies',
    url: 'https://www.skyshine.tech',
    place: 'Indore',
    date: 'Sep 2026 — Nov 2026',
    points: [
      'Investigated backend application workflows, API integrations, authentication mechanisms, database interactions and service-level issues across development and staging environments.',
      'Validated backend changes and identified integration or data-consistency issues; explored Grok-powered AI bots and automation workflows.',
    ],
  },
  {
    role: 'Java Developer Intern',
    company: 'FabHR Solutions Pvt. Ltd.',
    url: 'https://www.fabhr.com',
    place: 'Indore',
    date: 'May 2026 — Jul 2026',
    points: [
      'Developed scalable Java modules for a cloud-based HR platform, reducing code complexity by 25% through object-oriented design and modularization.',
      'Developed JUnit unit and integration tests for new and existing services, increasing test coverage by 40%; collaborated with 6+ developers in Agile sprints on code reviews, debugging, and Git-based workflows.',
    ],
  },
]

// Hand-written WEB projects: the browser tabs. They win over anything imported from GitHub.
// To add one: copy a block, change the fields, and (optionally) drop a screenshot into
// /public/projects/ and set `image`. Until then a mock frame shows.
// To pull one from GitHub instead, see github.config.json (nothing is added unless you choose it).
const curated = [
  {
    title: 'Coordina',
    kicker: 'AI Coordination Agent for Slack',
    date: 'Jul 2026',
    image: 'https://i.ytimg.com/vi/6C4yFuIXW_s/maxresdefault.jpg', // demo thumbnail; swap for /projects/coordina/1.png when you add a screenshot
    links: [
      { label: 'Live', href: 'https://coordina-psi.vercel.app/' },
      { label: 'GitHub', href: 'https://github.com/Van1841/Coordina' },
    ],
    tags: ['Node.js', 'Express', 'Slack Bolt', 'React.js', 'MySQL', 'MCP'],
    points: [
      'Event-driven multi-workspace system coordinating workflows across 5 organizations, with real-time search and MCP servers.',
      'Gemini + Groq failover pipeline for resilient incident classification, plus a real-time React dashboard with human-in-the-loop approvals.',
    ],
    media: [
      { type: 'youtube', id: '6C4yFuIXW_s' },
      { type: 'image', src: '/projects/coordina/1.png' },
      { type: 'image', src: '/projects/coordina/2.png' },
    ],
    accent: '#b9a5ff',
  },
  {
    title: 'Bolona',
    kicker: 'Voice-first AI learning friend · Scaler × Wispr Flow hackathon',
    date: 'Nov 2026',
    icon: '/icons/bolona.svg', // logo taken from the live site
    image: '/projects/bolona/8.jpg',
    links: [
      { label: 'Live', href: 'https://scaler-wisprflow-hackathon.onrender.com' },
      { label: 'GitHub', href: 'https://github.com/Yashmusk/Scaler_WisprFlow-Hackathon' },
    ],
    tags: ['React', 'FastAPI', 'Python', 'Groq Whisper', 'Gemini', 'SQLite', 'Docker'],
    points: [
      'Voice-first friend for children who speak a home dialect at home and learn in another language at school: an AI tiger cub, Chintu, talks in the child’s own boli and shows that the home word and the school word are both right.',
      'Teacher dashboard that separates concept gaps from word gaps, plus homework review, 8 learning games and parent safety alerts. Built with team Future Billionaires for the “India Runs on Voice” hackathon.',
    ],
    media: [
      { type: 'youtube', id: 'NUNrzbrFRcY' },
      { type: 'image', src: '/projects/bolona/1.jpg' },
      { type: 'image', src: '/projects/bolona/2.jpg' },
      { type: 'image', src: '/projects/bolona/3.jpg' },
      { type: 'image', src: '/projects/bolona/4.jpg' },
      { type: 'image', src: '/projects/bolona/5.jpg' },
      { type: 'image', src: '/projects/bolona/6.jpg' },
      { type: 'image', src: '/projects/bolona/7.jpg' },
      { type: 'image', src: '/projects/bolona/8.jpg' },
    ],
    accent: '#ffb88c',
  },
  {
    title: 'VyaPyaarAI',
    kicker: 'GenAI Business Guide',
    date: 'Aug 2025',
    image: '/projects/vyapyaarai/1.jpg',
    links: [
      { label: 'Live', href: 'https://vya-pyaar-ai.vercel.app/' },
      { label: 'GitHub', href: 'https://github.com/Van1841/VyaPyaarAI' },
    ],
    tags: ['React.js', 'MongoDB', 'Express.js', 'Playwright'],
    points: [
      'AI-powered assistant helping 200+ Tier 2/3 sellers digitize their businesses, cutting onboarding effort by 35%.',
      'Playwright-based price scraping lifted seller conversion by 22%; auto product listing cut cataloging time by 40% across 5k+ products.',
    ],
    media: [
      { type: 'image', src: '/projects/vyapyaarai/1.jpg' },
      { type: 'image', src: '/projects/vyapyaarai/2.jpg' },
    ],
    accent: '#ff8fb1',
  },
  {
    title: 'SynapseMind',
    kicker: 'AI-Powered Second Brain',
    date: 'Nov 2025',
    image: '/projects/synapsemind/1.jpg',
    link: { label: 'GitHub', href: 'https://github.com/Van1841/SynapseMind' },
    tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Claude API', 'Tailwind CSS', 'JWT', 'Socket.IO'],
    points: [
      'Full-stack app to save URLs, notes, files and dreams. Claude AI auto-categorizes content and extracts metadata, with semantic search, duplicate detection and auto-grouped threads.',
      'Memory graph, activity timeline, weekly AI reflections, time capsules and reminders, plus a Chrome extension and QR phone-connect to save from anywhere.',
    ],
    media: [
      { type: 'image', src: '/projects/synapsemind/1.jpg' },
      { type: 'image', src: '/projects/synapsemind/2.jpg' },
      { type: 'image', src: '/projects/synapsemind/3.jpg' },
      { type: 'image', src: '/projects/synapsemind/4.jpg' },
      { type: 'image', src: '/projects/synapsemind/5.jpg' },
      { type: 'image', src: '/projects/synapsemind/6.jpg' },
    ],
    accent: '#8ea8ff',
  },
  {
    title: 'Brain Sync',
    kicker: 'Same-wavelength game for friends and couples',
    date: 'Live',
    icon: '/icons/brainsync.png', // logo taken from the live site
    iconScale: 1.55, // the site's icon has a dark margin; zoom in past it
    image: '/projects/brainsync/1.png',
    links: [{ label: 'Live', href: 'https://brain-sync-eight.vercel.app/' }],
    tags: ['Web App', 'Multiplayer', 'QR Join', 'Daily Challenges'],
    points: [
      'Play on one device, or create a private room and let a partner join by link or QR code and answer live. Reveal both choices to see where you match.',
      'Send-a-challenge mode (ten prompts, then a shared score), a global Daily Sync, and extra modes like Scale Sync, Grid Sync, Mind Meld and a host-run party mode.',
    ],
    media: [
      { type: 'image', src: '/projects/brainsync/1.png' },
      { type: 'image', src: '/projects/brainsync/2.png' },
      { type: 'image', src: '/projects/brainsync/3.png' },
    ],
    accent: '#c3a6ff',
  },
  {
    title: 'Real-Time Chat',
    kicker: 'Spring Boot + WebSocket (STOMP)',
    date: 'Mar 2025',
    image: '/projects/chat/1.jpg',
    link: { label: 'GitHub', href: 'https://github.com/Van1841/Spring-Chat-Application' },
    tags: ['Java 17', 'Spring Boot', 'WebSocket', 'STOMP', 'SockJS', 'Maven', 'JavaScript'],
    points: [
      'Scalable chat app handling 50+ concurrent users with <100ms latency, validated against 1k+ simulated connections.',
      'Lightweight frontend that cut initial load time by 1.5s and improved user retention by 25%.',
    ],
    media: [
      { type: 'image', src: '/projects/chat/1.jpg' },
      { type: 'image', src: '/projects/chat/2.jpg' },
      { type: 'image', src: '/projects/chat/3.jpg' },
    ],
    accent: '#8ef0d0',
  },
]

// Hand-written MOBILE apps: the phone's home screen. Same fields as a project above, plus optionally
// `icon` (an emoji or an image URL) and `day: 7` for the 30 days / 30 apps challenge.
const curatedMobile = [
  {
    title: 'Jinder Jobs',
    kicker: 'Swipe-based job app for every kind of work',
    date: 'Dec 2026',
    icon: '/icons/jinder.png',
    image: '/projects/jinder/1.png',
    links: [{ label: 'GitHub', href: 'https://github.com/Van1841/jinder' }],
    tags: ['React Native', 'Expo', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Gemini'],
    points: [
      'Job seekers and companies swipe to match. Real postings from Jooble, Remotive and other sources, with filters across 13 categories.',
      'Timed skill tests, video intro and CV on profiles, and ThirdWheel, an assistant that explains why you are not getting matches.',
    ],
    media: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ type: 'image', src: `/projects/jinder/${n}.png` })),
    accent: '#ff7a7a',
  },
  // {
  //   title: 'My App',
  //   kicker: 'One line about it',
  //   date: 'Dec 2026',
  //   image: '/projects/my-app/1.jpg',
  //   links: [{ label: 'Play Store', href: 'https://play.google.com/store/apps/details?id=...' }],
  //   tags: ['React Native', 'Expo'],
  //   points: ['What it does.', 'What was hard about it.'],
  //   media: [{ type: 'image', src: '/projects/my-app/1.jpg' }],
  //   accent: '#ffb88c',
  // },
]

// The first `featuredCount` projects get the big scrolling showcase; all of them are tabs in the browser.
export const featuredCount = 3
export const projects = buildProjects(curated, synced.web ?? [])
export const mobileApps = buildProjects(curatedMobile, synced.mobile ?? [])

export const skills = [
  { group: 'Languages & Core', items: ['Java', 'Python', 'JavaScript', 'TypeScript', 'SQL', 'DSA', 'OOPS', 'DBMS', 'OS', 'CN'] },
  { group: 'Frontend', items: ['React.js', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS', 'Recharts', 'Socket.IO', 'Vite'] },
  { group: 'Backend', items: ['Node.js', 'Express.js', 'Spring Boot', 'Hibernate / JPA', 'REST APIs', 'WebSocket', 'Slack Bolt', 'Microservices', 'JWT Auth'] },
  { group: 'Database', items: ['MySQL', 'MongoDB', 'PostgreSQL', 'Redis', 'Mongoose', 'Query Optimization'] },
  { group: 'AI', items: ['Gemini', 'Groq', 'MCP', 'LLM pipelines', 'Prompt Engineering', 'RAG', 'AI Agents'] },
  { group: 'Cloud & Dev', items: ['AWS', 'Docker', 'GitHub', 'Git', 'CI/CD', 'Postman', 'Swagger', 'JUnit', 'Playwright', 'Maven', 'Agile / Scrum', 'SDLC'] },
]


export const achievements = [
  { big: '₹4L', title: 'Legrand Empowering Scholarship', date: 'Jan 2023', href: 'https://docs.google.com/document/d/1G9wXCsvlwbWw7Bj3hdl2gOirqFpNvy-1/edit' },
  { big: 'Top', title: 'National Finalist — Meesho ScriptedByHer Hackathon', date: 'Aug 2025', href: 'https://drive.google.com/file/d/1BGSMsPHOTogpUm8ziopD7NQH_BSjdTXU/view' },
  { big: '100+', title: 'Technical Co-Lead, TechVersity Chapter — led 3 hackathons & technical initiatives', date: '' },
  { big: '1738', title: 'LeetCode contest rating', date: 'leetcode.com/u/vanshikabhojani', href: 'https://leetcode.com/u/vanshikabhojani/' },
]

export const certifications = [
  { title: 'Full Stack Web Development', by: 'Udemy', date: 'Sep 2025' },
  { title: 'HTML, CSS, and JS for Web Developers', by: 'Coursera', date: 'Apr 2025' },
]

export const education = {
  school: 'Vellore Institute of Technology',
  degree: 'B.Tech, Computer Science Engineering',
  detail: 'Cumulative GPA 8.66/10 · May 2026',
}

// ─── Voice tour ─────────────────────────────────────────────
// For each id there should be a recording at /public/audio/<id>.mp3.
// The text below is shown as live captions while that clip plays, and
// is also the script to read out (see VOICE-SCRIPTS.md).
export const voice = {
  hero: "Hi, I'm Vanshika. I'm an Associate Product Engineer who builds backend systems, AI products, and things people actually use. Scroll down, and let me show you around.",
  about: 'I like turning messy real-world problems into clean working software. Java, Node, React, and a lot of curiosity about AI.',
  experience: "I started as an intern in 2026, built Java modules at FabHR, then joined Skyshine, where I've just been converted into an Associate Product Engineer.",
  projects: "Here's some of my work: an AI coordination agent for Slack, a GenAI guide for small sellers, and a real-time chat app.",
  achievements: "Here are a few things I'm proud of. I don't wanna brag, but you can have a look 😉",
  contact: "That's the tour. If you want to build something together, drop me a message. It lands straight in my inbox.",
}
