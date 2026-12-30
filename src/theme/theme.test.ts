import { describe, expect, it } from 'vitest'
import html from '../../index.html?raw'
import { resolveTheme, THEME_STORAGE_KEY } from './theme.ts'

const CASES = [
  [null, false, 'light'],
  [null, true, 'dark'],
  ['light', true, 'light'],
  ['dark', false, 'dark'],
  ['purple', true, 'dark'],
  ['', false, 'light'],
] as const

describe('resolveTheme', () => {
  it.each(CASES)('with %j saved and system dark = %j uses %s', (saved, systemIsDark, expected) => {
    expect(resolveTheme(saved, systemIsDark)).toBe(expected)
  })
})

describe('the script in index.html that sets the theme before the first paint', () => {
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? ''

  const run = (getItem: (key: string) => string | null, systemIsDark: boolean) => {
    const document = { documentElement: { dataset: {} as { theme?: string } } }
    new Function('document', 'localStorage', 'matchMedia', script)(document, { getItem }, () => ({
      matches: systemIsDark,
    }))
    return document.documentElement.dataset.theme
  }

  it.each(CASES)('agrees with resolveTheme for %j saved and system dark = %j', (saved, systemIsDark, expected) => {
    expect(run((key) => (key === THEME_STORAGE_KEY ? saved : null), systemIsDark)).toBe(expected)
  })

  it('uses the system theme when storage is blocked', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    expect(run(blocked, true)).toBe('dark')
  })
})
