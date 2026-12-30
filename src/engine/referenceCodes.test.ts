import { describe, expect, it } from 'vitest'
import { COMPANY_TYPE_CODES, lookUpCompanyType, lookUpState, STATE_CODES, UNUSUAL_WHEN_LISTED } from './referenceCodes.ts'

describe('reference codes', () => {
  it('holds the 47 state codes and 12 company types from the research', () => {
    expect(STATE_CODES).toHaveLength(47)
    expect(COMPANY_TYPE_CODES).toHaveLength(12)
  })

  it('uses well-formed codes', () => {
    expect(STATE_CODES.filter((code) => !/^[A-Z]{2}$/.test(code))).toEqual([])
    expect(COMPANY_TYPE_CODES.filter((code) => !/^[A-Z]{3}$/.test(code))).toEqual([])
  })

  it('returns the raw code when it is unknown', () => {
    expect(lookUpState('CG')).toEqual({ code: 'CG', name: null, note: null })
    expect(lookUpCompanyType('XYZ')).toEqual({ code: 'XYZ', name: null, note: null })
  })

  it('only flags listed types that exist', () => {
    expect([...UNUSUAL_WHEN_LISTED].filter((code) => !COMPANY_TYPE_CODES.includes(code))).toEqual([])
  })
})
