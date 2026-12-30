import type { ReactNode } from 'react'

interface FormatPart {
  position: string
  example: string
  meaning: string
}

const CIN_PARTS: FormatPart[] = [
  { position: 'Position 1', example: 'U', meaning: 'L for listed, U for unlisted' },
  { position: 'Positions 2–6', example: '72200', meaning: 'Industry code' },
  { position: 'Positions 7–8', example: 'TS', meaning: 'State: Telangana' },
  { position: 'Positions 9–12', example: '2024', meaning: 'Year of incorporation' },
  { position: 'Positions 13–15', example: 'PTC', meaning: 'Type: private company' },
  { position: 'Positions 16–21', example: '190046', meaning: 'Registration number' },
]

const LLPIN_PARTS: FormatPart[] = [
  { position: 'Positions 1–3', example: 'AAB', meaning: 'Three letters' },
  { position: 'Position 4', example: '-', meaning: 'Hyphen, required here' },
  { position: 'Positions 5–8', example: '2602', meaning: 'Four digits' },
]

export function FormatGuide() {
  return (
    <div className="@container flex flex-col gap-4 p-4">
      <GuideSection
        title="CIN: for companies"
        about="Corporate Identification Number. 21 letters and digits in six parts, with no spaces or hyphens."
      >
        <Parts parts={CIN_PARTS} columns="grid-cols-2 @min-[420px]:grid-cols-3 @min-[760px]:grid-cols-6" />
      </GuideSection>
      <GuideSection
        title="LLPIN: for limited liability partnerships"
        about="LLP Identification Number. It does not contain a state, year or industry."
      >
        <Parts parts={LLPIN_PARTS} columns="max-w-[480px] grid-cols-3" />
      </GuideSection>
      <GuideSection
        title="What this check cannot tell you"
        about="A valid format is not proof that a company or LLP exists or is active. Numbers are not looked up in the MCA register."
      />
    </div>
  )
}

function GuideSection({ title, about, children }: { title: string; about: string; children?: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5 border-line not-first:border-t not-first:pt-4">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="max-w-[72ch] text-muted">{about}</p>
      </div>
      {children}
    </section>
  )
}

function Parts({ parts, columns }: { parts: FormatPart[]; columns: string }) {
  return (
    <dl className={`grid gap-px p-px ${columns}`}>
      {parts.map((part) => (
        // The outline fills the 1px gap, so neighbouring cells share one line however they wrap.
        <div key={part.position} className="flex flex-col gap-0.5 p-2.5 outline-1 outline-line">
          <dt className="text-label text-muted">{part.position}</dt>
          <dd className="font-mono text-base font-semibold text-accent">{part.example}</dd>
          <dd>{part.meaning}</dd>
        </div>
      ))}
    </dl>
  )
}
