import type { Theme } from '../theme/theme.ts'
import { MoonIcon, SunIcon } from './Icons.tsx'

interface BottomBarProps {
  theme: Theme
  onToggleTheme: () => void
}

/** Has its own space in the layout, so the theme toggle never covers the panels. */
export function BottomBar({ theme, onToggleTheme }: BottomBarProps) {
  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  return (
    <footer className="sticky bottom-0 mt-auto flex min-h-11 flex-none items-stretch justify-between gap-3 border-t border-frame bg-bar pl-4 wide:static short:static">
      <p className="self-center py-1.5">Format check only. A valid format is not proof that a company or LLP exists.</p>
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={onToggleTheme}
        className="flex min-h-11 w-12 flex-none items-center justify-center border-l border-line hover:bg-selected focus-visible:-outline-offset-2"
      >
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>
    </footer>
  )
}
