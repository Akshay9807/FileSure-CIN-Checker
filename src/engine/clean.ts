export interface CleanLine {
  /** Counted from 1, including empty lines, so it matches the pasted text. */
  lineNumber: number
  /** The line exactly as typed, without its line ending. */
  original: string
  cleaned: string
}

/** Windows, Unix and old Mac line endings, and the two Unicode line separators. */
const LINE_ENDING = /\r\n|[\n\r\u2028\u2029]/

/** From the first visible character to the last one. */
const VISIBLE_PART = /[^\s\p{Cc}\p{Default_Ignorable_Code_Point}](?:.*[^\s\p{Cc}\p{Default_Ignorable_Code_Point}])?/su

/** Splits the pasted text into lines and leaves out the empty ones. */
export function cleanLines(text: string): CleanLine[] {
  return text
    .split(LINE_ENDING)
    .map((original, index) => ({ lineNumber: index + 1, original, cleaned: cleanLine(original) }))
    .filter((line) => line.cleaned !== '')
}

/** The number of lines that are not empty. */
export function countIdentifiers(text: string): number {
  return text.split(LINE_ENDING).filter((line) => VISIBLE_PART.test(line)).length
}

/** Removes spaces and invisible characters at both ends, and changes a-z to uppercase. */
export function cleanLine(original: string): string {
  const visible = VISIBLE_PART.exec(original)?.[0] ?? ''
  // Only a-z: toUpperCase alone would also turn other characters, such as a dotless i, into plain letters.
  return visible.replace(/[a-z]+/g, (letters) => letters.toUpperCase())
}
