export type IdentifierType = 'CIN' | 'LLPIN'

/** Confirmed = the full character pattern matches. It does not mean the entity exists. */
export type Identification =
  | { state: 'confirmed'; type: IdentifierType }
  | { state: 'inferred'; type: IdentifierType }
  | { state: 'foreign-company' }
  | { state: 'unrecognised' }

export type ResultStatus = 'valid' | 'valid-with-warnings' | 'invalid'

export type IssueCode =
  | 'WRONG_LENGTH'
  | 'WRONG_CHARACTER'
  | 'MISSING_HYPHEN'
  | 'MISPLACED_HYPHEN'
  | 'WRONG_SEPARATOR'
  | 'UNEXPECTED_CHARACTER'
  | 'YEAR_ZERO'
  | 'YEAR_IN_FUTURE'
  | 'UNSUPPORTED_FOREIGN_NUMBER'
  | 'SEVERAL_IDENTIFIERS'
  | 'UNRECOGNISED'
  | 'UNKNOWN_STATE_CODE'
  | 'UNKNOWN_COMPANY_TYPE'
  | 'PLACEHOLDER_YEAR'
  | 'UNLIKELY_YEAR'
  | 'PLACEHOLDER_INDUSTRY_CODE'
  | 'ZERO_REGISTRATION_NUMBER'
  | 'UNUSUAL_LISTED_TYPE'

export interface Issue {
  code: IssueCode
  severity: 'error' | 'warning'
  message: string
  /** Counted from 1, in the expected format. */
  position?: number
}

export interface CodeLookup {
  code: string
  /** Null when the code is not in our reference list. */
  name: string | null
  /** Extra context, such as a specific registrar office. */
  note: string | null
}

export interface CinDetails {
  type: 'CIN'
  listingStatus: 'Listed' | 'Unlisted'
  industryCode: string
  state: CodeLookup
  /** Null for 0000 and for the placeholder 9999. */
  incorporationYear: number | null
  companyType: CodeLookup
  registrationNumber: string
}

/** An LLPIN encodes nothing beyond the fact that the entity is an LLP. */
export interface LlpinDetails {
  type: 'LLPIN'
}

/**
 * The same number with the separators corrected and extra characters, such as quotation marks, left out.
 * It says nothing about whether that number exists, so always show the message with the text.
 */
export interface FormatSuggestion {
  text: string
  message: string
}

/** The result of checking one identifier. */
export interface IdentifierCheck {
  identification: Identification
  status: ResultStatus
  /** Every problem found. Never shortened; the interface decides what to show first. */
  issues: Issue[]
  /** Null unless the type is confirmed. */
  details: CinDetails | LlpinDetails | null
  /** Never applied automatically, and it does not change the status. */
  suggestion: FormatSuggestion | null
}

export interface LineResult extends IdentifierCheck {
  /** Counted from 1, including empty lines. */
  lineNumber: number
  /** The line exactly as typed, without its line ending. */
  original: string
  cleaned: string
  /** The first line with the same cleaned text, or null. It never affects the status. */
  duplicateOfLine: number | null
}

export interface CheckReport {
  /** One result for each line that is not empty, in input order. */
  results: LineResult[]
  /** Duplicates counts the repeats, not the first occurrence. Repeats are also in the status counts. */
  counts: Record<ResultStatus, number> & { total: number; duplicates: number }
}

export interface InputLimitError {
  code: 'TOO_MANY_CHARACTERS' | 'TOO_MANY_IDENTIFIERS'
  message: string
}

/** Check `ok` first: there is a report only when the whole list was within the limits. */
export type CheckOutcome = { ok: true; report: CheckReport } | { ok: false; error: InputLimitError }

export interface CheckOptions {
  /** Pass yearInIndia(new Date()). The engine never reads the clock itself. */
  currentYear: number
}
