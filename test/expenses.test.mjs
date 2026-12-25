import { test } from 'node:test'
import assert from 'node:assert/strict'
import { remaining } from '../src/lib/expenses.js'

const now = new Date(2026, 11, 25, 9, 30)

test('time left is counted in days on the calendar', () => {
  assert.equal(remaining('2026-12-24', now), 'Ended')
  assert.equal(remaining('2026-12-25', now), 'Ends today')
  assert.equal(remaining('2026-12-26', now), '1d left')
  assert.equal(remaining('2027-01-25', now), '1 month left')
  assert.equal(remaining('2027-06-25', now), '6 months left')
  assert.equal(remaining('2028-06-25', now), '1y 6m left')
  assert.equal(remaining('', now), null)
})
