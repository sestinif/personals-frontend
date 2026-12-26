import { useMemo, useState } from 'react'
import Avatar from './Avatar'
import { ChevronIcon } from './Icons'
import { endDay, eur, isYearly, monthlyOf, remaining } from '../lib/expenses'
import { byDate, hasEnded, inDays, isSoon, nextCharge } from '../lib/due'

const wd = (d) => d.toLocaleDateString('en-US', { weekday: 'short' })
const mon = (d) => d.toLocaleDateString('en-US', { month: 'short' })

// The date leads the row: that is what the list is read by.
function When({ e, at }) {
  if (at) {
    return (
      <span className="led-when">
        <span className={`block text-[15px] font-medium font-number ${isSoon(at) ? 'text-ink' : 'text-ink-dim'}`}>{mon(at)} {at.getDate()}</span>
        <span className="block text-[13px] text-ink-dim">{isSoon(at) ? inDays(at) : wd(at)}</span>
      </span>
    )
  }
  const raw = e.renewal_day && !isYearly(e) && !hasEnded(e) ? String(e.renewal_day) : null
  return (
    <span className="led-when text-[13px] leading-[1.35] text-ink-dim">
      {hasEnded(e) ? 'Ended' : isYearly(e) ? 'Yearly' : raw ? <span className="break-words">{raw}</span> : 'No day'}
    </span>
  )
}

function detail(e, account) {
  const parts = []
  if (e.expense_type === 'financing') {
    if (hasEnded(e)) parts.push(`Financing ended ${endDay(e.end_date)}, still in the total`)
    else parts.push(e.end_date ? `Financing, ${remaining(e.end_date)}` : 'Financing')
  }
  if (account) parts.push(account.name)
  return parts.join(' · ')
}

// Every expense on one line: when, what, how much a month. The last column always adds up to the total above it.
export default function Ledger({ expenses, accounts, showAccount = true, onOpen, limit, title = 'Next Charges', empty }) {
  const [sort, setSort] = useState('date')
  const [all, setAll] = useState(false)
  const rows = useMemo(() => (sort === 'date' ? byDate(expenses) : [...expenses].sort((a, b) => monthlyOf(b) - monthlyOf(a))), [expenses, sort])
  const shown = limit && !all && rows.length > limit + 1 ? rows.slice(0, limit) : rows

  return (
    <section>
      <div className="flex items-center justify-between gap-4 min-h-[44px]">
        <h2 className="section-title">{title}</h2>
        {expenses.length > 1 && (
          <div className="flex gap-5 text-[13px]" role="group" aria-label="Sort by">
            {[['date', 'Date'], ['amount', 'Amount']].map(([k, label]) => (
              <button key={k} type="button" aria-pressed={sort === k} onClick={() => setSort(k)} className={`hit h-8 border-b ${sort === k ? 'text-ink border-ink' : 'text-ink-dim border-transparent hover:text-ink'}`}>{label}</button>
            ))}
          </div>
        )}
      </div>
      {expenses.length === 0 && <p className="py-5 border-t border-line text-[15px] text-ink-dim">{empty}</p>}
      <ul>
        {shown.map((e) => {
          const sub = detail(e, showAccount && accounts.find((a) => a.id === e.account_id))
          return (
            <li key={e.id} className="border-t border-line">
              <button type="button" onClick={() => onOpen(e)} className="led-row">
                <When e={e} at={nextCharge(e)} />
                <span className="flex items-center gap-3 min-w-0">
                  <Avatar name={e.name} size={32} />
                  <span className="min-w-0">
                    <span className="block text-[15px] leading-[1.35] text-ink break-words">{e.name}</span>
                    {sub && <span className="block text-[13px] leading-[1.35] text-ink-dim break-words">{sub}</span>}
                  </span>
                </span>
                <span className="text-right whitespace-nowrap font-number">
                  <span className="block text-[15px] font-medium text-ink">{eur(monthlyOf(e))}</span>
                  {isYearly(e) && <span className="block text-[13px] text-ink-dim">{eur(e.amount)}/year</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {shown.length < rows.length && (
        <button type="button" onClick={() => setAll(true)} className="more-btn">Show all {rows.length} expenses<ChevronIcon className="w-4 h-4 rotate-90" /></button>
      )}
    </section>
  )
}
