// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// The simulated browser has neither of these.
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
Element.prototype.scrollIntoView = () => {}
const { default: App } = await import('./App.tsx')

const cin = (index: number) => `U72200TS2024PTC${String(index).padStart(6, '0')}`
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const input = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Input' })
const rows = () => screen.queryAllByRole('listitem').filter((item) => item.querySelector('[aria-expanded]'))
const paste = (lines: string[]) => fireEvent.change(input(), { target: { value: lines.join('\n') } })

let user: ReturnType<typeof userEvent.setup>
beforeEach(() => {
  localStorage.clear()
  user = userEvent.setup()
  render(<App />)
})
afterEach(cleanup)

const check = async (...lines: string[]) => {
  paste(lines)
  await user.click(button('Check list'))
}

describe('App', () => {
  it('explains both formats first, and asks for text when the box is empty', async () => {
    expect(screen.getByRole('heading', { name: 'CIN: for companies' })).toBeDefined()
    expect(screen.getByRole('heading', { name: 'LLPIN: for limited liability partnerships' })).toBeDefined()
    await user.click(button('Check list'))
    expect(screen.getByRole('alert').textContent).toMatch(/Paste at least one number first/)
  })

  it('shows decoded fields when a valid row is opened, and hides them again', async () => {
    await check(cin(190046))
    const row = button(/Valid format$/)
    await user.click(row)
    expect(screen.getByText('Company type').nextSibling?.textContent).toBe('PTC')
    expect(screen.getByText('Newer code')).toBeDefined()
    await user.click(row)
    expect(screen.queryByText('Company type')).toBeNull()
  })

  it('lists every error, and copies a suggestion without changing the input', async () => {
    await check('U7220OTSZ0Z4PTCI9OO46', 'AAB2602')
    await user.click(button(/6 positions/))
    expect(screen.getAllByText(/^Position \d+ must be a digit/)).toHaveLength(6)

    await user.click(button(/hyphen after the third letter/))
    await user.click(button('Copy AAB-2602'))
    expect(await navigator.clipboard.readText()).toBe('AAB-2602')
    expect((await screen.findAllByText('Copied')).length).toBeGreaterThan(0)
    expect(input().value).toContain('AAB2602')
  })

  it('says so when the browser refuses to copy', async () => {
    await check('AAB2602')
    await user.click(button(/hyphen after/))
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('refused'))
    await user.click(button('Copy AAB-2602'))
    expect((await screen.findAllByText('Could not copy')).length).toBeGreaterThan(0)
  })

  it('finds an invalid line beyond the first page with the filter', async () => {
    await check(...Array.from({ length: 60 }, (_, index) => cin(index + 1)), 'hello')
    expect(rows()).toHaveLength(25)
    expect(screen.queryByText('hello')).toBeNull()

    await user.click(button(/^Invalid\s*1$/))
    expect(rows()).toHaveLength(1)
    expect(within(rows()[0]).getByText('hello')).toBeDefined()
    expect(screen.getByText('1–1 of 1 matching')).toBeDefined()
  })

  it('moves through pages and changes their size', async () => {
    await check(...Array.from({ length: 60 }, (_, index) => cin(index + 1)))
    await user.click(button('Previous'))
    expect(screen.getByText('Page 1 of 3')).toBeDefined()

    await user.click(button('Next'))
    await user.click(button('Next'))
    await user.click(button('Next'))
    expect(screen.getByText('51–60 of 60 results')).toBeDefined()
    expect(rows()).toHaveLength(10)

    await user.selectOptions(screen.getByLabelText('Results per page'), '50')
    expect(screen.getByText('1–50 of 60 results')).toBeDefined()
    expect(rows()).toHaveLength(50)
  })

  it('returns to the first page when searching, and recovers from a search with no results', async () => {
    await check(...Array.from({ length: 60 }, (_, index) => cin(index + 1)))
    await user.click(button('Next'))
    await user.type(screen.getByRole('searchbox'), 'ptc000007')
    expect(screen.getByText('1–1 of 1 matching')).toBeDefined()

    await user.type(screen.getByRole('searchbox'), 'zzz')
    expect(rows()).toHaveLength(0)
    await user.click(button('Show all results'))
    expect(rows()).toHaveLength(25)
  })

  it('marks a repeated line and names the first one', async () => {
    await check(cin(5), '', cin(5).toLowerCase())
    await user.click(button(/^Duplicates\s*1$/))
    expect(rows()).toHaveLength(1)
    expect(within(rows()[0]).getByText('Duplicate of line 1')).toBeDefined()
    expect(within(rows()[0]).getByText('Valid format')).toBeDefined()
  })

  it('marks results as outdated until the text matches again, and starts fresh after a new check', async () => {
    await check(cin(5), 'hello')
    await user.click(button(/^Invalid\s*1$/))
    paste([cin(5)])
    expect(screen.getByText(/results are for the previous text/)).toBeDefined()
    paste([cin(5), 'hello'])
    expect(screen.queryByText(/results are for the previous text/)).toBeNull()

    await check(cin(5), cin(6))
    expect(rows()).toHaveLength(2)
    expect(button(/^All\s*2$/).getAttribute('aria-pressed')).toBe('true')
  })

  it('refuses a list over the limit and shows no results for it', async () => {
    await check(...Array.from({ length: 50_001 }, () => 'x'))
    expect(screen.getByRole('alert').textContent).toMatch(/^Nothing was checked\. This list has 50,001 identifiers/)
    expect(rows()).toHaveLength(0)
  })

  it('keeps the filter and open rows while the format guide is read', async () => {
    await check(cin(5), 'hello')
    await user.click(button(/^Invalid\s*1$/))
    await user.click(rows()[0].querySelector('button')!)
    await user.click(screen.getByRole('tab', { name: 'Format guide' }))
    await user.click(screen.getByRole('tab', { name: 'Results' }))
    expect(rows()).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'What to fix' })).toBeDefined()
  })

  it('brings back the text and results after Clear', async () => {
    await check(cin(5))
    await user.click(button('Clear'))
    expect(input().value).toBe('')
    expect(rows()).toHaveLength(0)
    await user.click(button('Undo'))
    expect(input().value).toBe(cin(5))
    expect(rows()).toHaveLength(1)
  })

  it('switches the theme and saves the choice', async () => {
    await user.click(button('Switch to dark theme'))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('cin-checker-theme')).toBe('dark')
  })
})
