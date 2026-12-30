import type { KeyboardEvent, ReactNode, Ref } from 'react'
import { Panel } from './Panel.tsx'

export type OutputTab = 'results' | 'guide'

const TABS: { id: OutputTab; label: string }[] = [
  { id: 'results', label: 'Results' },
  { id: 'guide', label: 'Format guide' },
]

interface OutputPanelProps {
  ref: Ref<HTMLElement>
  tab: OutputTab
  onTabChange: (tab: OutputTab) => void
  results: ReactNode
  guide: ReactNode
}

export function OutputPanel({ ref, tab, onTabChange, results, guide }: OutputPanelProps) {
  // With two tabs, either arrow key moves to the other one.
  const moveWithArrows = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const other = tab === 'results' ? 'guide' : 'results'
    onTabChange(other)
    document.getElementById(`tab-${other}`)?.focus()
  }

  return (
    <Panel ref={ref} aria-label="Output" className="wide:flex-1">
      <div
        role="tablist"
        aria-label="Output views"
        onKeyDown={moveWithArrows}
        className="flex flex-none gap-1 border-b border-line bg-bar px-1"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`view-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => onTabChange(id)}
            className="min-h-11 border-b-2 border-transparent px-3 pt-0.5 font-medium text-muted hover:text-text focus-visible:-outline-offset-2 aria-selected:border-accent aria-selected:font-semibold aria-selected:text-text"
          >
            {label}
          </button>
        ))}
      </div>
      {/* Both stay in the page, so reading the guide does not lose the filter, search or open rows. */}
      <div
        role="tabpanel"
        id="view-results"
        aria-labelledby="tab-results"
        hidden={tab !== 'results'}
        className="wide:flex wide:min-h-0 wide:flex-1 wide:flex-col"
      >
        {results}
      </div>
      <div
        role="tabpanel"
        id="view-guide"
        aria-labelledby="tab-guide"
        hidden={tab !== 'guide'}
        tabIndex={0}
        className="wide:min-h-0 wide:flex-1 wide:overflow-auto"
      >
        {guide}
      </div>
    </Panel>
  )
}
