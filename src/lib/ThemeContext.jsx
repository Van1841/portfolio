import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext({
  season: 'winter',
  isDark: true,
  toggleSeason: () => {},
})

const STORAGE_KEY = 'vb-season-theme'

export function ThemeProvider({ children }) {
  const [season, setSeason] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved === 'spring' || saved === 'winter') return saved
    } catch {
      /* ignore storage errors */
    }
    return 'winter'
  })

  const [flashKey, setFlashKey] = useState(0)
  const isDark = season === 'winter'

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.dataset.season = season
    try {
      localStorage.setItem(STORAGE_KEY, season)
    } catch {
      /* ignore storage errors */
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', isDark ? '#0e0a1a' : '#fcf4ee')
  }, [isDark, season])

  const toggleSeason = useCallback(() => {
    setSeason((prev) => (prev === 'winter' ? 'spring' : 'winter'))
    setFlashKey((k) => k + 1)
  }, [])

  return (
    <ThemeContext.Provider value={{ season, isDark, toggleSeason }}>
      {children}
      {/* Subtle radial lamp light bloom when switching seasons */}
      {flashKey > 0 && (
        <span
          key={flashKey}
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[92] lamp-wash ${isDark ? 'lamp-wash-off' : 'lamp-wash-on'}`}
        />
      )}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
