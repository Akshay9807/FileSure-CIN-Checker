import { PAGE_SIZES } from '../results/selectResults.ts'
import { Button } from './Button.tsx'

interface PagerProps {
  page: number
  pageCount: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

export function Pager({ page, pageCount, pageSize, onPageChange, onPageSizeChange }: PagerProps) {
  const turnTo = (label: string, target: number) => {
    const isDisabled = target < 1 || target > pageCount
    return (
      // aria-disabled, because a button that becomes disabled while in use would lose keyboard focus.
      <Button look="outline" aria-disabled={isDisabled} onClick={() => !isDisabled && onPageChange(target)}>
        {label}
      </Button>
    )
  }

  return (
    <nav
      aria-label="Result pages"
      className="flex flex-none flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line bg-bar px-3 py-2.5"
    >
      <span className="flex items-center gap-2">
        <label htmlFor="page-size" className="text-muted">
          Results per page
        </label>
        <select
          id="page-size"
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          className="min-h-9 rounded-[3px] border border-edge bg-panel px-2 touch:min-h-11 touch:text-base"
        >
          {PAGE_SIZES.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </span>
      <span className="flex items-center justify-between gap-3 narrow:w-full">
        <span className="tabular-nums text-muted">
          Page {page.toLocaleString('en-US')} of {pageCount.toLocaleString('en-US')}
        </span>
        <span className="flex gap-2">
          {turnTo('Previous', page - 1)}
          {turnTo('Next', page + 1)}
        </span>
      </span>
    </nav>
  )
}
