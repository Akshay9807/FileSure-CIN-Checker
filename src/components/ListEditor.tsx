import { useMemo, useState } from 'react'
import { LineNumbers } from './LineNumbers.tsx'

/** The engine ends a line at these, but a text box does not show them, so line numbers would differ. */
const HIDDEN_LINE_BREAKS = /[\u2028\u2029]/g

interface ListEditorProps {
  id: string
  describedBy: string
  invalid: boolean
  text: string
  onChange: (text: string) => void
}

export function ListEditor({ id, describedBy, invalid, text, onChange }: ListEditorProps) {
  const [scrollTop, setScrollTop] = useState(0)
  const lineCount = useMemo(() => text.split('\n').length, [text])

  return (
    <div className="flex h-[190px] min-h-0 font-mono leading-6 [font-variant-ligatures:none] touch:text-base wide:h-auto wide:flex-1">
      <LineNumbers count={lineCount} scrollTop={scrollTop} />
      <textarea
        id={id}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        placeholder={'U72200TS2024PTC190046\nAAB-2602'}
        value={text}
        onChange={(event) => onChange(event.target.value.replace(HIDDEN_LINE_BREAKS, '\n'))}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        className="min-w-0 flex-1 resize-none px-3 py-2.5 placeholder:text-muted placeholder:opacity-100"
      />
    </div>
  )
}
