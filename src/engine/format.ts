import type { FormatSuggestion, Issue } from './types.ts'

interface Slot {
  accepts: RegExp
  expected: string
}

export const LETTER: Slot = { accepts: /^[A-Z]$/, expected: 'a letter' }
export const DIGIT: Slot = { accepts: /^[0-9]$/, expected: 'a digit' }
export const HYPHEN: Slot = { accepts: /^-$/, expected: 'a hyphen' }
export const LISTING: Slot = { accepts: /^[LU]$/, expected: 'L or U' }

export function repeat(slot: Slot, count: number): Slot[] {
  return Array.from({ length: count }, () => slot)
}

export interface Separator {
  character: string
  /** Counted from 0, in the text as typed. */
  index: number
}

export interface Format {
  slots: readonly Slot[]
  /** Puts hyphens where this format needs them, given text with no separators. */
  addSeparators: (compact: string) => string
  /** Explains what is wrong with the separators that were typed. */
  separatorIssue: (typed: readonly Separator[]) => Issue
  describeLength: (found: number) => string
}

/** Spaces, invisible characters, hyphens, long dashes, and symbols often typed in place of a hyphen. */
const SEPARATORS = /[\s\p{Cc}\p{Default_Ignorable_Code_Point}\u002D\u2010-\u2015\u2212/_.]/gu

export function removeSeparators(text: string): string {
  return text.replace(SEPARATORS, '')
}

export interface FormatCheck {
  /** Empty when the text matches the format. */
  issues: Issue[]
  /** Set only when separators are the sole problem. */
  suggestion: FormatSuggestion | null
}

export function checkFormat(text: string, format: Format): FormatCheck {
  // Correct the separators first, so a stray hyphen cannot shift the positions reported below.
  const compact = removeSeparators(text)
  const corrected = format.addSeparators(compact)
  const characters = [...corrected]

  // One missing character shifts all later ones, so position errors would be false here.
  if (characters.length !== format.slots.length) {
    const message = format.describeLength([...compact].length)
    return { issues: [{ code: 'WRONG_LENGTH', severity: 'error', message }], suggestion: null }
  }

  const issues = characters.flatMap((character, index) => checkSlot(character, index, format.slots[index]))
  if (corrected === text) return { issues, suggestion: null }

  const typed = [...text.matchAll(SEPARATORS)].map((match) => ({ character: match[0], index: match.index }))
  return {
    issues: [format.separatorIssue(typed), ...issues],
    suggestion: issues.length === 0 ? suggest(corrected) : null,
  }
}

export function describeCharacter(character: string): string {
  if (/\p{Default_Ignorable_Code_Point}|(?!\s)\p{Cc}/u.test(character)) return 'an invisible character'
  if (/\s/.test(character)) return 'a space'
  if (character === '-') return 'a hyphen'
  return /[\u2010-\u2015\u2212]/.test(character) ? `a different dash (${character})` : character
}

function checkSlot(character: string, index: number, slot: Slot): Issue[] {
  if (slot.accepts.test(character)) return []
  const position = index + 1
  const message = `Position ${position} must be ${slot.expected}, found ${describeCharacter(character)}`
  return [{ code: 'WRONG_CHARACTER', severity: 'error', message, position }]
}

export function suggest(text: string): FormatSuggestion {
  return { text, message: 'Formatting suggestion only. This number has not been checked against company records.' }
}
