import { describe, expect, it } from 'vitest'
import { checkIdentifiers, countIdentifiers, MAX_CHARACTERS, MAX_IDENTIFIERS } from './index.ts'

const CIN = 'U72200TS2024PTC190046'
const list = (count: number, ending = '\n') => Array.from({ length: count }, () => CIN).join(ending)
const check = (text: string) => checkIdentifiers(text, { currentYear: 2026 })

describe('input limits in checkIdentifiers', () => {
  it('uses the approved limits', () => {
    expect([MAX_CHARACTERS, MAX_IDENTIFIERS]).toEqual([1_200_000, 50_000])
  })

  it('checks exactly 1,200,000 characters and refuses one more, with no report', () => {
    expect(check('A'.repeat(1_200_000))).toMatchObject({ ok: true, report: { counts: { total: 1 } } })
    expect(check('A'.repeat(1_200_001))).toEqual({
      ok: false,
      error: {
        code: 'TOO_MANY_CHARACTERS',
        message:
          'Nothing was checked. This list has 1,200,001 characters, and the limit is 1,200,000. Split it into smaller lists. Repeats are only found within the same list.',
      },
    })
  })

  it.each(['\n', '\r\n'])('checks exactly 50,000 CINs and refuses one more, with line ending %j', (ending) => {
    expect(check(list(50_000, ending) + ending)).toMatchObject({ ok: true, report: { counts: { total: 50_000 } } })
    expect(check(list(50_001, ending))).toEqual({
      ok: false,
      error: {
        code: 'TOO_MANY_IDENTIFIERS',
        message:
          'Nothing was checked. This list has 50,001 identifiers, and the limit is 50,000. Split it into smaller lists. Repeats are only found within the same list.',
      },
    })
  })

  it('does not count empty lines as identifiers', () => {
    expect(check('\n \n'.repeat(60_000) + CIN)).toMatchObject({ ok: true, report: { counts: { total: 1 } } })
  })

  it('counts invalid and repeated lines', () => {
    expect(check('x\n'.repeat(50_001))).toMatchObject({ ok: false, error: { code: 'TOO_MANY_IDENTIFIERS' } })
  })

  it('reports the character limit first when both are exceeded', () => {
    expect(check(list(60_000))).toMatchObject({ ok: false, error: { code: 'TOO_MANY_CHARACTERS' } })
  })
})

describe('countIdentifiers', () => {
  it.each([
    ['', 0],
    [' \r\n\u200B\n\t', 0],
    [`${CIN}\r\n\r\n aab-2602 \nhello\u2028x`, 4],
  ])('counts the lines of %j that are not empty, as checkIdentifiers does', (text, expected) => {
    expect(countIdentifiers(text)).toBe(expected)
    expect(check(text)).toMatchObject({ ok: true, report: { counts: { total: expected } } })
  })
})
