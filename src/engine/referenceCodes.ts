import type { CodeLookup } from './types.ts'

type Entry = readonly [name: string, note?: string]

/**
 * Codes seen in published company records. No complete official list was found,
 * so an unknown code is a warning, never an error. Sources: research/README.md.
 */
const STATES = new Map<string, Entry>([
  ['AN', ['Andaman and Nicobar Islands']],
  ['AP', ['Andhra Pradesh']],
  ['AR', ['Arunachal Pradesh']],
  ['AS', ['Assam']],
  ['BR', ['Bihar']],
  ['CH', ['Chandigarh']],
  ['CT', ['Chhattisgarh']],
  ['DC', ['Delhi', 'Delhi-II registrar, from 2026']],
  ['DD', ['Daman and Diu']],
  ['DL', ['Delhi']],
  ['DN', ['Dadra and Nagar Haveli']],
  ['GA', ['Goa']],
  ['GJ', ['Gujarat']],
  ['HP', ['Himachal Pradesh']],
  ['HR', ['Haryana']],
  ['JH', ['Jharkhand']],
  ['JK', ['Jammu and Kashmir']],
  ['KA', ['Karnataka']],
  ['KL', ['Kerala']],
  ['LD', ['Lakshadweep']],
  ['LH', ['Ladakh']],
  ['ME', ['Maharashtra', 'Nagpur registrar, from 2026']],
  ['MH', ['Maharashtra']],
  ['ML', ['Meghalaya']],
  ['MN', ['Manipur']],
  ['MP', ['Madhya Pradesh']],
  ['MR', ['Maharashtra', 'Mumbai-II registrar, from 2026']],
  ['MZ', ['Mizoram']],
  ['NL', ['Nagaland']],
  ['OD', ['Odisha', 'Newer code']],
  ['OR', ['Odisha', 'Older code']],
  ['PB', ['Punjab']],
  ['PN', ['Maharashtra', 'Pune registrar']],
  ['PY', ['Puducherry']],
  ['RJ', ['Rajasthan']],
  ['SK', ['Sikkim']],
  ['TG', ['Telangana', 'Older code']],
  ['TN', ['Tamil Nadu']],
  ['TR', ['Tripura']],
  ['TS', ['Telangana', 'Newer code']],
  ['TZ', ['Tamil Nadu', 'Coimbatore registrar']],
  ['UP', ['Uttar Pradesh']],
  ['UR', ['Uttarakhand', 'Older code']],
  ['UT', ['Uttarakhand', 'Newer code']],
  ['UW', ['Uttar Pradesh', 'Uttar Pradesh-II registrar, from 2026']],
  ['WB', ['West Bengal']],
  ['WR', ['West Bengal', 'Kolkata-II registrar, from 2026']],
])

const COMPANY_TYPES = new Map<string, Entry>([
  ['PTC', ['Private company']],
  ['PLC', ['Public company']],
  ['OPC', ['One person company']],
  ['NPL', ['Not-for-profit company', 'Section 8, formerly Section 25']],
  ['GOI', ['Central government company']],
  ['SGC', ['State government company']],
  ['FTC', ['Private foreign company incorporated in India']],
  ['FLC', ['Public foreign company incorporated in India', 'Some sources say "financial lease company"']],
  ['GAP', ['Guarantee and association company, public']],
  ['GAT', ['Guarantee and association company, private']],
  ['ULL', ['Public company with unlimited liability']],
  ['ULT', ['Private company with unlimited liability']],
])

/** Private and not-for-profit types, which are unexpected on a listed company. */
export const UNUSUAL_WHEN_LISTED: ReadonlySet<string> = new Set(['PTC', 'OPC', 'FTC', 'GAT', 'ULT', 'NPL'])

export const STATE_CODES: readonly string[] = [...STATES.keys()]
export const COMPANY_TYPE_CODES: readonly string[] = [...COMPANY_TYPES.keys()]

export function lookUpState(code: string): CodeLookup {
  return lookUp(STATES, code)
}

export function lookUpCompanyType(code: string): CodeLookup {
  return lookUp(COMPANY_TYPES, code)
}

function lookUp(entries: ReadonlyMap<string, Entry>, code: string): CodeLookup {
  const [name = null, note = null] = entries.get(code) ?? []
  return { code, name, note }
}
