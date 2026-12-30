// Times checkIdentifiers on generated lists. Usage: npm run benchmark -- [SIZE...]
import { checkIdentifiers, yearInIndia } from '../src/engine/index.ts'

const RUNS = 30
const options = { currentYear: yearInIndia(new Date()) }
const sizes = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [1_000, 10_000, 50_000]
const digits = (value, length) => String(value).padStart(length, '0')

/** Of every 20 lines: 13 valid CINs, 2 LLPINs, 1 warning, 3 invalid lines and 1 repeat. */
function mixedLine(index) {
  const cin = `U72200TS2024PTC${digits(index + 1, 6)}`
  switch (index % 20) {
    case 0: return `  ${cin.toLowerCase()} `
    case 1: case 2: return `AA${String.fromCharCode(65 + Math.floor(index / 10_000) % 26)}-${digits(index % 10_000, 4)}`
    case 3: return cin.replace('72200', '00000')
    case 4: return cin.replace('PTC', 'P7C')
    case 5: return cin.slice(0, -1)
    case 6: return `${cin.slice(0, 6)}-${cin.slice(6)}`
    case 7: return 'U72200TS2024PTC190046'
    default: return cin
  }
}

const lists = {
  'mixed list': mixedLine,
  'every character wrong': () => '1AAAAA11AAAA111AAAAAA',
}

console.log(`Node ${process.version}, ${RUNS} runs each`)
for (const [name, line] of Object.entries(lists)) {
  for (const size of sizes) {
    const text = Array.from({ length: size }, (_, index) => line(index)).join('\r\n')
    let outcome
    const times = Array.from({ length: RUNS }, () => {
      const start = performance.now()
      outcome = checkIdentifiers(text, options)
      return performance.now() - start
    })
    if (!outcome.ok) throw new Error(outcome.error.message)
    const first = times[0]
    times.sort((a, b) => a - b)
    const show = (time) => `${time.toFixed(1)} ms`
    console.log(
      `${name}, ${size} lines: first ${show(first)}, median ${show(times[RUNS / 2])}, slowest ${show(times[RUNS - 1])}`,
      JSON.stringify(outcome.report.counts),
    )
  }
}
