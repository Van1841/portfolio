import { useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import Lenis from 'lenis'
import { marqueeItems, voice } from './data'
import { VoiceProvider, useVoice } from './lib/VoiceContext'
import Backdrop from './components/Backdrop'
import Gate from './components/Gate'
import Cursor from './components/Cursor'
import ScrollProgress from './components/ScrollProgress'
import Nav from './components/Nav'
import FloatingAvatar from './components/FloatingAvatar'
import CoffeeFab from './components/CoffeeFab'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Experience from './components/Experience'
import TrainExperience from './components/TrainExperience'
import Projects from './components/Projects'
import Skills from './components/Skills'
import Achievements from './components/Achievements'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Captions from './components/Captions'
import FontSwitcher from './components/FontSwitcher'

// a /#contact link (e.g. from the GitHub profile) skips the intro and goes straight to the form
const toContact = window.location.hash === '#contact'

function Site() {
  const [entered, setEntered] = useState(toContact)
  const { setEnabled, play } = useVoice()

  // smooth scroll
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.95 })
    window.__lenis = lenis
    if (!toContact) lenis.stop() // locked until the visitor enters
    let id
    const raf = (t) => {
      lenis.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(id)
      lenis.destroy()
      delete window.__lenis
    }
  }, [])

  useEffect(() => {
    if (!toContact) return
    const jump = () => window.__lenis?.scrollTo(document.getElementById('contact'), { immediate: true, force: true })
    // repeated because the sections above settle their height after the first paint
    const timers = [100, 500, 1200].map((ms) => setTimeout(jump, ms))
    return () => timers.forEach(clearTimeout)
  }, [])

  const enter = (withVoice, chapter) => {
    setEnabled(withVoice) // this click is the user gesture that unlocks audio
    setEntered(true)
    if (chapter && chapter !== 'hero') {
      window.__lenis?.start()
      // a chapter pill on the intro: land right on that section (its voice starts when it reaches the middle)
      const jump = () => window.__lenis?.scrollTo(document.getElementById(chapter), { immediate: true, force: true })
      jump()
      setTimeout(jump, 150) // sections above settle their height after the first paint
      setTimeout(jump, 600)
      return
    }
    window.scrollTo(0, 0)
    settleAtTop()
    if (withVoice) play('hero', voice.hero, { force: true })
  }

  /**
   * Scrolling is what brings people in, and a trackpad keeps "scrolling" for a second or two after the
   * flick. Without this, that leftover momentum carries the page down to the work section. So scrolling
   * stays locked while the intro leaves and until the wheel has gone quiet, then we start at the very top.
   */
  const settleAtTop = () => {
    const lenis = window.__lenis
    const t0 = performance.now()
    let last = t0
    const eat = (e) => {
      if (e.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'End', 'Home', ' '].includes(e.key)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      last = performance.now()
    }
    const evs = ['wheel', 'touchmove', 'keydown']
    evs.forEach((ev) => window.addEventListener(ev, eat, { capture: true, passive: false }))
    const poll = setInterval(() => {
      const now = performance.now()
      if (now - t0 > 1300 && (now - last > 300 || now - t0 > 12000)) {
        clearInterval(poll)
        evs.forEach((ev) => window.removeEventListener(ev, eat, { capture: true }))
        lenis?.scrollTo(0, { immediate: true, force: true })
        lenis?.start()
      }
    }, 100)
  }

  return (
    <>
      <Cursor />
      <ScrollProgress />
      <Backdrop />
      <Nav visible={entered} />
      {entered && <FloatingAvatar />}
      {entered && <CoffeeFab />}
      <Captions />
      <FontSwitcher />

      <main className="relative z-10">
        <Hero ready={entered} />
        <Marquee items={marqueeItems} baseVelocity={-1} className="py-4 text-[clamp(1rem,1.8vw,1.4rem)] font-normal leading-none text-white/40" />
        <About />
        <Experience />
        <TrainExperience />
        <Projects />
        <Skills />
        <Achievements />
        <Contact />
        <Footer />
      </main>

      <AnimatePresence>{!entered && <Gate onEnter={enter} />}</AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <VoiceProvider>
      <Site />
    </VoiceProvider>
  )
}
