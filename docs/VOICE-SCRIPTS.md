# Voice scripts

Record each line in your own voice (phone voice-recorder is fine, 10–20 seconds each),
export as **MP3** (`.m4a`, `.aac`, `.wav` and `.ogg` also work), and save into `public/audio/` with the exact filename below.

| File | When it plays | Script |
|---|---|---|
| `hero.mp3` | On entering the site | Hi, I'm Vanshika. I'm an Associate Product Engineer who builds backend systems, AI products, and things people actually use. Scroll down, and let me show you around. |
| `about.mp3` | About section | I like turning messy real-world problems into clean working software. Java, Node, React, and a lot of curiosity about AI. |
| `experience.mp3` | Experience section | I started as an intern in 2026, built Java modules at FabHR, then joined Skyshine, where I've just been converted into an Associate Product Engineer. |
| `projects.mp3` | Selected work | Here's some of my work: an AI coordination agent for Slack, a GenAI guide for small sellers, and a real-time chat app. |
| `achievements.mp3` | Wins | Here are a few things I'm proud of. I don't wanna brag, but you can have a look 😉 |
| `contact.mp3` | Contact | That's the tour. If you want to build something together, drop me a message. It lands straight in my inbox. |

Want different words? Edit the `voice` object at the bottom of `src/data.js`.
The same text is shown as live captions while the clip plays, so keep the recording and the text matching.

Until a file exists, that section is simply silent (nothing breaks).
