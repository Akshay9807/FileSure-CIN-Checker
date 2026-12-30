import type { DecodedField } from '../results/describeResult.ts'

export function DecodedFields({ fields }: { fields: DecodedField[] }) {
  return (
    <div className="@container">
      <dl className="grid grid-cols-2 gap-px p-px @min-[420px]:grid-cols-3 @min-[660px]:grid-cols-6">
        {fields.map(({ label, code, meaning, note }) => (
          <div key={label} className="flex min-w-0 flex-col gap-0.5 bg-panel px-2.5 py-2 outline-1 outline-line">
            <dt className="text-label text-muted">{label}</dt>
            <dd className="font-mono font-semibold text-accent">{code}</dd>
            <dd>{meaning}</dd>
            {note && <dd className="text-label text-muted">{note}</dd>}
          </div>
        ))}
      </dl>
    </div>
  )
}
