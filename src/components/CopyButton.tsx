import { useEffect, useState } from 'react'
import { Button } from './Button.tsx'

const LABELS = { ready: 'Copy', copied: 'Copied', failed: 'Could not copy' }

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<keyof typeof LABELS>('ready')

  useEffect(() => {
    if (state === 'ready') return
    const timer = setTimeout(() => setState('ready'), 2000)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      // The browser can refuse, for example on a page without https. The number can still be selected.
      setState('failed')
    }
  }

  return (
    <>
      <Button look="outline" aria-label={`Copy ${text}`} onClick={copy}>
        {LABELS[state]}
      </Button>
      <span role="status" className="sr-only">
        {state === 'ready' ? '' : LABELS[state]}
      </span>
    </>
  )
}
