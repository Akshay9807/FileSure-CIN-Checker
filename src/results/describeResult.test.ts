import { describe, expect, it } from 'vitest'
import { checkIdentifiers, type LineResult } from '../engine/index.ts'
import {
  decodedFields,
  entityType,
  expectedFormat,
  hasShiftedPositions,
  markWrongCharacters,
  shownText,
  summarise,
} from './describeResult.ts'

function resultOf(line: string): LineResult {
  const outcome = checkIdentifiers(line, { currentYear: 2026 })
  if (!outcome.ok) throw new Error(outcome.error.message)
  return outcome.report.results[0]
}
const wrongIn = (line: string) =>
  markWrongCharacters(resultOf(line))
    ?.filter((mark) => mark.isWrong)
    .map((mark) => mark.character)

describe('summarise', () => {
  it.each([
    ['U72200TS2024PTC190046', 'Unlisted · Telangana · 2024 · Private company'],
    ['AAB-2602', 'Limited liability partnership'],
    ['AAB2602', 'The hyphen after the third letter is missing'],
    ['U72200TS2O24PTC190O46', 'Position 10 must be a digit, found O (+1 more)'],
    ['U7220OTSZ0Z4PTCI9OO46', '6 positions do not match the CIN pattern'],
    ['L00000DL2018PTC334455', 'Industry code 00000 does not describe a specific industry (+1 more)'],
    ['F00123', 'This looks like a foreign company number, which is not supported'],
    ['hello', 'Not recognised as a CIN or LLPIN'],
  ])('describes %s', (line, expected) => {
    expect(summarise(resultOf(line))).toBe(expected)
  })
})

describe('markWrongCharacters', () => {
  it('marks the characters the engine names', () => {
    expect(wrongIn('U72200TS2O24PTC190O46')).toEqual(['O', 'O'])
    expect(wrongIn('AAB/26O2')).toEqual(['/', 'O'])
  })

  it('counts a character outside the basic set as one', () => {
    expect(wrongIn('U72200TS😀024PTC190O46')).toEqual(['😀', 'O'])
  })

  it.each(['U72200TS2024PTC190046', 'U72200TS2024PTC19004', 'U72200-TS2O24PTC190046', 'AABO-602', 'hello'])(
    'marks nothing in %s, where there is no reliable position',
    (line) => {
      expect(markWrongCharacters(resultOf(line))).toBeNull()
    },
  )

  it('says positions are shifted only when separators were corrected', () => {
    expect(hasShiftedPositions(resultOf('U72200-TS2O24PTC190046'))).toBe(true)
    expect(hasShiftedPositions(resultOf('U72200TS2O24PTC190046'))).toBe(false)
    expect(hasShiftedPositions(resultOf('AAB2602'))).toBe(false)
  })
})

describe('entityType', () => {
  it.each([
    ['U72200TS2024PTC190046', 'Company (CIN)'],
    ['U72200TS0000PTC190046', 'Company (CIN)'],
    ['AAB-2602', 'Limited liability partnership (LLPIN)'],
    ['X72200TS2024PTC190046', null],
    ['F00123', null],
    ['hello', null],
  ])('of %s is %j', (line, expected) => {
    expect(entityType(resultOf(line))).toBe(expected)
  })
})

describe('expectedFormat', () => {
  it('is given only for a line that looks like one type', () => {
    expect(expectedFormat(resultOf('AAB2602'))).toBe('This looks like an LLPIN. Expected: 3 letters, a hyphen, 4 digits.')
    expect(expectedFormat(resultOf('X72200TS2024PTC190046'))).toMatch(/^This looks like a CIN\. Expected: L or U,/)
    expect(expectedFormat(resultOf('hello'))).toBeNull()
    // The pattern matches, and only the year is wrong.
    expect(expectedFormat(resultOf('U72200TS0000PTC190046'))).toBeNull()
  })
})

describe('shownText', () => {
  it('keeps the text as typed, without the spaces around it', () => {
    expect(shownText(resultOf('  u72200ts2024ptc190046 '))).toBe('u72200ts2024ptc190046')
  })

  it('shortens a very long line without splitting a character', () => {
    expect(shownText(resultOf('A'.repeat(80)))).toBe('A'.repeat(80))
    expect(shownText(resultOf('😀'.repeat(500_000)))).toBe(`${'😀'.repeat(80)}…`)
  })
})

describe('decodedFields', () => {
  const fieldsOf = (line: string) => {
    const { cleaned, details } = resultOf(line)
    if (details?.type !== 'CIN') throw new Error('Expected a CIN')
    return decodedFields(cleaned, details)
  }

  it('decodes every part, and the codes join up to the whole CIN', () => {
    const fields = fieldsOf('u72200ts2024ptc190046')
    expect(fields.map((field) => field.meaning)).toEqual([
      'Unlisted',
      'Not decoded',
      'Telangana',
      'Year',
      'Private company',
      'Number',
    ])
    expect(fields.map((field) => field.code).join('')).toBe('U72200TS2024PTC190046')
  })

  it('never invents a meaning for an unknown code or year', () => {
    expect(fieldsOf('U72200ZZ9999QQQ190046').map((field) => field.meaning)).toEqual([
      'Unlisted',
      'Not decoded',
      'Not in our list',
      'Not a real year',
      'Not in our list',
      'Number',
    ])
  })

  it('keeps the leading zero of an unlikely year', () => {
    expect(fieldsOf('U72200TS0999PTC190046')[3].code).toBe('0999')
  })
})
