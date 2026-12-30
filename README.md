# CIN and LLPIN Checker

Paste a list of Indian company numbers (CINs) and LLP numbers (LLPINs), one per line, and see which ones have a valid format and what each one contains.

Everything runs in the browser. There is no backend or database, and nothing is uploaded.

## What it shows

| | CIN | LLPIN |
| --- | --- | --- |
| Example | `U72200TS2024PTC190046` | `AAB-2602` |
| Entity type | Company | Limited liability partnership |
| Listing status | Listed or unlisted | Does not apply |
| State | Decoded | Not in the number |
| Incorporation year | Decoded | Not in the number |
| Company type | Decoded | Does not apply |

- **Results:** each line is Valid format, Valid format with a warning, or Invalid. Opening a row shows the decoded fields and every problem found.
- **Suggestions:** if only the spaces or hyphens are wrong, or the line has extra commas, quotation marks or list numbering, the corrected number is offered to copy. It is never applied automatically.
- **Duplicates:** a repeated line keeps its own status and names the first line with the same number.
- **Long lists:** up to 50,000 lines, with filters, search and pages that cover the whole list.

## Limitations

- A valid format does not prove that a company or LLP exists or is active. Numbers are not looked up in the MCA register.
- A CIN describes a company when the number was issued, so its state, listing status or type may have changed since.
- A typo that still fits the pattern cannot be detected, because no check digit is known.
- Industry codes are shown but not decoded.
- No complete official list of state or company type codes was found, so an unknown code gives a warning, not an error.

The rules, their sources and the check against real registry records are in [research/README.md](research/README.md).

## Run it locally

Needs Node 22.14 or later in version 22, or Node 24 or later.

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the site at http://localhost:5173 |
| `npm test` | Run the tests |
| `npm run typecheck` | Check types |
| `npm run lint` | Check code style |
| `npm run build` | Build the static site into `dist` |
| `npm run preview` | Serve the built site at http://localhost:4173 |
| `npm run benchmark` | Time the engine on generated lists |

## Layout

- `src/engine`: validation rules in plain TypeScript, with no React or browser code
- `src/components`: the panels and their parts
- `src/results`: how results are described, filtered, searched and split into pages, as plain functions with tests
- `src/theme`: the light and dark theme, which follows the system until the user picks one
- `src/fonts`: Inter and JetBrains Mono with their licences, bundled so that no request goes to another website
- `src/App.tsx`: the state shared by the panels; `App.test.tsx` tests the whole interface with the real engine
- `src/index.css`: all theme colours and the screen sizes at which the layout changes
- `scripts`: the benchmark
- `research`: rules, sources, method and scripts; the application never imports it

## Deploy to Vercel

Import the GitHub repository in Vercel and press Deploy. Vercel detects Vite, runs `npm run build` and serves `dist`. No environment variables or other settings are needed.

## Using the engine

```ts
import { checkIdentifiers, yearInIndia } from './engine/index.ts'

const outcome = checkIdentifiers(text, { currentYear: yearInIndia(new Date()) })
if (outcome.ok) {
  const { results, counts } = outcome.report
} else {
  // The list is over a limit and nothing was checked. Show outcome.error.message.
}
```

- A list can have up to 1,200,000 characters and 50,000 lines that are not empty. `checkIdentifiers` refuses a larger list as a whole and never shortens it.
- `results` has one entry for each line that is not empty, in input order, with its original text and line number.
- A repeated line keeps its own status and points to the first occurrence in `duplicateOfLine`.
- `counts.duplicates` counts the repeats only. They are also included in the status counts and the total, so valid + warnings + invalid = total.

## Engine benchmarks

Median time for `checkIdentifiers` on a mixed list of valid, invalid and repeated lines, measured on Windows with Node 22.14.0 on 30 December 2026:

| Identifiers | Median time |
| --- | --- |
| 1,000 | 2.2 ms |
| 10,000 | 23.1 ms |
| 50,000 | 120.3 ms |

These times cover the engine only, not the time a browser needs to display results. They vary by computer. Run `npm run benchmark` to measure your own.
