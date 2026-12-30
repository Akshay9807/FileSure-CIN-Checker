import type { ComponentProps } from 'react'

/** A bordered workspace panel. In the side-by-side layout its content scrolls inside it. */
export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={`flex min-h-0 min-w-0 flex-col rounded border border-frame bg-panel ${className ?? ''}`}
      {...props}
    />
  )
}
