import { checkFormat, describeCharacter, DIGIT, HYPHEN, LETTER, repeat, type Format, type Separator } from './format.ts'
import { statusFrom } from './status.ts'
import type { IdentifierCheck, Issue } from './types.ts'

const LLPIN_FORMAT: Format = {
  slots: [...repeat(LETTER, 3), HYPHEN, ...repeat(DIGIT, 4)],
  addSeparators: (compact) => `${compact.slice(0, 3)}-${compact.slice(3)}`,
  describeLength: (found) => `LLPIN has ${found} characters without separators, expected 7`,
  separatorIssue: describeSeparators,
}

/** Checks one LLPIN that is already trimmed and in uppercase. */
export function validateLlpin(text: string): IdentifierCheck {
  const { issues, suggestion } = checkFormat(text, LLPIN_FORMAT)
  const matches = issues.length === 0
  return {
    identification: { state: matches ? 'confirmed' : 'inferred', type: 'LLPIN' },
    status: statusFrom(issues),
    issues,
    details: matches ? { type: 'LLPIN' } : null,
    suggestion,
  }
}

function describeSeparators(typed: readonly Separator[]): Issue {
  if (typed.length === 0) {
    return { code: 'MISSING_HYPHEN', severity: 'error', message: 'The hyphen after the third letter is missing' }
  }
  const [{ character, index }] = typed
  if (typed.length === 1 && index === 3) {
    const message = `Position 4 must be a hyphen, found ${describeCharacter(character)}`
    return { code: 'WRONG_SEPARATOR', severity: 'error', message, position: 4 }
  }
  if (typed.length === 1 && character === '-') {
    const message = 'The hyphen is in the wrong place. It must come after the third letter'
    return { code: 'MISPLACED_HYPHEN', severity: 'error', message }
  }
  const message = 'Use one hyphen, after the third letter, and no other separators'
  return { code: 'WRONG_SEPARATOR', severity: 'error', message }
}
