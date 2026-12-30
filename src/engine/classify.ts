import { removeSeparators } from './format.ts'
import type { IdentifierType } from './types.ts'

export type LineKind = IdentifierType | 'foreign-company' | 'several-identifiers' | 'unrecognised'

const COMPLETE_IDENTIFIER = /\b(?:[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}|[A-Z]{3}-\d{4})\b/g

/** Decides which rules to run on a cleaned line. It does not decide whether the line is valid. */
export function classify(cleaned: string): LineKind {
  // Checked first, because three LLPINs on one line have as many characters as a CIN.
  if ((cleaned.match(COMPLETE_IDENTIFIER)?.length ?? 0) > 1) return 'several-identifiers'

  const compact = removeSeparators(cleaned)
  if (/^F\d{5}$/.test(compact)) return 'foreign-company'
  if (!/[A-Z]/.test(compact) || !/\d/.test(compact)) return 'unrecognised'

  // The ranges are wider than the exact lengths, so a number with a few typos still gets specific errors.
  const length = [...compact].length
  if (length >= 18 && length <= 24) return 'CIN'
  if (length >= 6 && length <= 8) return 'LLPIN'
  return 'unrecognised'
}
