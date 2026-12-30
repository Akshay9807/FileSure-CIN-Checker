import type { FormatSuggestion, Issue, LineResult } from '../engine/index.ts'
import {
  decodedFields,
  entityType,
  expectedFormat,
  hasShiftedPositions,
  markWrongCharacters,
  type MarkedCharacter,
} from '../results/describeResult.ts'
import { CopyButton } from './CopyButton.tsx'
import { DecodedFields } from './DecodedFields.tsx'

/** Everything known about one line. Every problem is listed, however many there are. */
export function ResultDetails({ result }: { result: LineResult }) {
  const { issues, details, suggestion, cleaned } = result
  const errors = issues.filter((issue) => issue.severity === 'error')
  const warnings = issues.filter((issue) => issue.severity === 'warning')
  const marked = markWrongCharacters(result)
  const expected = expectedFormat(result)
  const entity = entityType(result)

  return (
    <div className="flex flex-col gap-3 border-t border-line bg-page p-3 wide:pb-4 wide:pl-12">
      {errors.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <h3 className="font-semibold">What to fix</h3>
          {marked && <MarkedText characters={marked} />}
          <IssueList issues={errors} />
          {hasShiftedPositions(result) && (
            <p className="text-muted">Positions are counted after correcting separators and extra characters.</p>
          )}
          {expected && <p className="text-muted">{expected}</p>}
        </div>
      )}
      {suggestion && <Suggestion suggestion={suggestion} />}
      {warnings.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <h3 className="font-semibold">Worth checking</h3>
          <IssueList issues={warnings} />
        </div>
      )}
      {entity && (
        <p>
          <span className="text-muted">Entity type:</span> <span className="font-medium">{entity}</span>
        </p>
      )}
      {details?.type === 'CIN' && <DecodedFields fields={decodedFields(cleaned, details)} />}
      {details?.type === 'LLPIN' && (
        <p className="text-muted">
          An LLPIN does not contain a state, year or industry. Listing status and company type do not apply to LLPs.
        </p>
      )}
    </div>
  )
}

function IssueList({ issues }: { issues: Issue[] }) {
  return (
    <ul className="list-disc pl-4.5">
      {issues.map((issue) => (
        <li key={issue.message}>{issue.message}</li>
      ))}
    </ul>
  )
}

/** Hidden from screen readers, because the list below it names each position. */
function MarkedText({ characters }: { characters: MarkedCharacter[] }) {
  return (
    <p aria-hidden="true" className="flex flex-wrap font-mono text-base leading-7">
      {characters.map(({ character, isWrong }, index) => (
        <span key={index} className={isWrong ? 'border-b-2 border-red font-semibold text-red' : 'border-b-2 border-transparent'}>
          {character}
        </span>
      ))}
    </p>
  )
}

function Suggestion({ suggestion }: { suggestion: FormatSuggestion }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border border-line bg-panel px-3 py-2.5">
      <div className="min-w-0 flex-[1_1_220px]">
        <p className="font-medium">
          Did you mean <span className="font-mono wrap-anywhere">{suggestion.text}</span>?
        </p>
        <p className="text-muted">{suggestion.message}</p>
      </div>
      <CopyButton text={suggestion.text} />
    </div>
  )
}
