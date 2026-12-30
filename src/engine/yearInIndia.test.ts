import { describe, expect, it } from 'vitest'
import { validateCin } from './validateCin.ts'
import { yearInIndia } from './yearInIndia.ts'

describe('yearInIndia', () => {
  it.each([
    ['2026-12-31T18:29:59Z', 2026],
    ['2026-12-31T18:30:00Z', 2027], // midnight in India
    ['2035-06-15T00:00:00Z', 2035],
    ['2100-01-01T00:00:00Z', 2100],
  ])('%s is in %i', (moment, year) => {
    expect(yearInIndia(new Date(moment))).toBe(year)
  })

  it('moves the latest accepted year forward on its own', () => {
    const statusAt = (moment: string) =>
      validateCin('U72200TS2027PTC190046', { currentYear: yearInIndia(new Date(moment)) }).status
    expect(statusAt('2026-12-31T18:29:59Z')).toBe('invalid')
    expect(statusAt('2026-12-31T18:30:00Z')).toBe('valid')
    expect(statusAt('2040-01-01T00:00:00Z')).toBe('valid')
  })
})
