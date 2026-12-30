export type Theme = 'light' | 'dark'

/** index.html reads the same key before the first paint. */
export const THEME_STORAGE_KEY = 'cin-checker-theme'

/** The saved choice if there is a usable one, otherwise the system theme. */
export function resolveTheme(saved: string | null, systemIsDark: boolean): Theme {
  if (saved === 'light' || saved === 'dark') return saved
  return systemIsDark ? 'dark' : 'light'
}
