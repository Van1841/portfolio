export default function Footer() {
  const top = () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 2 })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <footer id="site-footer" className="relative border-t border-white/10 px-5 py-8 md:px-10">
      <p className="text-center text-sm text-white/45">
        Made with a rubber duck, a few hundred console.log()s and zero regrets.
      </p>
      <div className="mt-4 flex flex-col items-center justify-between gap-3 text-xs text-white/35 md:flex-row">
        <span>© {new Date().getFullYear()} Vanshika Bhojani</span>
        <span>No bugs were harmed in the making of this site. (A few were, briefly.)</span>
        <button onClick={top} data-cursor="Top" className="text-white/60 transition hover:text-peach">
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
