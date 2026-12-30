import type { CinDetails, IdentifierType, LineResult } from '../engine/index.ts'

const EXPECTED_FORMAT: Record<IdentifierType, string> = {
  CIN: 'L or U, 5 digits, 2 letters, 4 digits, 3 letters, 6 digits',
  LLPIN: '3 letters, a hyphen, 4 digits',
}

/** Keeps one extremely long line from filling the page. */
const LONGEST_SHOWN = 80

/** The line as typed, without spaces at the ends, shortened only if it is far too long to be an identifier. */
export function shownText(result: LineResult): string {
  // Cut before splitting into characters, so a line of a million characters costs nothing.
  const start = result.original.trim().slice(0, LONGEST_SHOWN * 2 + 1)
  const characters = [...start]
  return characters.length > LONGEST_SHOWN ? `${characters.slice(0, LONGEST_SHOWN).join('')}…` : start
}

/** One line for the closed row: the first problem, or what the number contains. */
export function summarise({ issues, details, identification }: LineResult): string {
  if (issues.length > 3 && issues.every((issue) => issue.position) && 'type' in identification) {
    return `${issues.length} positions do not match the ${identification.type} pattern`
  }
  if (issues.length > 0) {
    return issues.length === 1 ? issues[0].message : `${issues[0].message} (+${issues.length - 1} more)`
  }
  if (details?.type === 'CIN') {
    return [details.listingStatus, details.state.name, details.incorporationYear, details.companyType.name].join(' · ')
  }
  return 'Limited liability partnership'
}

/** Null unless the format matches, because until then the type is only a guess. */
export function entityType({ identification }: LineResult): string | null {
  if (identification.state !== 'confirmed') return null
  return identification.type === 'CIN' ? 'Company (CIN)' : 'Limited liability partnership (LLPIN)'
}

/** Null when the line only looked like neither type, or when its format is already right. */
export function expectedFormat({ identification }: LineResult): string | null {
  if (identification.state !== 'inferred') return null
  return `This looks like ${identification.type === 'CIN' ? 'a CIN' : 'an LLPIN'}. Expected: ${EXPECTED_FORMAT[identification.type]}.`
}

export interface MarkedCharacter {
  character: string
  isWrong: boolean
}

/**
 * The characters with the wrong ones marked. Null unless every problem has a position: otherwise the
 * engine counted positions after correcting separators, and they would point at the wrong characters here.
 */
export function markWrongCharacters({ cleaned, issues }: LineResult): MarkedCharacter[] | null {
  if (issues.length === 0 || !issues.every((issue) => issue.position)) return null
  const wrong = new Set(issues.map((issue) => issue.position))
  return [...cleaned].map((character, index) => ({ character, isWrong: wrong.has(index + 1) }))
}

/** True when positions are listed but cannot be marked, so the reader needs to know how they were counted. */
export function hasShiftedPositions({ issues }: LineResult): boolean {
  return issues.some((issue) => issue.position) && !issues.every((issue) => issue.position)
}

export interface DecodedField {
  label: string
  code: string
  meaning: string
  note: string | null
}

export function decodedFields(cleaned: string, details: CinDetails): DecodedField[] {
  const { listingStatus, industryCode, state, incorporationYear, companyType, registrationNumber } = details
  const unknown = 'Not in our list'
  return [
    { label: 'Listing', code: cleaned[0], meaning: listingStatus, note: null },
    { label: 'Industry code', code: industryCode, meaning: 'Not decoded', note: null },
    { label: 'State code', code: state.code, meaning: state.name ?? unknown, note: state.note },
    {
      label: 'Incorporated',
      // From the text, because the year as a number would lose a leading zero.
      code: cleaned.slice(8, 12),
      meaning: incorporationYear === null ? 'Not a real year' : 'Year',
      note: null,
    },
    { label: 'Company type', code: companyType.code, meaning: companyType.name ?? unknown, note: companyType.note },
    { label: 'Registration', code: registrationNumber, meaning: 'Number', note: null },
  ]
}
