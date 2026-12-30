import type { InputLimitError } from './types.ts'

export const MAX_CHARACTERS = 1_200_000
/** Lines that are not empty, whether or not they are valid. */
export const MAX_IDENTIFIERS = 50_000

export function findCharacterLimitError(characters: number): InputLimitError | null {
  return characters > MAX_CHARACTERS
    ? { code: 'TOO_MANY_CHARACTERS', message: describe(characters, MAX_CHARACTERS, 'characters') }
    : null
}

export function findIdentifierLimitError(identifiers: number): InputLimitError | null {
  return identifiers > MAX_IDENTIFIERS
    ? { code: 'TOO_MANY_IDENTIFIERS', message: describe(identifiers, MAX_IDENTIFIERS, 'identifiers') }
    : null
}

function describe(found: number, limit: number, unit: string): string {
  const format = (value: number) => value.toLocaleString('en-US')
  return (
    `Nothing was checked. This list has ${format(found)} ${unit}, and the limit is ${format(limit)}. ` +
    'Split it into smaller lists. Repeats are only found within the same list.'
  )
}
