const LINE_HEIGHT = 24
const PADDING = 10
/** More rows than fit on any screen. Only these are drawn, so a list of 50,000 lines stays fast. */
const DRAWN_ROWS = 150

interface LineNumbersProps {
  count: number
  scrollTop: number
}

/** The numbers beside the text box. LINE_HEIGHT and PADDING must match the box. */
export function LineNumbers({ count, scrollTop }: LineNumbersProps) {
  const first = Math.max(0, Math.floor((scrollTop - PADDING) / LINE_HEIGHT))
  const drawn = Math.min(DRAWN_ROWS, count - first)
  const numbers = Array.from({ length: drawn }, (_, index) => first + index + 1).join('\n')

  return (
    <div aria-hidden="true" className="relative flex-none overflow-hidden border-r border-line bg-bar text-muted">
      {/* Invisible, and only here to make the column wide enough for the largest number. */}
      <span className="invisible px-2">{String(count).padStart(2, '0')}</span>
      <pre
        className="absolute right-2 top-0 text-right font-[inherit]"
        style={{ transform: `translateY(${PADDING + first * LINE_HEIGHT - scrollTop}px)` }}
      >
        {numbers}
      </pre>
    </div>
  )
}
