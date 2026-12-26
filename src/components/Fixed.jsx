import { accountMonthly, endDay, eur, monthlyOf, remaining } from '../lib/expenses'
import { hasEnded, paymentsLeft } from '../lib/due'

// What goes out by itself every month. Yearly expenses count for a twelfth, as on the server.
export const fixedTotal = (accounts, expenses) => accounts.reduce((s, a) => s + accountMonthly(a.id, expenses), 0)
export const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`

// One mark for every payment still to make: short row, almost done.
function Ticks({ n }) {
  const shown = Math.min(n, 60)
  return <span className="ticks" aria-hidden="true">{Array.from({ length: shown }, (_, i) => <i key={i} />)}</span>
}

export function Financing({ expenses, onOpen }) {
  const list = expenses.filter((e) => e.expense_type === 'financing').sort((a, b) => (a.end_date || '9999').localeCompare(b.end_date || '9999'))
  if (!list.length) return null
  return (
    <section>
      <h2 className="section-title min-h-[44px] flex items-center">Financing</h2>
      <ul>
        {list.map((e) => {
          const left = paymentsLeft(e)
          const ended = hasEnded(e)
          return (
            <li key={e.id} className="border-t border-line">
              <button type="button" onClick={() => onOpen(e)} className="row-btn py-4">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-[15px] leading-[1.35] text-ink min-w-0 break-words">{e.name}</span>
                  <span className="text-[15px] font-medium text-ink whitespace-nowrap">{e.end_date ? remaining(e.end_date) : 'No end date'}</span>
                </span>
                {left && left.count > 0 && <Ticks n={left.count} />}
                <span className="block mt-1.5 text-[13px] leading-[1.45] text-ink-dim">
                  {ended ? `Ended ${endDay(e.end_date)}. ${eur(monthlyOf(e))} is still in the monthly total.`
                    : left ? <>{plural(left.count, 'payment')} of <span className="font-number">{eur(e.amount)}</span>, about <span className="font-number">{eur(left.total)}</span> to go. Ends {endDay(e.end_date)}.</>
                    : e.end_date ? `Ends ${endDay(e.end_date)}.` : 'Add its end date to see what is left.'}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
