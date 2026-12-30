import { classify, type LineKind } from './classify.ts'
import { cleanLines, type CleanLine } from './clean.ts'
import { findExtraCharacters } from './extraCharacters.ts'
import { suggest } from './format.ts'
import { findCharacterLimitError, findIdentifierLimitError } from './inputLimits.ts'
import type { CheckOptions, CheckOutcome, CheckReport, IdentifierCheck, IssueCode, LineResult } from './types.ts'
import { validateCin } from './validateCin.ts'
import { validateLlpin } from './validateLlpin.ts'

/**
 * Checks a pasted list with one identifier per line. Every line that is not empty gets one result.
 * A list over a limit is refused as a whole, never shortened.
 */
export function checkIdentifiers(text: string, options: CheckOptions): CheckOutcome {
  // Checked first, so an extremely large paste is refused without splitting it into lines.
  const characterError = findCharacterLimitError(text.length)
  if (characterError) return { ok: false, error: characterError }

  const lines = cleanLines(text)
  const identifierError = findIdentifierLimitError(lines.length)
  if (identifierError) return { ok: false, error: identifierError }

  return { ok: true, report: checkLines(lines, options) }
}

function checkLines(lines: CleanLine[], options: CheckOptions): CheckReport {
  const counts: CheckReport['counts'] = {
    total: 0,
    valid: 0,
    'valid-with-warnings': 0,
    invalid: 0,
    duplicates: 0,
  }
  const firstLines = new Map<string, number>()

  const results = lines.map((line): LineResult => {
    const check = checkLine(line.cleaned, options)
    const duplicateOfLine = firstLines.get(line.cleaned) ?? null

    counts.total += 1
    counts[check.status] += 1
    if (duplicateOfLine === null) firstLines.set(line.cleaned, line.lineNumber)
    else counts.duplicates += 1

    return { ...line, ...check, duplicateOfLine }
  })

  return { results, counts }
}

function checkLine(cleaned: string, options: CheckOptions): IdentifierCheck {
  const kind = classify(cleaned)
  if (kind === 'several-identifiers') return checkAs(kind, cleaned, options)

  const { rest, issues } = findExtraCharacters(cleaned)
  const restKind = classify(rest)
  // Naming a stray comma does not help when the rest is not a CIN or LLPIN either.
  if (issues.length === 0 || restKind === 'unrecognised') return checkAs(kind, cleaned, options)

  const check = checkAs(restKind, rest, options)
  const errors = check.issues.filter((issue) => issue.severity === 'error')
  return {
    // The line as typed does not match the format, so the type is not confirmed.
    identification: 'type' in check.identification ? { ...check.identification, state: 'inferred' } : check.identification,
    status: 'invalid',
    issues: [...issues, ...errors],
    details: null,
    suggestion: errors.length === 0 ? suggest(rest) : check.suggestion,
  }
}

function checkAs(kind: LineKind, cleaned: string, options: CheckOptions): IdentifierCheck {
  switch (kind) {
    case 'CIN':
      return validateCin(cleaned, options)
    case 'LLPIN':
      return validateLlpin(cleaned)
    case 'foreign-company':
      return reject(
        'foreign-company',
        'UNSUPPORTED_FOREIGN_NUMBER',
        'This looks like a foreign company number, which is not supported',
      )
    case 'several-identifiers':
      return reject('unrecognised', 'SEVERAL_IDENTIFIERS', 'Enter one identifier per line. This line has more than one')
    case 'unrecognised':
      return reject('unrecognised', 'UNRECOGNISED', 'Not recognised as a CIN or LLPIN')
  }
}

function reject(state: 'foreign-company' | 'unrecognised', code: IssueCode, message: string): IdentifierCheck {
  return {
    identification: { state },
    status: 'invalid',
    issues: [{ code, severity: 'error', message }],
    details: null,
    suggestion: null,
  }
}
