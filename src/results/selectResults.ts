import type { LineResult, ResultStatus } from '../engine/index.ts'
import { summarise } from './describeResult.ts'

export type ResultFilter = 'all' | ResultStatus | 'duplicates'

export const PAGE_SIZES = [25, 50, 100]

/** Applies the filter and the search to the whole list. Every word of the search must appear. */
export function selectResults(results: LineResult[], filter: ResultFilter, search: string): LineResult[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  return results.filter((result) => {
    if (!matchesFilter(result, filter)) return false
    if (words.length === 0) return true
    const text = searchableText(result)
    return words.every((word) => text.includes(word))
  })
}

function matchesFilter(result: LineResult, filter: ResultFilter): boolean {
  if (filter === 'all') return true
  return filter === 'duplicates' ? result.duplicateOfLine !== null : result.status === filter
}

function searchableText(result: LineResult): string {
  const { original, cleaned, details, issues, identification } = result
  const type = 'type' in identification ? identification.type : ''
  const names = details?.type === 'CIN' ? [details.listingStatus, details.state.name, details.companyType.name] : []
  return [original, cleaned, type, summarise(result), ...names, ...issues.map((issue) => issue.message)]
    .join('\n')
    .toLowerCase()
}

export interface Page<Item> {
  items: Item[]
  /** Counted from 1. Both are 0 when there is nothing to show. */
  first: number
  last: number
  page: number
  pageCount: number
}

/** `page` is counted from 1. A page past the end gives the last page. */
export function pageOf<Item>(all: Item[], page: number, size: number): Page<Item> {
  const pageCount = Math.max(1, Math.ceil(all.length / size))
  const current = Math.min(page, pageCount)
  const start = (current - 1) * size
  const items = all.slice(start, start + size)
  return { items, first: items.length && start + 1, last: start + items.length, page: current, pageCount }
}
