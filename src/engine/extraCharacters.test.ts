import { describe, expect, it } from 'vitest'
import { checkIdentifiers } from './index.ts'

const CIN = 'U72200TS2024PTC190046'
const LLPIN = 'AAB-2602'

const COMMA = 'Unexpected comma at the end'
const quotes = (start: string, end: string) => `Unexpected quotation marks around the number: ${start} ${end}`
const listNumber = (text: string) => `Unexpected list number at the start: ${text}`

function only(line: string) {
  const outcome = checkIdentifiers(line, { currentYear: 2026 })
  if (!outcome.ok) throw new Error(outcome.error.message)
  expect(outcome.report.results).toHaveLength(1)
  return outcome.report.results[0]
}

const messages = (line: string) => only(line).issues.map((issue) => issue.message)

describe('extra characters around a number', () => {
  describe.each([
    ['CIN', CIN],
    ['LLPIN', LLPIN],
  ])('%s', (type, number) => {
    it.each([
      [`${number},`, [COMMA]],
      [`${number} ,`, [COMMA]],
      [`${number},,`, ['Unexpected commas at the end']],
      [`"${number}"`, [quotes('"', '"')]],
      [`'${number}'`, [quotes("'", "'")]],
      [`“${number}”`, [quotes('“', '”')]],
      [`"${number}`, ['Unexpected quotation mark at the start: "']],
      [`${number}"`, ['Unexpected quotation mark at the end: "']],
      [`1. ${number}`, [listNumber('1.')]],
      [`1.${number}`, [listNumber('1.')]],
      [`250) ${number}`, [listNumber('250)')]],
      [`(3) ${number}`, [listNumber('(3)')]],
      [`"${number}",`, [quotes('"', '"'), COMMA]],
      [`"${number},"`, [quotes('"', '"'), COMMA]],
      [`1. "${number}",`, [listNumber('1.'), quotes('"', '"'), COMMA]],
      [`"1. ${number}"`, [listNumber('1.'), quotes('"', '"')]],
    ])('names what is wrong in %s and suggests the number', (line, expected) => {
      const result = only(line)
      expect(result.issues.map((issue) => issue.message)).toEqual(expected)
      expect(result).toMatchObject({
        original: line,
        cleaned: line,
        status: 'invalid',
        identification: { state: 'inferred', type },
        details: null,
        suggestion: { text: number, message: expect.stringContaining('not been checked') },
      })
    })
  })

  it('also reports what is wrong with the number itself', () => {
    expect(messages(`${CIN.slice(0, -1)},`)).toEqual([COMMA, 'CIN has 20 characters without separators, expected 21'])
    expect(messages('"X72200TS2024PTC190046"')).toEqual([quotes('"', '"'), 'Position 1 must be L or U, found X'])
    expect(only(`${CIN.slice(0, -1)},`).suggestion).toBeNull()
  })

  it('combines with a separator correction', () => {
    expect(messages('AAB2602,')).toEqual([COMMA, 'The hyphen after the third letter is missing'])
    expect(only('AAB2602,').suggestion?.text).toBe(LLPIN)
  })

  it('does not suggest a number that would itself be invalid', () => {
    expect(messages('U72200TS2030PTC190046,')).toEqual([COMMA, 'Incorporation year 2030 is in the future'])
    expect(only('U72200TS2030PTC190046,').suggestion).toBeNull()
  })

  it('does not count a line with extra characters as a duplicate of the plain number', () => {
    const outcome = checkIdentifiers(`${CIN}\n${CIN},\n${CIN},`, { currentYear: 2026 })
    if (!outcome.ok) throw new Error(outcome.error.message)
    expect(outcome.report.results.map((result) => result.duplicateOfLine)).toEqual([null, null, 2])
    expect(outcome.report.counts).toMatchObject({ valid: 1, invalid: 2, duplicates: 1 })
  })

  it.each([
    ['hello,', 'Not recognised as a CIN or LLPIN'],
    [',', 'Not recognised as a CIN or LLPIN'],
    ['1.', 'Not recognised as a CIN or LLPIN'],
    [`${CIN}, ${LLPIN}`, 'Enter one identifier per line. This line has more than one'],
    [`"${CIN}", "${LLPIN}",`, 'Enter one identifier per line. This line has more than one'],
  ])('leaves the existing message for %s', (line, message) => {
    expect(messages(line)).toEqual([message])
  })

  it('stays fast on an extremely long line of quotes and commas', () => {
    const started = performance.now()
    expect(only(`${'",'.repeat(500_000)}X`).status).toBe('invalid')
    expect(performance.now() - started).toBeLessThan(2000)
  })
})
