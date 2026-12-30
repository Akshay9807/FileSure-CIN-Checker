import { useDeferredValue, useMemo, useRef } from 'react'
import { countIdentifiers, MAX_CHARACTERS, MAX_IDENTIFIERS } from '../engine/index.ts'
import { Button } from './Button.tsx'
import { ListEditor } from './ListEditor.tsx'
import { Panel } from './Panel.tsx'

interface InputPanelProps {
  text: string
  error: string | null
  canUndoClear: boolean
  onChange: (text: string) => void
  onCheck: () => void
  onClear: () => void
  onUndoClear: () => void
  onLoadSample: () => void
}

export function InputPanel(props: InputPanelProps) {
  const { text, error, canUndoClear, onChange, onCheck, onClear, onUndoClear, onLoadSample } = props
  const headerButton = useRef<HTMLButtonElement>(null)
  const isEmpty = text.trim() === ''

  const undoClear = () => {
    onUndoClear()
    // The Undo button disappears, so keyboard focus needs a new place.
    headerButton.current?.focus()
  }

  return (
    <Panel aria-label="Input" className="wide:w-[clamp(300px,26vw,380px)] wide:flex-none">
      <div className="flex min-h-11 flex-none items-center justify-between gap-3 border-b border-line bg-bar pl-3 pr-1">
        <label htmlFor="list" className="font-semibold">
          Input
        </label>
        <Button look="quiet" ref={headerButton} onClick={isEmpty ? onLoadSample : onClear}>
          {isEmpty ? 'Load sample' : 'Clear'}
        </Button>
      </div>
      {canUndoClear && (
        <div className="flex min-h-11 flex-none items-center justify-between border-b border-line bg-selected pl-3 pr-1">
          <span role="status">List cleared.</span>
          <Button look="quiet" onClick={undoClear}>
            Undo
          </Button>
        </div>
      )}
      <p id="list-hint" className="flex-none border-b border-line px-3 py-2.5 text-muted">
        Paste one CIN or LLPIN per line.
      </p>
      <ListEditor
        id="list"
        describedBy={error ? 'list-hint list-error' : 'list-hint'}
        invalid={error !== null}
        text={text}
        onChange={onChange}
      />
      {error && (
        <p id="list-error" role="alert" className="flex-none border-t border-red p-3 text-red">
          {error}
        </p>
      )}
      <div className="flex flex-none flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line bg-bar px-3 py-2.5">
        <ListSize text={text} />
        <Button look="primary" onClick={onCheck}>
          Check list
        </Button>
      </div>
    </Panel>
  )
}

function ListSize({ text }: { text: string }) {
  // Deferred, so counting a very large list does not slow down typing.
  const deferredText = useDeferredValue(text)
  const size = useMemo(() => describeSize(deferredText), [deferredText])
  return <span className="tabular-nums text-muted">{size}</span>
}

function describeSize(text: string): string {
  const format = (value: number) => value.toLocaleString('en-US')
  return text.length > MAX_CHARACTERS
    ? `${format(text.length)} of ${format(MAX_CHARACTERS)} characters`
    : `${format(countIdentifiers(text))} of ${format(MAX_IDENTIFIERS)} lines`
}
