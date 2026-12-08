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
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Experience from './components/Experience'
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
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true })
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

  const enter = (withVoice) => {
    setEnabled(withVoice) // this click is the user gesture that unlocks audio
    setEntered(true)
    window.__lenis?.start()
    window.scrollTo(0, 0)
    if (withVoice) play('hero', voice.hero, { force: true })
  }

  return (
    <>
      <Cursor />
      <ScrollProgress />
      <Backdrop />
      <Nav visible={entered} />
      <Captions />
      <FontSwitcher />

      <main className="relative z-10">
        <Hero ready={entered} />
        <Marquee items={marqueeItems} baseVelocity={-1} className="py-4 text-[clamp(1rem,1.8vw,1.4rem)] font-normal leading-none text-white/40" />
        <About />
        <Experience />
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
