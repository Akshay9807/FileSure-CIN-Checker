import { useEffect, useState, useSyncExternalStore } from 'react'
import { resolveTheme, THEME_STORAGE_KEY, type Theme } from './theme.ts'

const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

function subscribeToSystemTheme(onChange: () => void) {
  systemDark.addEventListener('change', onChange)
  return () => systemDark.removeEventListener('change', onChange)
}

/** Follows the system theme until the user picks one. The choice is saved in this browser. */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [chosen, setChosen] = useState(readSavedTheme)
  const systemIsDark = useSyncExternalStore(subscribeToSystemTheme, () => systemDark.matches)
  const theme = resolveTheme(chosen, systemIsDark)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setChosen(next)
    saveTheme(next)
  }

  return { theme, toggleTheme }
}

// Some privacy settings block storage. The toggle then still works until the page is closed.
function readSavedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY)
  } catch {
    return null
  }
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Nothing to do: see above.
  }
}
