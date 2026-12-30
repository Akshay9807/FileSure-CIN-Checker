import { useDeferredValue, useMemo, useRef, useState } from 'react'
import type { CheckReport } from '../engine/index.ts'
import { pageOf, selectResults, type ResultFilter } from '../results/selectResults.ts'
import { Button } from './Button.tsx'
import { Pager } from './Pager.tsx'
import { ResultRow } from './ResultRow.tsx'
import { StatusFilters } from './StatusFilters.tsx'

interface ResultsViewProps {
  report: CheckReport
  /** True when the text has changed since the check. */
  isOutdated: boolean
  pageSize: number
  onPageSizeChange: (size: number) => void
}

/** Filters and searches the whole report first, and only then splits it into pages. */
export function ResultsView({ report, isOutdated, pageSize, onPageSizeChange }: ResultsViewProps) {
  const [filter, setFilter] = useState<ResultFilter>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const rows = useRef<HTMLDivElement>(null)

  // Deferred, so typing stays quick while a very large list is searched.
  const deferredSearch = useDeferredValue(search)
  const selected = useMemo(
    () => selectResults(report.results, filter, deferredSearch),
    [report, filter, deferredSearch],
  )
  const shown = pageOf(selected, page, pageSize)

  const showFirstPage = () => {
    setPage(1)
    rows.current?.scrollTo?.(0, 0)
  }
  const turnTo = (next: number) => {
    setPage(next)
    // The rows scroll inside the panel on desktop, and with the page on phones.
    rows.current?.scrollTo?.(0, 0)
    rows.current?.scrollIntoView()
  }

  const describeRange = () => {
    if (selected.length === 0) return 'No results'
    const [first, last, total] = [shown.first, shown.last, selected.length].map((n) => n.toLocaleString('en-US'))
    return `${first}–${last} of ${total} ${selected.length === report.results.length ? 'results' : 'matching'}`
  }

  return (
    <>
      {isOutdated && (
        <p role="status" className="flex-none border-b border-line bg-selected p-3 font-medium">
          These results are for the previous text. Check again to update.
        </p>
      )}
      <div className="flex flex-none flex-col gap-3 border-b border-line p-3">
        <StatusFilters
          counts={report.counts}
          selected={filter}
          onSelect={(next) => {
            setFilter(next)
            showFirstPage()
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <input
            type="search"
            aria-label="Search all results"
            placeholder="Search number, state or problem"
            autoComplete="off"
            spellCheck={false}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              showFirstPage()
            }}
            className="h-9 min-w-0 max-w-[440px] flex-[1_1_240px] rounded-[3px] border border-edge bg-page px-2.5 placeholder:text-muted placeholder:opacity-100 touch:h-11 touch:text-base narrow:max-w-none"
          />
          <span role="status" className="tabular-nums text-muted">
            {describeRange()}
          </span>
        </div>
      </div>
      {/* relative keeps the hidden text for screen readers inside the scrolling area, not stretching the page. */}
      <div ref={rows} className="relative wide:min-h-0 wide:flex-1 wide:overflow-auto">
        {selected.length > 0 ? (
          <ul>
            {shown.items.map((result) => (
              <ResultRow key={result.lineNumber} result={result} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-wrap items-center gap-3 px-3 py-6">
            <span>No results match this search and filter.</span>
            <Button
              look="outline"
              onClick={() => {
                setFilter('all')
                setSearch('')
                showFirstPage()
              }}
            >
              Show all results
            </Button>
          </div>
        )}
      </div>
      <Pager
        page={shown.page}
        pageCount={shown.pageCount}
        pageSize={pageSize}
        onPageChange={turnTo}
        onPageSizeChange={(size) => {
          onPageSizeChange(size)
          showFirstPage()
        }}
      />
    </>
  )
}
