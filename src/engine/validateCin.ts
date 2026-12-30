import { checkFormat, describeCharacter, DIGIT, LETTER, LISTING, repeat, type Format } from './format.ts'
import { lookUpCompanyType, lookUpState, UNUSUAL_WHEN_LISTED } from './referenceCodes.ts'
import { statusFrom } from './status.ts'
import type { CheckOptions, CinDetails, IdentifierCheck, Issue, IssueCode } from './types.ts'

const CIN_FORMAT: Format = {
  slots: [
    LISTING,
    ...repeat(DIGIT, 5), // industry code
    ...repeat(LETTER, 2), // state code
    ...repeat(DIGIT, 4), // incorporation year
    ...repeat(LETTER, 3), // company type
    ...repeat(DIGIT, 6), // registration number
  ],
  addSeparators: (compact) => compact,
  describeLength: (found) => `CIN has ${found} characters without separators, expected 21`,
  separatorIssue: ([first]) => ({
    code: 'WRONG_SEPARATOR',
    severity: 'error',
    message: `CIN must not contain separators, found ${describeCharacter(first.character)}`,
  }),
}

/** Seen in a mirrored registry record where the real year is missing. */
const PLACEHOLDER_YEAR = 9999

/** Checks one CIN that is already trimmed and in uppercase. */
export function validateCin(text: string, options: CheckOptions): IdentifierCheck {
  const { issues, suggestion } = checkFormat(text, CIN_FORMAT)

  if (issues.length > 0) {
    // Do not suggest a correction that would itself be invalid.
    const corrected = suggestion ? validateCin(suggestion.text, options) : null
    const furtherErrors = corrected?.issues.filter((issue) => issue.severity === 'error') ?? []
    return {
      identification: { state: 'inferred', type: 'CIN' },
      status: 'invalid',
      issues: [...issues, ...furtherErrors],
      details: null,
      suggestion: furtherErrors.length > 0 ? null : suggestion,
    }
  }

  const yearText = text.slice(8, 12)
  const year = Number(yearText)
  const details: CinDetails = {
    type: 'CIN',
    listingStatus: text[0] === 'L' ? 'Listed' : 'Unlisted',
    industryCode: text.slice(1, 6),
    state: lookUpState(text.slice(6, 8)),
    incorporationYear: year === 0 || year === PLACEHOLDER_YEAR ? null : year,
    companyType: lookUpCompanyType(text.slice(12, 15)),
    registrationNumber: text.slice(15),
  }
  const found = [...checkYear(yearText, options.currentYear), ...findWarnings(details)]

  return {
    identification: { state: 'confirmed', type: 'CIN' },
    status: statusFrom(found),
    issues: found,
    details,
    suggestion: null,
  }
}

function checkYear(yearText: string, currentYear: number): Issue[] {
  const year = Number(yearText)
  if (year === 0) {
    return [{ code: 'YEAR_ZERO', severity: 'error', message: 'Incorporation year cannot be 0000' }]
  }
  if (year === PLACEHOLDER_YEAR) {
    return [warning('PLACEHOLDER_YEAR', 'Year 9999 is a placeholder, so the real incorporation year is unknown')]
  }
  if (year > currentYear) {
    return [
      { code: 'YEAR_IN_FUTURE', severity: 'error', message: `Incorporation year ${yearText} is in the future` },
    ]
  }
  // There is no known official minimum, so other old years are accepted as they are.
  if (year < 1000) {
    return [warning('UNLIKELY_YEAR', `Incorporation year ${yearText} starts with 0, which is probably a typo`)]
  }
  return []
}

function findWarnings(details: CinDetails): Issue[] {
  const { state, companyType, industryCode, registrationNumber, listingStatus } = details
  const warnings: Issue[] = []

  if (state.name === null) {
    warnings.push(warning('UNKNOWN_STATE_CODE', `State code ${state.code} is not in our reference list`))
  }
  if (companyType.name === null) {
    warnings.push(
      warning('UNKNOWN_COMPANY_TYPE', `Company type code ${companyType.code} is not in our reference list`),
    )
  }
  if (industryCode === '00000' || industryCode === '99999') {
    warnings.push(
      warning('PLACEHOLDER_INDUSTRY_CODE', `Industry code ${industryCode} does not describe a specific industry`),
    )
  }
  if (registrationNumber === '000000') {
    warnings.push(warning('ZERO_REGISTRATION_NUMBER', 'Registration number 000000 is unusual'))
  }
  if (listingStatus === 'Listed' && UNUSUAL_WHEN_LISTED.has(companyType.code)) {
    warnings.push(
      warning('UNUSUAL_LISTED_TYPE', `A listed company does not usually have the type ${companyType.code}`),
    )
  }
  return warnings
}

function warning(code: IssueCode, message: string): Issue {
  return { code, severity: 'warning', message }
}
