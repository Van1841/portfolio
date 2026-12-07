// Several overlays (an app opened on the phone, the full project popup) can freeze page scrolling at once.
// Counting them means closing one never un-freezes the page while another is still open.
let locks = 0

export function lockScroll() {
  if (locks++ === 0) window.__lenis?.stop()
  let released = false
  return () => {
    if (released) return
    released = true
    if (--locks === 0) window.__lenis?.start()
  }
}
