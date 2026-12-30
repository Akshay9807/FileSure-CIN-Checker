import type { CheckReport } from '../engine/index.ts'
import type { ResultFilter } from '../results/selectResults.ts'

const FILTERS: { filter: ResultFilter; count: keyof CheckReport['counts']; label: string; look: string }[] = [
  { filter: 'all', count: 'total', label: 'All', look: 'text-text' },
  { filter: 'invalid', count: 'invalid', label: 'Invalid', look: 'text-red' },
  { filter: 'valid-with-warnings', count: 'valid-with-warnings', label: 'Warnings', look: 'text-amber' },
  { filter: 'valid', count: 'valid', label: 'Valid format', look: 'text-green' },
  { filter: 'duplicates', count: 'duplicates', label: 'Duplicates', look: 'text-muted' },
]

interface StatusFiltersProps {
  counts: CheckReport['counts']
  selected: ResultFilter
  onSelect: (filter: ResultFilter) => void
}

/** The counts always cover the whole list, whatever the search says. */
export function StatusFilters({ counts, selected, onSelect }: StatusFiltersProps) {
  return (
    <div role="group" aria-label="Filter results" className="flex flex-wrap gap-2">
      {FILTERS.map(({ filter, count, label, look }) => (
        <button
          key={filter}
          type="button"
          aria-pressed={selected === filter}
          onClick={() => onSelect(filter)}
          className="flex min-h-12 flex-[1_1_96px] items-center justify-between gap-2 rounded-[3px] border border-edge bg-panel px-3 py-1 hover:bg-bar aria-pressed:border-accent aria-pressed:bg-selected text-left aria-pressed:shadow-[inset_0_-2px_0_var(--accent)] wide:max-w-44 wide:last:ml-4"
        >
          <span className={`font-medium ${look}`}>{label}</span>
          <span className="text-base font-semibold tabular-nums">{counts[count].toLocaleString('en-US')}</span>
        </button>
      ))}
    </div>
  )
}
