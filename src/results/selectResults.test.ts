import { describe, expect, it } from 'vitest'
import { checkIdentifiers } from '../engine/index.ts'
import { pageOf, selectResults, type ResultFilter } from './selectResults.ts'

const LINES = [
  'U72200TS2024PTC190046', // 1 valid, Telangana
  'AAB-2602', // 2 valid, LLP
  'U72200KA2O21PTC145210', // 3 invalid
  'L74999DL2018PTC334455', // 4 warning, Delhi
  'u72200ts2024ptc190046', // 5 repeat of 1
  'hello', // 6 invalid
  'hello', // 7 repeat of 6
]
const outcome = checkIdentifiers(LINES.join('\n'), { currentYear: 2026 })
if (!outcome.ok) throw new Error(outcome.error.message)
const { results, counts } = outcome.report
const find = (filter: ResultFilter, search = '') =>
  selectResults(results, filter, search).map((result) => result.lineNumber)

describe('selectResults', () => {
  it.each([
    ['all', [1, 2, 3, 4, 5, 6, 7], counts.total],
    ['valid', [1, 2, 5], counts.valid],
    ['valid-with-warnings', [4], counts['valid-with-warnings']],
    ['invalid', [3, 6, 7], counts.invalid],
    ['duplicates', [5, 7], counts.duplicates],
  ] as const)('the %s filter finds as many results as its count', (filter, lines, count) => {
    expect(find(filter)).toEqual(lines)
    expect(lines).toHaveLength(count)
  })

  it.each([
    ['190046', [1, 5]],
    ['U72200TS2024PTC190046', [1, 5]],
    ['  aab-2602 ', [2]],
    ['TELANGANA', [1, 5]],
    ['telangana 2024', [1, 5]],
    ['delhi listed', [4]],
    ['position 10', [3]],
    ['not recognised', [6, 7]],
    ['partnership', [2]],
    ['2602 llpin', [2]],
    ['   ', [1, 2, 3, 4, 5, 6, 7]],
    ['.*', []],
  ])('searching for "%s" finds lines %j', (search, lines) => {
    expect(find('all', search)).toEqual(lines)
  })

  it('combines the filter and the search', () => {
    expect(find('duplicates', 'telangana')).toEqual([5])
    expect(find('invalid', 'telangana')).toEqual([])
  })
})

describe('pageOf', () => {
  const items = Array.from({ length: 51 }, (_, index) => index + 1)

  it.each([
    [1, 25, { first: 1, last: 25, page: 1, pageCount: 3 }],
    [3, 25, { first: 51, last: 51, page: 3, pageCount: 3 }],
    [2, 50, { first: 51, last: 51, page: 2, pageCount: 2 }],
    [1, 100, { first: 1, last: 51, page: 1, pageCount: 1 }],
    [9, 25, { first: 51, last: 51, page: 3, pageCount: 3 }],
  ])('page %i with %i per page', (page, size, expected) => {
    const result = pageOf(items, page, size)
    expect(result).toMatchObject(expected)
    expect(result.items).toEqual(items.slice(expected.first - 1, expected.last))
  })

  it('has one empty page when there is nothing to show', () => {
    expect(pageOf([], 1, 25)).toEqual({ items: [], first: 0, last: 0, page: 1, pageCount: 1 })
  })

  it('shows every item exactly once', () => {
    expect([1, 2, 3].flatMap((page) => pageOf(items, page, 25).items)).toEqual(items)
  })
})
