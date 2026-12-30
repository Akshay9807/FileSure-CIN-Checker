import { describe, expect, it } from 'vitest'
import { checkIdentifiers, type CheckReport, type LineResult } from './index.ts'

const options = { currentYear: 2026 }
const VALID = 'U72200TS2024PTC190046'
const WARNING = 'U00000TS2024PTC190046'
const INVALID = 'X72200TS2024PTC190046'

/** Fails the test if the list is refused, so every other test can read the report directly. */
function reportFor(text: string, currentYear = options.currentYear): CheckReport {
  const outcome = checkIdentifiers(text, { currentYear })
  if (!outcome.ok) throw new Error(outcome.error.message)
  return outcome.report
}
const check = (...lines: string[]) => reportFor(lines.join('\n'))
const only = (line: string): LineResult => {
  const { results } = check(line)
  expect(results).toHaveLength(1)
  return results[0]
}

describe('checkIdentifiers', () => {
  it('returns an empty report for empty text', () => {
    expect(checkIdentifiers(' \r\n\n ', options)).toEqual({
      ok: true,
      report: {
        results: [],
        counts: { total: 0, valid: 0, 'valid-with-warnings': 0, invalid: 0, duplicates: 0 },
      },
    })
  })

  it('returns the complete result for one CIN', () => {
    expect(only(' u72200ts2024ptc190046 ')).toEqual({
      lineNumber: 1,
      original: ' u72200ts2024ptc190046 ',
      cleaned: VALID,
      identification: { state: 'confirmed', type: 'CIN' },
      status: 'valid',
      issues: [],
      details: {
        type: 'CIN',
        listingStatus: 'Unlisted',
        industryCode: '72200',
        state: { code: 'TS', name: 'Telangana', note: expect.any(String) },
        incorporationYear: 2024,
        companyType: { code: 'PTC', name: expect.any(String), note: null },
        registrationNumber: '190046',
      },
      suggestion: null,
      duplicateOfLine: null,
    })
  })

  it('handles a mixed list with Windows line endings and empty lines', () => {
    const text = [VALID, '', ' aab-2602 ', INVALID, '   ', WARNING, 'F00123', 'hello', ''].join('\r\n')
    const { results, counts } = reportFor(text)

    expect(results.map((r) => [r.lineNumber, r.original, r.status, r.identification])).toEqual([
      [1, VALID, 'valid', { state: 'confirmed', type: 'CIN' }],
      [3, ' aab-2602 ', 'valid', { state: 'confirmed', type: 'LLPIN' }],
      [4, INVALID, 'invalid', { state: 'inferred', type: 'CIN' }],
      [6, WARNING, 'valid-with-warnings', { state: 'confirmed', type: 'CIN' }],
      [7, 'F00123', 'invalid', { state: 'foreign-company' }],
      [8, 'hello', 'invalid', { state: 'unrecognised' }],
    ])
    expect(counts).toEqual({ total: 6, valid: 2, 'valid-with-warnings': 1, invalid: 3, duplicates: 0 })
  })

  it.each([
    ['F00123', 'UNSUPPORTED_FOREIGN_NUMBER'],
    ['hello', 'UNRECOGNISED'],
    ['AAB-2602 AAC-1234 AAD-5678', 'SEVERAL_IDENTIFIERS'],
  ])('rejects "%s" with one clear issue', (line, code) => {
    expect(only(line)).toMatchObject({ status: 'invalid', issues: [{ code }], details: null, suggestion: null })
    expect(only(line).issues).toHaveLength(1)
  })

  it('passes the current year to the CIN rules', () => {
    const cin = 'U72200TS2027PTC190046'
    expect(reportFor(cin, 2026).counts.invalid).toBe(1)
    expect(reportFor(cin, 2027).counts.valid).toBe(1)
  })

  it('keeps every position error', () => {
    expect(only('172200TS2024PTC19O04X').issues.map((issue) => issue.position)).toEqual([1, 18, 21])
  })

  it('names an invisible character inside a number and suggests the number without it', () => {
    expect(only('U72200\u200BTS2024PTC190046')).toMatchObject({
      status: 'invalid',
      issues: [{ code: 'WRONG_SEPARATOR', message: 'CIN must not contain separators, found an invisible character' }],
      suggestion: { text: VALID },
    })
  })

  it('does not accept a character that only becomes a letter in uppercase', () => {
    expect(only('U72200TS2024GO\u0131190046')).toMatchObject({ status: 'invalid', issues: [{ position: 15 }] })
  })

  describe('duplicates', () => {
    it.each([
      [VALID, 'valid'],
      [WARNING, 'valid-with-warnings'],
      [INVALID, 'invalid'],
      ['F00123', 'invalid'],
      ['hello', 'invalid'],
    ])('keeps the full result of a repeated %s', (line, status) => {
      const { results, counts } = check(line, line)
      const [first, second] = results
      expect(first).toMatchObject({ status, duplicateOfLine: null })
      expect(second).toEqual({ ...first, lineNumber: 2, duplicateOfLine: 1 })
      expect(counts).toMatchObject({ total: 2, [status]: 2, duplicates: 1 })
    })

    it('always points to the first occurrence, using original line numbers', () => {
      const { results, counts } = check('', VALID, '', VALID, 'AAB-2602', VALID)
      expect(results.map((r) => [r.lineNumber, r.duplicateOfLine])).toEqual([
        [2, null],
        [4, 2],
        [5, null],
        [6, 2],
      ])
      expect(counts.duplicates).toBe(2)
    })

    it('ignores differences that cleaning removes, and keeps each original', () => {
      const { results } = check(VALID, `  ${VALID.toLowerCase()}\t`)
      expect(results[1]).toMatchObject({ original: `  ${VALID.toLowerCase()}\t`, duplicateOfLine: 1 })
    })

    it.each([
      ['a missing hyphen', 'AAB-2602', 'AAB2602'],
      ['only the same registration number', VALID, 'U72200KA2024PTC190046'],
    ])('does not match numbers with %s', (_name, first, second) => {
      expect(check(first, second).counts.duplicates).toBe(0)
    })

    it.each(['__proto__', 'constructor', 'toString'])('handles the text %s safely', (line) => {
      expect(check(line, line).results.map((r) => r.duplicateOfLine)).toEqual([null, 1])
    })
  })

  it('gives every line exactly one status, and counts duplicates separately', () => {
    const lines = [VALID, WARNING, INVALID, 'AAB-2602', 'F00123', 'hello', 'AAB2602']
    // Repeats each line a different number of times: 1 of the first, 2 of the second, and so on.
    const { results, counts } = check(...lines.flatMap((line, index) => Array<string>(index + 1).fill(line)))
    const withStatus = (status: string) => results.filter((result) => result.status === status).length

    expect(counts).toEqual({ total: 28, valid: 5, 'valid-with-warnings': 2, invalid: 21, duplicates: 21 })
    expect(counts.valid + counts['valid-with-warnings'] + counts.invalid).toBe(counts.total)
    expect(results).toHaveLength(counts.total)
    expect(withStatus('valid')).toBe(counts.valid)
    expect(withStatus('valid-with-warnings')).toBe(counts['valid-with-warnings'])
    expect(withStatus('invalid')).toBe(counts.invalid)
    expect(results.filter((result) => result.duplicateOfLine !== null)).toHaveLength(counts.duplicates)
    expect(counts.total - counts.duplicates).toBe(lines.length)
  })

  it('gives the same report each time and leaves earlier reports alone', () => {
    const first = check(VALID, INVALID, VALID)
    const copy = structuredClone(first)
    expect(check(VALID, INVALID, VALID)).toEqual(copy)
    expect(first).toEqual(copy)
  })

  it('keeps every line, number and count in a list of 50,000', () => {
    const lines = Array.from({ length: 50_000 }, (_, index) => {
      if (index % 10 === 9) return VALID
      const number = String(index).padStart(6, '0')
      return `${index % 10 === 8 ? 'X' : 'U'}72200TS2023PTC${number}`
    })
    const { results, counts } = reportFor(lines.join('\r\n'))

    // Registration numbers are never 000000 except on the first line, which therefore has a warning.
    expect(counts).toEqual({
      total: 50_000,
      valid: 44_999,
      'valid-with-warnings': 1,
      invalid: 5_000,
      duplicates: 4_999,
    })
    expect(results.every((r, index) => r.lineNumber === index + 1 && r.original === lines[index])).toBe(true)
    expect(results.at(-1)).toMatchObject({ status: 'valid', duplicateOfLine: 10 })
  })
})
