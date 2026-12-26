import { test } from 'node:test'
import assert from 'node:assert/strict'
import { byDate, dayNumber, hasEnded, inDays, nextCharge, paymentsLeft } from '../src/lib/due.js'

const now = new Date(2026, 11, 26, 9, 30)
const e = (o) => ({ name: 'x', amount: 10, frequency: 'monthly', expense_type: 'subscription', renewal_day: '', end_date: '', ...o })
const iso = (d) => d && `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const next = (o, n = now) => iso(nextCharge(e(o), n))

test('the next charge is the first renewal day from today on', () => {
  assert.equal(next({ renewal_day: '28' }), '2026-12-28')
  assert.equal(next({ renewal_day: '26' }), '2026-12-26')
  assert.equal(next({ renewal_day: '25' }), '2027-01-25')
  assert.equal(next({ renewal_day: 3 }), '2027-01-03')
})
test('the 31st falls on the last day of a shorter month', () => {
  assert.equal(next({ renewal_day: '31' }, new Date(2027, 1, 10)), '2027-02-28')
  assert.equal(next({ renewal_day: '31' }, new Date(2027, 3, 30)), '2027-04-30')
  assert.equal(next({ renewal_day: '30' }, new Date(2027, 0, 31)), '2027-02-28')
})
test('no date when the saved data cannot tell', () => {
  assert.equal(next({}), null)
  assert.equal(next({ renewal_day: '45' }), null)
  assert.equal(next({ renewal_day: 'fine mese' }), null)
  assert.equal(next({ renewal_day: '15', frequency: 'yearly' }), null)
  assert.equal(next({ renewal_day: 'annuale' }), null)
  assert.equal(dayNumber('0'), null)
})
test('a financing stops at its end date', () => {
  const f = { expense_type: 'financing', renewal_day: '20' }
  assert.equal(next({ ...f, end_date: '2027-12-01' }), '2027-01-20')
  assert.equal(next({ ...f, end_date: '2027-01-10' }), null)
  assert.equal(hasEnded(e({ ...f, end_date: '2026-12-25' }), now), true)
  assert.equal(hasEnded(e({ ...f, end_date: '2026-12-26' }), now), false)
})
test('payments left are counted, first and last day included', () => {
  const f = (o) => paymentsLeft(e({ expense_type: 'financing', amount: 126, ...o }), now)
  assert.deepEqual(f({ renewal_day: '20', end_date: '2027-12-01' }), { count: 11, total: 1386 })
  assert.deepEqual(f({ renewal_day: '27', end_date: '2027-01-27' }), { count: 2, total: 252 })
  assert.deepEqual(f({ renewal_day: '', end_date: '2027-02-15' }), { count: 2, total: 252 })
  assert.equal(f({ renewal_day: '1', end_date: '2031-06-01' }).count, 54)
  assert.equal(f({ renewal_day: '20', end_date: '2026-06-01' }), null)
  assert.equal(f({ renewal_day: '20' }), null)
})
test('days are counted on the calendar, across the clock change too', () => {
  assert.equal(inDays(new Date(2026, 11, 26), now), 'Today')
  assert.equal(inDays(new Date(2026, 11, 27), now), 'Tomorrow')
  assert.equal(inDays(new Date(2027, 2, 29), new Date(2027, 2, 26, 23, 0)), 'In 3 days')
})
test('soonest first, undated last', () => {
  const list = [e({ name: 'y', frequency: 'yearly' }), e({ name: 'b', renewal_day: '5' }), e({ name: 'a', renewal_day: '28' })]
  assert.deepEqual(byDate(list, now).map((x) => x.name), ['a', 'b', 'y'])
})
