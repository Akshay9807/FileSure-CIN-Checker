import { LockIcon } from './Icons.tsx'

export function Header() {
  return (
    <header className="flex min-h-11 flex-none flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-frame bg-bar px-4 py-2">
      <h1 className="text-[15px] font-semibold">CIN and LLPIN checker</h1>
      <p className="flex items-center gap-2 text-muted">
        <LockIcon />
        Runs in this browser. Nothing is uploaded.
      </p>
    </header>
  )
}
