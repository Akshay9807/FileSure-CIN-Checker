import type { Issue, ResultStatus } from './types.ts'

export function statusFrom(issues: readonly Issue[]): ResultStatus {
  if (issues.some((issue) => issue.severity === 'error')) return 'invalid'
  return issues.length > 0 ? 'valid-with-warnings' : 'valid'
}
