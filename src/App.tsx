import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { BottomBar } from './components/BottomBar.tsx'
import { FormatGuide } from './components/FormatGuide.tsx'
import { Header } from './components/Header.tsx'
import { InputPanel } from './components/InputPanel.tsx'
import { OutputPanel, type OutputTab } from './components/OutputPanel.tsx'
import { ResultsView } from './components/ResultsView.tsx'
import { checkIdentifiers, yearInIndia, type CheckReport } from './engine/index.ts'
import { PAGE_SIZES } from './results/selectResults.ts'
import { SAMPLE_LIST } from './sampleList.ts'
import { useTheme } from './theme/useTheme.ts'

/** The text in the box, and the last report with the text it belongs to. */
interface Work {
  text: string
  /** The number goes up with each check, so the filter, search and page start again. */
  checked: { number: number; text: string; report: CheckReport } | null
}

const NO_WORK: Work = { text: '', checked: null }

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [work, setWork] = useState(NO_WORK)
  const [cleared, setCleared] = useState<Work | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<OutputTab>('guide')
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0])
  const outputPanel = useRef<HTMLElement>(null)

  const changeText = (text: string) => {
    setWork({ ...work, text })
    setError(null)
    setCleared(null)
  }

  const check = (text: string) => {
    const outcome = checkIdentifiers(text, { currentYear: yearInIndia(new Date()) })
    if (!outcome.ok) return setError(outcome.error.message)
    if (outcome.report.counts.total === 0) return setError('Paste at least one number first, or load the sample.')

    // Rendered at once, so the page scrolls to where the results really are. On desktop they are already in view.
    flushSync(() => {
      setWork({ text, checked: { number: (work.checked?.number ?? 0) + 1, text, report: outcome.report } })
      setError(null)
      setCleared(null)
      setTab('results')
    })
    outputPanel.current?.scrollIntoView()
  }

  const clear = () => {
    setCleared(work)
    setWork(NO_WORK)
    setError(null)
    setTab('guide')
  }

  const undoClear = () => {
    if (!cleared) return
    setWork(cleared)
    setCleared(null)
    setError(null)
    setTab(cleared.checked ? 'results' : 'guide')
  }

  return (
    <div className="flex min-h-dvh flex-col wide:h-dvh wide:overflow-hidden">
      <Header />
      <main className="flex flex-col gap-4 p-4 wide:min-h-0 wide:flex-1 wide:flex-row">
        <InputPanel
          text={work.text}
          error={error}
          canUndoClear={cleared !== null}
          onChange={changeText}
          onCheck={() => check(work.text)}
          onClear={clear}
          onUndoClear={undoClear}
          onLoadSample={() => check(SAMPLE_LIST)}
        />
        <OutputPanel
          ref={outputPanel}
          tab={tab}
          onTabChange={setTab}
          guide={<FormatGuide />}
          results={
            work.checked ? (
              <ResultsView
                key={work.checked.number}
                report={work.checked.report}
                isOutdated={work.checked.text !== work.text}
                pageSize={pageSize}
                onPageSizeChange={setPageSize}
              />
            ) : (
              <p className="px-4 py-8 text-muted">No results yet. Paste a list and press Check list.</p>
            )
          }
        />
      </main>
      <BottomBar theme={theme} onToggleTheme={toggleTheme} />
    </div>
  )
}
