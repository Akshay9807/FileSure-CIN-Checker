import { describe, expect, it } from 'vitest'
import type { CinDetails, IssueCode } from './types.ts'
import { validateCin } from './validateCin.ts'

const check = (text: string) => validateCin(text, { currentYear: 2026 })
const codes = (text: string) => check(text).issues.map((issue) => issue.code)
const withYear = (year: string) => `U72200TS${year}PTC190046`

describe('a well-formed CIN', () => {
  it('decodes every part', () => {
    expect(check('U72200TS2024PTC190046')).toEqual({
      identification: { state: 'confirmed', type: 'CIN' },
      status: 'valid',
      issues: [],
      suggestion: null,
      details: {
        type: 'CIN',
        listingStatus: 'Unlisted',
        industryCode: '72200',
        state: { code: 'TS', name: 'Telangana', note: 'Newer code' },
        incorporationYear: 2024,
        companyType: { code: 'PTC', name: 'Private company', note: null },
        registrationNumber: '190046',
      },
    })
  })

  // Real CINs from published records, chosen for old years, rare types and 2026 codes.
  it.each([
    'U22121KL1889PTC000647',
    'U74300DL1996ULT082136',
    'U20293KA1975ULL002755',
    'U80300MH1986GAT039148',
    'U80301WB1947GAP015157',
    'U65910WB1993FLC060810',
    'L65110JK1938SGC000048',
    'L32309KA1954GOI000787',
    'U45203LH2007PLC002732',
    'U92490LD2018GOI024313',
    'U63030SK2016PTC013231',
    'U47594DC2026PTC472736',
    'U46620MR2026PTC480622',
    'U88900ME2026NPL473554',
    'U46521UW2026PTC250395',
    'U85500WR2026NPL294217',
  ])('accepts %s without warnings', (cin) => {
    expect(check(cin)).toMatchObject({ status: 'valid', issues: [] })
  })
})

describe('incorporation year', () => {
  it.each<[string, string, IssueCode[], number | null]>([
    ['0000', 'invalid', ['YEAR_ZERO'], null],
    ['0001', 'valid-with-warnings', ['UNLIKELY_YEAR'], 1],
    ['0999', 'valid-with-warnings', ['UNLIKELY_YEAR'], 999],
    ['1000', 'valid', [], 1000],
    ['1863', 'valid', [], 1863],
    ['2026', 'valid', [], 2026],
    ['2027', 'invalid', ['YEAR_IN_FUTURE'], 2027],
    ['9998', 'invalid', ['YEAR_IN_FUTURE'], 9998],
    ['9999', 'valid-with-warnings', ['PLACEHOLDER_YEAR'], null],
  ])('%s is %s', (year, status, expectedCodes, decodedYear) => {
    const result = check(withYear(year))
    expect(result.status).toBe(status)
    expect(result.issues.map((issue) => issue.code)).toEqual(expectedCodes)
    expect(result.identification.state).toBe('confirmed')
    expect((result.details as CinDetails).incorporationYear).toBe(decodedYear)
  })

  it('uses the year it is given, not the clock', () => {
    expect(validateCin(withYear('2027'), { currentYear: 2027 }).status).toBe('valid')
  })
})

describe('warnings', () => {
  it.each<[string, IssueCode]>([
    ['U72200CG2024PTC190046', 'UNKNOWN_STATE_CODE'],
    ['U72200TS2024XYZ190046', 'UNKNOWN_COMPANY_TYPE'],
    ['U00000TS2024PTC190046', 'PLACEHOLDER_INDUSTRY_CODE'],
    ['U99999TS2024PTC190046', 'PLACEHOLDER_INDUSTRY_CODE'],
    ['U72200TS2024PTC000000', 'ZERO_REGISTRATION_NUMBER'],
  ])('%s gives %s', (cin, code) => {
    expect(check(cin).status).toBe('valid-with-warnings')
    expect(codes(cin)).toEqual([code])
  })

  it.each(['PTC', 'OPC', 'FTC', 'GAT', 'ULT', 'NPL'])('flags a listed %s', (type) => {
    expect(codes(`L72200TS2024${type}190046`)).toEqual(['UNUSUAL_LISTED_TYPE'])
  })

  it.each(['PLC', 'GOI', 'SGC', 'FLC', 'GAP', 'ULL'])('does not flag a listed %s', (type) => {
    expect(check(`L72200TS2024${type}190046`).status).toBe('valid')
  })

  it('keeps every warning', () => {
    expect(codes('L00000XX9999PTC000000')).toEqual([
      'PLACEHOLDER_YEAR',
      'UNKNOWN_STATE_CODE',
      'PLACEHOLDER_INDUSTRY_CODE',
      'ZERO_REGISTRATION_NUMBER',
      'UNUSUAL_LISTED_TYPE',
    ])
  })

  it('stays invalid when an error comes with warnings', () => {
    expect(check('U00000XX0000PTC190046').status).toBe('invalid')
  })
})

