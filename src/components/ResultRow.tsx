import { useState } from 'react'
import type { LineResult, ResultStatus } from '../engine/index.ts'
import { shownText, summarise } from '../results/describeResult.ts'
import { ChevronIcon } from './Icons.tsx'
import { ResultDetails } from './ResultDetails.tsx'
import { StatusTag } from './StatusTag.tsx'

const SUMMARY_LOOKS: Record<ResultStatus, string> = {
  valid: 'text-muted',
  'valid-with-warnings': 'text-amber',
  invalid: 'text-red',
}

export function ResultRow({ result }: { result: LineResult }) {
  const [isOpen, setIsOpen] = useState(false)
  const { lineNumber, status, duplicateOfLine } = result

  return (
    <li className="border-b border-line">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left hover:bg-bar focus-visible:-outline-offset-2"
      >
        <span className="min-w-6 flex-none text-right text-label tabular-nums text-muted">
          <span className="sr-only">Line </span>
          {lineNumber}
        </span>
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-0.5">
          <span className="flex-[0_1_226px] font-mono font-medium wrap-anywhere [font-variant-ligatures:none]">
            {shownText(result)}
          </span>
          <span className={`min-w-0 flex-[1_1_240px] narrow:basis-full ${SUMMARY_LOOKS[status]}`}>
            {summarise(result)}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {duplicateOfLine !== null && (
              <span className="text-label text-muted">Duplicate of line {duplicateOfLine.toLocaleString('en-US')}</span>
            )}
            <StatusTag status={status} />
          </span>
        </span>
        <span className={`flex-none text-muted ${isOpen ? 'rotate-90' : ''}`}>
          <ChevronIcon />
        </span>
      </button>
      {isOpen && <ResultDetails result={result} />}
    </li>
  )
}
