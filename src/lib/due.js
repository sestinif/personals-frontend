// When an expense is charged next and how much is left on a financing.
// Reads only what is already saved: renewal day, end date, amount. Same calendar-day rule as remaining().
import { isYearly } from './expenses.js'

const DAY = 86400000
const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const dateOf = (s) => new Date(`${s}T00:00:00`)
// The 31st of a month with 30 days is its last day
const onDay = (y, m, d) => new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()))

// The renewal day is free text ("15", but also "fine mese"): only a plain 1-31 is a date
export function dayNumber(value) {
  const m = /^\s*(\d{1,2})\s*$/.exec(String(value ?? ''))
  const n = m ? Number(m[1]) : 0
  return n >= 1 && n <= 31 ? n : null
}

export const hasEnded = (e, now = new Date()) =>
  e.expense_type === 'financing' && !!e.end_date && dateOf(e.end_date) < midnight(now)

// Date of the next charge, or null when the saved data cannot tell (yearly has no month, no day set, ended)
export function nextCharge(e, now = new Date()) {
  const day = dayNumber(e.renewal_day)
  if (!day || isYearly(e)) return null
  const today = midnight(now)
  let at = onDay(today.getFullYear(), today.getMonth(), day)
  if (at < today) at = onDay(today.getFullYear(), today.getMonth() + 1, day)
  if (e.expense_type === 'financing' && e.end_date && at > dateOf(e.end_date)) return null
  return at
}

export function inDays(date, now = new Date()) {
  const n = Math.round((date - midnight(now)) / DAY)
  return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`
}
export const isSoon = (date, now = new Date()) => date - midnight(now) <= 7 * DAY

// Monthly payments from today to the end date, both included, and what they add up to
export function paymentsLeft(e, now = new Date()) {
  if (e.expense_type !== 'financing' || !e.end_date || isYearly(e) || hasEnded(e, now)) return null
  const end = dateOf(e.end_date)
  const day = dayNumber(e.renewal_day) || end.getDate()
  const today = midnight(now)
  let count = 0
  for (let i = 0; i < 600; i++) {
    const at = onDay(today.getFullYear(), today.getMonth() + i, day)
    if (at > end) break
    if (at >= today) count++
  }
  return { count, total: count * e.amount }
}

// Soonest first; what has no date goes last, dearest first
export function byDate(list, now = new Date()) {
  return list.map((e) => ({ e, at: nextCharge(e, now) }))
    .sort((a, b) => (a.at && b.at ? a.at - b.at : a.at ? -1 : b.at ? 1 : 0))
    .map((x) => x.e)
}
