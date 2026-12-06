import Avatar from './Avatar'
import PageHead from './PageHead'

// Money map: where the money leaves the LLC and what each account is for.
// A reminder only, nothing here is calculated.
const SOURCE = { name: 'Oakstone Thirteen LLC', note: 'Moves money out only to Revolut or Bunq, never to Intesa' }
const DESTINATIONS = [
  { name: 'Revolut', use: 'Spending in Malta', note: 'Only account for the Malta declaration' },
  { name: 'Bunq', use: 'Personal investments and savings' },
]
const SEPARATE = { name: 'Intesa', use: 'Pays off Amex', note: 'No longer receives money from the LLC' }

function Row({ name, use, note }) {
  return (
    <div className="flex items-start gap-3 py-3.5 border-t border-line first:border-t-0">
      <Avatar name={name} size={28} />
      <div className="flex-1 min-w-0 pt-[3px]">
        <div className="text-[15px] text-ink break-words">{name}</div>
        {note && <div className="text-[13px] text-ink-dim text-pretty mt-[1px]">{note}</div>}
      </div>
      <span className="max-w-[45%] pt-[4px] text-[14px] text-ink-dim text-right text-pretty">{use}</span>
    </div>
  )
}

export default function Settings() {
  return (
    <div>
      <PageHead title="Settings" />
      <section>
        <h2 className="section-label mb-3">Mapping</h2>
        <div className="border-t border-line">
          <div className="flex items-start gap-3 py-3.5">
            <Avatar name={SOURCE.name} size={28} />
            <div className="min-w-0 pt-[3px]">
              <div className="text-[15px] text-ink break-words">{SOURCE.name}</div>
              <div className="text-[13px] text-ink-dim text-pretty mt-[1px]">{SOURCE.note}</div>
            </div>
          </div>
          <div className="ps-[14px] ms-[14px] border-s border-line">
            {DESTINATIONS.map((d) => <Row key={d.name} {...d} />)}
          </div>
          <div className="mt-2 border-t border-line">
            <Row {...SEPARATE} />
          </div>
        </div>
      </section>
    </div>
  )
}
