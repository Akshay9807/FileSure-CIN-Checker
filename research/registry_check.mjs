// Runs checkIdentifiers on saved registry records and lists every unexpected result.
// Usage: node --experimental-strip-types research/registry_check.mjs RECORDS.jsonl   (research only; column 2 is the identifier)
import { readFileSync } from 'node:fs'
import { checkIdentifiers, yearInIndia } from '../src/engine/index.ts'

const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((line) => JSON.parse(line))
const names = new Map(rows.map((row) => [row[1] ?? '', row[2]]))
const outcome = checkIdentifiers([...names.keys()].join('\n'), { currentYear: yearInIndia(new Date()) })
if (!outcome.ok) throw new Error(outcome.error.message)
const { results, counts } = outcome.report
const tally = { CIN: {}, LLPIN: {}, foreign: 0 }
const issueCounts = {}
const invalid = []
const unknown = {}

for (const { original: id, identification, status, issues } of results) {
  if (identification.state === 'foreign-company') { tally.foreign++; continue }
  if (identification.type) tally[identification.type][status] = (tally[identification.type][status] ?? 0) + 1
  for (const { code } of issues) {
    issueCounts[code] = (issueCounts[code] ?? 0) + 1
    if (code.startsWith('UNKNOWN')) (unknown[code] ??= []).push(id)
  }
  if (status === 'invalid') invalid.push({ id, name: names.get(id), issues: issues.map((i) => i.message) })
}

// Recount from the results, so a mistake in the engine's own counts would show here.
const withStatus = (status) => results.filter((result) => result.status === status).length
const distinct = new Set(results.map((result) => result.cleaned)).size
const countsMatch =
  counts.total === results.length &&
  counts.valid === withStatus('valid') &&
  counts['valid-with-warnings'] === withStatus('valid-with-warnings') &&
  counts.invalid === withStatus('invalid') &&
  counts.valid + counts['valid-with-warnings'] + counts.invalid === counts.total &&
  counts.duplicates === counts.total - distinct
console.log(JSON.stringify({ rows: rows.length, distinct: names.size, counts, countsMatch, tally, issueCounts, unknown, invalid }, null, 1))