describe('a malformed CIN', () => {
  it('names the wrong listing character and keeps the type inferred', () => {
    expect(check('X72200TS2024PTC190046')).toEqual({
      identification: { state: 'inferred', type: 'CIN' },
      status: 'invalid',
      issues: [
        {
          code: 'WRONG_CHARACTER',
          severity: 'error',
          message: 'Position 1 must be L or U, found X',
          position: 1,
        },
      ],
      details: null,
      suggestion: null,
    })
  })

  it.each([
    ['U72200TS2024PTC19004', 'CIN has 20 characters without separators, expected 21'],
    ['U72200TS2024PTC1900466', 'CIN has 22 characters without separators, expected 21'],
    ['X72200TS2024PTC19004', 'CIN has 20 characters without separators, expected 21'],
    ['', 'CIN has 0 characters without separators, expected 21'],
  ])('reports only the length for "%s"', (cin, message) => {
    expect(check(cin).issues).toEqual([{ code: 'WRONG_LENGTH', severity: 'error', message }])
  })

  it('keeps all wrong positions, even when there are many', () => {
    const { issues } = check('1ABCDETS2024123190046')
    expect(issues.map((issue) => issue.position)).toEqual([1, 2, 3, 4, 5, 6, 13, 14, 15])
  })

  it('does not swap the letter O and the digit 0', () => {
    expect(check('U722O0TS2024PTC190046').issues[0].message).toBe('Position 5 must be a digit, found O')
  })

  it('rejects lowercase and non-Latin characters, because cleaning happens earlier', () => {
    expect(check('u72200TS2024PTC190046').status).toBe('invalid')
    expect(check('U7220०TS2024PTC190046').status).toBe('invalid')
  })

  it.each(['U72200 TS2024 PTC190046', 'U72200-TS-2024-PTC-190046', 'U72200\u2013TS2024PTC190046', 'U72200/TS/2024/PTC/190046'])(
    'suggests a correction for "%s" but stays invalid',
    (cin) => {
      expect(check(cin)).toMatchObject({
        identification: { state: 'inferred', type: 'CIN' },
        status: 'invalid',
        suggestion: { text: 'U72200TS2024PTC190046', message: expect.stringContaining('Formatting suggestion only') },
        details: null,
      })
      expect(codes(cin)).toEqual(['WRONG_SEPARATOR'])
    },
  )

  it('does not suggest a correction that is also invalid', () => {
    const result = check('U72200 TS2027 PTC190046')
    expect(result.suggestion).toBeNull()
    expect(codes('U72200 TS2027 PTC190046')).toEqual(['WRONG_SEPARATOR', 'YEAR_IN_FUTURE'])
  })

  it('reports separators and wrong characters together', () => {
    expect(codes('X72200 TS2024 PTC190046')).toEqual(['WRONG_SEPARATOR', 'WRONG_CHARACTER'])
  })

  it.each(['U72200TS2024-PTC19004', 'U72200-TS2024PTC19004', 'U72200 TS2024PTC19004'])(
    'does not invent position errors when a separator hides a missing character in "%s"',
    (cin) => {
      expect(check(cin).issues).toMatchObject([
        { code: 'WRONG_LENGTH', message: 'CIN has 20 characters without separators, expected 21' },
      ])
    },
  )

  it('names both positions when two characters are misplaced', () => {
    expect(check('72200UTS2024PTC190046').issues.map((issue) => issue.message)).toEqual([
      'Position 1 must be L or U, found 7',
      'Position 6 must be a digit, found U',
    ])
  })

  it.each([
    ['U72200 TS2024PTC190046', 'a space'],
    ['U72200-TS2024PTC190046', 'a hyphen'],
    ['U72200/TS2024PTC190046', '/'],
  ])('names the separator found in "%s"', (cin, found) => {
    expect(check(cin).issues[0].message).toBe(`CIN must not contain separators, found ${found}`)
  })
})
