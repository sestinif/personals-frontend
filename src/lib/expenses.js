// Shared money + expense helpers. Logic frozen: same rules as before.
// useGrouping:true — some engines drop the thousands separator on 4-digit numbers.

export const eur = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR', useGrouping: true }).format(n || 0)
export const eur0 = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: true }).format(n || 0)

export const isYearly = (e) => e.frequency === 'yearly' || (e.renewal_day && String(e.renewal_day).toLowerCase().includes('annuale'))
export const monthlyOf = (e) => (isYearly(e) ? e.amount / 12 : e.amount)

const dayAt = (d) => new Date(`${d}T00:00:00`)
export const endDay = (d) => dayAt(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

// Counted in days on the calendar: from the instant in UTC, the last day already read "Ended"
export function remaining(endDate, now = new Date()) {
  if (!endDate) return null
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((dayAt(endDate) - today) / 86400000)
  if (days < 0) return 'Ended'
  if (days === 0) return 'Ends today'
  if (days < 30) return `${days}d left`
  const months = Math.round(days / 30.44)
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} left`
  const years = Math.floor(months / 12)
  const rem = months % 12
  return rem === 0 ? `${years}y left` : `${years}y ${rem}m left`
}

export function expenseSub(e) {
  const parts = []
  if (e.expense_type === 'financing') {
    parts.push('Financing')
    const r = remaining(e.end_date)
    if (r) parts.push(r)
  } else if (isYearly(e)) {
    parts.push('Yearly')
    parts.push(`${eur(e.amount)}/year`)
  } else {
    parts.push('Subscription')
    if (e.renewal_day) parts.push(`Day ${e.renewal_day}`)
  }
  return parts.join(' · ')
}

export const accountMonthly = (accountId, expenses) =>
  expenses.filter((e) => e.account_id === accountId).reduce((s, e) => s + monthlyOf(e), 0)
