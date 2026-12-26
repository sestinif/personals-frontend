import { useCallback, useEffect, useState } from 'react'
import { ChevronIcon } from './Icons'
import { HeroEur } from './CountUp'
import { eur } from '../lib/expenses'

const START = '2026-11'
export const monthLabel = (m) => new Date(`${m}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
const monthShort = (m) => new Date(`${m}-01T12:00:00`).toLocaleDateString('en-US', { month: 'short' })
const dayLabel = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const shiftMonth = (m, by) => {
  const [y, mo] = m.split('-').map(Number)
  const d = new Date(Date.UTC(y, mo - 1 + by, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

// The real monthly spend: what left the business account for personal use, read from Numbers.
// While another month loads the last one stays on screen, dimmed: nothing jumps.
export function useSpent(load) {
  const [data, setData] = useState(null)
  const [month, setMonth] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(true)

  const go = useCallback(async (m) => {
    setBusy(true)
    setError(null)
    setMonth(m)
    try {
      const res = await load(m)
      setData(res)
      setMonth(res.month || m)
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }, [load])

  useEffect(() => { go(null) }, [go])

  const start = data?.start_month || START
  return {
    data, error, busy, go, month: month || data?.month, start,
    today: data?.current_month || data?.month,
    off: data?.configured === false,
    early: !!data?.month && data.month < start,
    retry: () => go(month),
  }
}

function MonthNav({ s }) {
  return (
    <div className="flex items-center -me-2.5">
      <button type="button" onClick={() => s.go(shiftMonth(s.month, -1))} disabled={s.month <= s.start} aria-label="Previous month" className="press icon-btn"><ChevronIcon dir="left" className="w-4 h-4" /></button>
      <button type="button" onClick={() => s.go(shiftMonth(s.month, 1))} disabled={s.month >= s.today} aria-label="Next month" className="press icon-btn"><ChevronIcon dir="right" className="w-4 h-4" /></button>
    </div>
  )
}

export function SpentCard({ s }) {
  const [all, setAll] = useState(false)
  if (s.error) {
    return (
      <section className="okx-card">
        <h2 className="section-title">Spent</h2>
        <p role="alert" className="mt-3 text-[15px] leading-[1.5] text-ink text-pretty">{s.error}</p>
        <button type="button" onClick={s.retry} className="press ghost-btn mt-4">Try Again</button>
      </section>
    )
  }
  if (!s.data) return <section className="okx-card" aria-busy="true"><h2 className="section-title">Spent</h2><div className="mt-4 h-[150px] rounded-xl bg-surface2 animate-pulse motion-reduce:animate-none" /></section>
  if (s.off) {
    return <section className="okx-card"><h2 className="section-title">Spent</h2><p className="mt-3 text-[15px] leading-[1.5] text-ink-dim text-pretty">Withdrawals are not connected to Numbers yet, so the real monthly spend cannot be shown.</p></section>
  }
  if (s.early) {
    return (
      <section className="okx-card">
        <h2 className="section-title">Tracking starts in {monthLabel(s.start)}</h2>
        <p className="mt-3 text-[15px] leading-[1.5] text-ink-dim text-pretty">From then on, every transfer from the business account to your own accounts is added here as it leaves, and the month closes on its last day.</p>
      </section>
    )
  }

  const { data } = s
  const items = data.items || []
  const open = data.month === s.today
  const notCounted = data.not_counted || { count: 0, total_eur: 0 }
  const shown = all || items.length <= 4 ? items : items.slice(0, 3)

  return (
    <section className="okx-card transition-opacity duration-150" style={{ opacity: s.busy ? 0.5 : 1 }} aria-busy={s.busy}>
      <div className="card-head">
        <h2 className="section-title">{open ? 'Spent So Far in' : 'Spent in'} {monthLabel(data.month)}</h2>
        <MonthNav s={s} />
      </div>
      <HeroEur value={data.total_eur} />
      <p className="mt-2 text-[15px] text-ink">{items.length ? `${items.length} ${items.length === 1 ? 'transfer' : 'transfers'}` : 'No transfers yet'}{open ? ' so far' : ''}</p>

      <ul className="mt-5">
          {shown.map((it) => (
            <li key={it.transfer_id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-center py-3 border-t border-line">
              <span className="min-w-0">
                <span className="block text-[15px] leading-[1.35] text-ink break-words">{it.name || 'Transfer'}</span>
                <span className="block text-[13px] leading-[1.35] text-ink-dim">{dayLabel(it.date)} · {it.share === 1 ? 'Counted in full' : `Half of ${eur(it.amount_eur)}`}</span>
              </span>
              <span className="text-[15px] font-medium font-number text-ink whitespace-nowrap">{eur(it.counted_eur)}</span>
            </li>
          ))}
          {items.length === 0 && <li className="py-3 border-t border-line text-[15px] text-ink-dim">No transfers to your own accounts this month yet.</li>}
      </ul>
      {shown.length < items.length && <button type="button" onClick={() => setAll(true)} className="more-btn">Show all {items.length} transfers<ChevronIcon className="w-4 h-4 rotate-90" /></button>}

      <div className="pt-3 border-t border-line text-[13px] leading-[1.5] text-ink-dim space-y-1.5 max-w-[62ch] text-pretty">
        <p>An upper estimate: money counts when it leaves the account, not when you use it.</p>
        {notCounted.count > 0 && <p>{eur(notCounted.total_eur)} in {notCounted.count} other {notCounted.count === 1 ? 'transfer' : 'transfers'} not counted.</p>}
        {data.sync?.error && <p className="text-neg">Transfers made from the Wise app cannot be read right now, so only the ones sent from Numbers are counted.</p>}
      </div>
      <Months s={s} />
    </section>
  )
}

// Month by month, the last twelve at most: three in sight, the others one tap away. The row is the button, as before.
function Months({ s }) {
  const [all, setAll] = useState(false)
  const byMonth = new Map((s.data.months || []).map((m) => [m.month, m.total_eur]))
  const list = []
  for (let m = s.today; m >= s.start && list.length < 12; m = shiftMonth(m, -1)) list.unshift({ month: m, total: byMonth.get(m) || 0 })
  const max = Math.max(1, ...list.map((m) => m.total))
  const few = all || list.length <= 4 ? list : list.filter((m, i) => i >= list.length - 3 || m.month === s.month)
  return (
    <div className="mt-6">
      <h3 className="section-label mb-2">Month by Month</h3>
      <div className="bars">
        {few.map((m) => (
          <button key={m.month} type="button" onClick={() => s.go(m.month)} aria-current={m.month === s.month ? 'true' : undefined} className={`bar-row ${m.month === s.month ? 'text-ink font-medium' : 'text-ink-dim'}`}>
            <span>{monthShort(m.month)}</span>
            <span className="bar-track"><span className={`bar-fill ${m.month === s.month ? 'bg-accent' : 'bg-tone-mute'}`} style={{ width: `${(m.total / max) * 100}%`, minWidth: m.total > 0 ? 3 : 0 }} /></span>
            <span className="font-number whitespace-nowrap text-right">{eur(m.total)}</span>
          </button>
        ))}
      </div>
      {few.length < list.length && <button type="button" onClick={() => setAll(true)} className="more-btn">Show all {list.length} months<ChevronIcon className="w-4 h-4 rotate-90" /></button>}
    </div>
  )
}
