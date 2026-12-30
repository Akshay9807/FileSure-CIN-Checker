import type { ResultStatus } from '../engine/index.ts'

const TAGS: Record<ResultStatus, { label: string; look: string; icon: string }> = {
  valid: { label: 'Valid format', look: 'text-green', icon: 'M4 12l6 6L20 6' },
  'valid-with-warnings': { label: 'Warning', look: 'text-amber', icon: 'M12 4v10M12 19v1' },
  invalid: { label: 'Invalid', look: 'text-red', icon: 'M5 5l14 14M19 5L5 19' },
}

/** An icon and words, so the status never depends on colour alone. */
export function StatusTag({ status }: { status: ResultStatus }) {
  const { label, look, icon } = TAGS[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xs border border-current px-1.5 text-[13px] font-medium ${look}`}
    >
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
        <path d={icon} />
      </svg>
      {label}
    </span>
  )
}
