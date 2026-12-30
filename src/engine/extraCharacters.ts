import { cleanLine } from './clean.ts'
import type { Issue } from './types.ts'

/** Such as 1. or 1) or (1), and only before a letter, because a CIN or LLPIN never starts with a digit. */
const LIST_NUMBER = /^(?:\d+[.)]|\(\d+\))(?=\s*["'“”‘’]*\s*[A-Z])/
const QUOTE_AT_START = /^["'“”‘’]+/
const QUOTE_AT_END = /["'“”‘’]+$/
const COMMA_AT_END = /,+$/

/** Longer lines are not a number with a few extra characters, and could be slow to take apart. */
const LONGEST_LINE = 100

export interface ExtraCharacters {
  /** The line without the extra characters. Never applied to the user's text. */
  rest: string
  /** One for each kind of extra character. */
  issues: Issue[]
}

/** Finds list numbering, quotation marks and commas that were copied along with a number. */
export function findExtraCharacters(cleaned: string): ExtraCharacters {
  if (cleaned.length > LONGEST_LINE) return { rest: cleaned, issues: [] }

  let rest = cleaned
  let listNumber = ''
  let startQuote = ''
  let endQuote = ''
  let commas = ''

  const take = (pattern: RegExp): string => {
    const found = pattern.exec(rest)?.[0] ?? ''
    if (found) rest = cleanLine(rest.replace(pattern, ''))
    return found
  }

  // Repeated, because they can be nested in any order, as in 1. "AAB-2602", or "AAB-2602,"
  for (let before = ''; before !== rest; ) {
    before = rest
    listNumber ||= take(LIST_NUMBER)
    startQuote += take(QUOTE_AT_START)
    endQuote += take(QUOTE_AT_END)
    commas += take(COMMA_AT_END)
  }

  const issues: Issue[] = []
  if (listNumber) issues.push(unexpected(`Unexpected list number at the start: ${listNumber}`))
  if (startQuote && endQuote) issues.push(unexpected(`Unexpected quotation marks around the number: ${startQuote} ${endQuote}`))
  else if (startQuote) issues.push(unexpected(`Unexpected quotation mark at the start: ${startQuote}`))
  else if (endQuote) issues.push(unexpected(`Unexpected quotation mark at the end: ${endQuote}`))
  if (commas) issues.push(unexpected(commas.length === 1 ? 'Unexpected comma at the end' : 'Unexpected commas at the end'))
  return { rest, issues }
}

function unexpected(message: string): Issue {
  return { code: 'UNEXPECTED_CHARACTER', severity: 'error', message }
}
