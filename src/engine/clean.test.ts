import { describe, expect, it } from 'vitest'
import { cleanLines } from './clean.ts'

const cleaned = (text: string) => cleanLines(text).map((line) => line.cleaned)
const numbered = (text: string) => cleanLines(text).map((line) => [line.lineNumber, line.cleaned])

describe('cleanLines', () => {
  it.each([
    ['Unix', '\n'],
    ['Windows', '\r\n'],
    ['old Mac', '\r'],
    ['Unicode line separator', '\u2028'],
    ['Unicode paragraph separator', '\u2029'],
  ])('splits on the %s line ending', (_name, ending) => {
    expect(numbered(['A1', '', 'B2', ''].join(ending))).toEqual([
      [1, 'A1'],
      [3, 'B2'],
    ])
  })

  it('counts lines correctly when line endings are mixed', () => {
    expect(numbered('A1\r\nB2\nC3\rD4\r\n\r\nE5\n\rF6')).toEqual([
      [1, 'A1'],
      [2, 'B2'],
      [3, 'C3'],
      [4, 'D4'],
      [6, 'E5'],
      [8, 'F6'],
    ])
  })

  it.each(['', ' ', '\n', '\r\n\r\n', ' \t \n\u00A0\n\u200B\uFEFF'])('returns nothing for empty text %j', (text) => {
    expect(cleanLines(text)).toEqual([])
  })

  it('skips lines that only look empty, and still counts them', () => {
    expect(numbered('\n   \n\t\n\u200B\nA1')).toEqual([[5, 'A1']])
  })

  it('keeps the original line exactly as typed', () => {
    expect(cleanLines('  aab-2602\t\r\n')).toEqual([{ lineNumber: 1, original: '  aab-2602\t', cleaned: 'AAB-2602' }])
  })

  it.each([
    ['spaces and tabs', ' \tA1\t '],
    ['a non-breaking space', '\u00A0A1\u00A0'],
    ['a byte order mark', '\uFEFFA1'],
    ['zero-width characters', '\u200BA1\u200D'],
    ['text direction marks', '\u202AA1\u202C'],
    ['control characters', '\u0000A1\u0007'],
  ])('removes %s at both ends', (_name, text) => {
    expect(cleaned(text)).toEqual(['A1'])
  })

  it('leaves everything between the ends alone', () => {
    expect(cleaned(' a - b\u200B c ')).toEqual(['A - B\u200B C'])
  })

  it('changes only a-z, so other characters cannot become plain letters', () => {
    expect(cleaned('go\u0131 \u00DF \uFB01 \u017F')).toEqual(['GO\u0131 \u00DF \uFB01 \u017F'])
  })

  it('handles one very long line', () => {
    const middle = ' '.repeat(1_000_000)
    expect(cleaned(`a${middle}b${middle}`)).toEqual([`A${middle}B`])
    expect(cleaned(`a${middle}`)).toEqual(['A'])
  })
})
