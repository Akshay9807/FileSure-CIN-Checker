import { describe, expect, it } from 'vitest'
import { validateLlpin } from './validateLlpin.ts'

describe('validateLlpin', () => {
  it.each(['AAB-2602', 'ACQ-3767', 'AAA-0000'])('accepts %s and decodes only the type', (llpin) => {
    expect(validateLlpin(llpin)).toEqual({
      identification: { state: 'confirmed', type: 'LLPIN' },
      status: 'valid',
      issues: [],
      details: { type: 'LLPIN' },
      suggestion: null,
    })
  })

  const missing = 'The hyphen after the third letter is missing'
  const misplaced = 'The hyphen is in the wrong place. It must come after the third letter'
  const several = 'Use one hyphen, after the third letter, and no other separators'

  it.each([
    ['AAB2602', 'MISSING_HYPHEN', missing],
    ['AA-B2602', 'MISPLACED_HYPHEN', misplaced],
    ['AAB2-602', 'MISPLACED_HYPHEN', misplaced],
    ['AAB2602-', 'MISPLACED_HYPHEN', misplaced],
    ['AAB/2602', 'WRONG_SEPARATOR', 'Position 4 must be a hyphen, found /'],
    ['AAB_2602', 'WRONG_SEPARATOR', 'Position 4 must be a hyphen, found _'],
    ['AAB.2602', 'WRONG_SEPARATOR', 'Position 4 must be a hyphen, found .'],
    ['AAB 2602', 'WRONG_SEPARATOR', 'Position 4 must be a hyphen, found a space'],
    ['AAB\u20132602', 'WRONG_SEPARATOR', 'Position 4 must be a hyphen, found a different dash (\u2013)'],
    ['AAB--2602', 'WRONG_SEPARATOR', several],
    ['AAB - 2602', 'WRONG_SEPARATOR', several],
    ['AAB-26-02', 'WRONG_SEPARATOR', several],
  ])('explains the separator problem in "%s"', (llpin, code, message) => {
    const result = validateLlpin(llpin)
    expect(result.issues).toMatchObject([{ code, message }])
    expect(result).toMatchObject({
      identification: { state: 'inferred', type: 'LLPIN' },
      status: 'invalid',
      details: null,
    })
    expect(result.suggestion).toEqual({
      text: 'AAB-2602',
      message: 'Formatting suggestion only. This number has not been checked against company records.',
    })
  })

  it.each([
    ['AA-1234', 6],
    ['AAA-123', 6],
    ['AAA123', 6],
    ['AAA/123', 6],
    ['AAA-1-23', 6],
    ['AAA-12345', 8],
    ['AAA1234567', 10],
  ])('reports only the length for %s', (llpin, found) => {
    const { issues, suggestion } = validateLlpin(llpin)
    expect(issues).toMatchObject([
      { code: 'WRONG_LENGTH', message: `LLPIN has ${found} characters without separators, expected 7` },
    ])
    expect(suggestion).toBeNull()
  })

  it('counts the hyphen when naming a position', () => {
    expect(validateLlpin('A1B-12X4').issues.map((issue) => issue.message)).toEqual([
      'Position 2 must be a letter, found 1',
      'Position 7 must be a digit, found X',
    ])
  })

  it('reports a missing hyphen and a wrong character together, without a suggestion', () => {
    const { issues, suggestion } = validateLlpin('A1B2602')
    expect(issues.map((issue) => issue.code)).toEqual(['MISSING_HYPHEN', 'WRONG_CHARACTER'])
    expect(suggestion).toBeNull()
  })
})
