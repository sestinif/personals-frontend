// A fake server in memory for the preview: same rules as personals-backend/index.js, invented
// numbers, no network. It replaces window.fetch before the app starts, so the real App runs
// untouched (load, save, delete, errors, session). Reloading the page starts again.
import { accounts, expenses, longAccounts, longExpenses } from './fixtures'

export const current = new URLSearchParams(location.search).get('case') || 'normal'

const clone = (x) => JSON.parse(JSON.stringify(x))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const db = current === 'first' ? { accounts: [], expenses: [] }
  : current === 'long' ? { accounts: clone(longAccounts), expenses: clone(longExpenses) }
  : { accounts: clone(accounts), expenses: clone(expenses) }
db.accounts.forEach((a, i) => { a.sort_order = i + 1 })
let nextId = 2000

/* ---- what Numbers answers for the withdrawals ---- */
const wdItems = [
  { date: '2026-11-18', transfer_id: '5', name: 'Rent', amount_eur: 800, share: 0.5, counted_eur: 400 },
  { date: '2026-11-12', transfer_id: '4', name: 'Revolut Personale, fine', amount_eur: 1500, share: 1, counted_eur: 1500 },
  { date: '2026-11-03', transfer_id: '3', name: 'Revolut Personale, fine', amount_eur: 600, share: 1, counted_eur: 600 },
]
const wdBase = { configured: true, start_month: '2026-11', current_month: '2026-12', months: [{ month: '2026-11', total_eur: 2500 }, { month: '2026-12', total_eur: 420 }], sync: { added: 0, error: null } }
const wdMonth = (m) => m === '2026-11'
  ? { ...wdBase, month: m, total_eur: 2500, items: wdItems, not_counted: { count: 2, total_eur: 5063 } }
  : { ...wdBase, month: '2026-12', total_eur: 420, items: [{ date: '2026-12-02', transfer_id: '9', name: 'Revolut Personale, fine', amount_eur: 420, share: 1, counted_eur: 420 }], not_counted: { count: 0, total_eur: 0 } }
const WM = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']
const WT = [12.5, 84210.4, 3120, 98765.43, 1, 450, 22000, 7, 15300.99, 640, 0, 123456.78]
const wdLong = (m) => {
  const month = m || '2026-12'
  const total = WT[WM.indexOf(month)] ?? 0
  return { configured: true, start_month: '2026-01', current_month: '2026-12', month, total_eur: total, months: WM.map((x, i) => ({ month: x, total_eur: WT[i] })),
    items: month !== '2026-12' ? (total ? [{ date: `${month}-10`, transfer_id: month, name: 'Revolut Personale, fine', amount_eur: total, share: 1, counted_eur: total }] : []) : [
      { date: '2026-12-22', transfer_id: 'w1', name: 'Revolut Personale, fine mese, saldo affitto e spese condominiali arretrate', amount_eur: 98765.43, share: 1, counted_eur: 98765.43 },
      { date: '2026-12-14', transfer_id: 'w2', name: 'Jo', amount_eur: 49380.70, share: 0.5, counted_eur: 24690.35 },
      { date: '2026-12-02', transfer_id: 'w3', name: '', amount_eur: 1, share: 1, counted_eur: 1 },
    ],
    not_counted: month === '2026-12' ? { count: 1, total_eur: 1284567.9 } : { count: 0, total_eur: 0 }, sync: { added: 0, error: 'Wise' } }
}

function withdrawals(month) {
  if (current === 'down') return [502, { error: 'Numbers did not answer. Try again in a minute.' }]
  if (current === 'first') return [200, { configured: false }]
  if (current === 'long') return [200, wdLong(month)]
  return [200, wdMonth(month)]
}

/* ---- same routes as the real server ---- */
let failedOnce = false
async function handle(method, path, query, body) {
  const E = (s, error) => [s, { error }]
  if (path === '/auth/login') return body?.username && body?.password ? [200, { token: 'demo', user: { id: 1, username: body.username } }] : E(401, 'Invalid credentials')

  // The case where the server is not answering: the first load fails, a retry works.
  if (current === 'load' && method === 'GET' && path !== '/withdrawals') {
    if (!failedOnce) { await wait(200); failedOnce = failedOnce || path === '/expenses'; return E(500, 'Internal server error') }
  }
  // The case where nothing can be saved.
  if (current === 'save' && method !== 'GET') return E(500, 'Internal server error')

  const acc = path.match(/^\/accounts(?:\/(\d+))?$/)
  const exp = path.match(/^\/expenses(?:\/(\d+))?$/)
  const taken = (name, id) => db.accounts.some((a) => a.name === name && a.id !== id)

  if (path === '/withdrawals') return withdrawals(query.get('month'))
  if (acc) {
    const id = Number(acc[1])
    if (method === 'GET') return [200, clone(db.accounts)]
    if (method === 'POST') {
      if (!body.name) return E(400, 'Name is required')
      if (taken(body.name)) return E(409, 'An account with this name already exists')
      const a = { id: ++nextId, name: body.name, icon: body.icon || 'credit-card', color: body.color, sort_order: db.accounts.length + 1 }
      db.accounts.push(a)
      return [201, a]
    }
    const a = db.accounts.find((x) => x.id === id)
    if (!a) return E(404, 'Account not found')
    if (method === 'PUT') {
      if (taken(body.name, id)) return E(409, 'An account with this name already exists')
      for (const k of ['name', 'icon', 'color']) if (body[k] != null) a[k] = body[k]
      return [200, a]
    }
    db.accounts = db.accounts.filter((x) => x !== a)
    db.expenses = db.expenses.filter((e) => e.account_id !== id)
    return [200, { success: true }]
  }
  if (exp) {
    const id = Number(exp[1])
    if (method === 'GET') return [200, clone([...db.expenses].sort((a, b) => a.account_id - b.account_id))]
    if (method === 'POST') {
      if (!body.account_id || !body.name || body.amount == null) return E(400, 'account_id, name, and amount are required')
      const e = { id: ++nextId, account_id: body.account_id, name: body.name, amount: body.amount, renewal_day: body.renewal_day || null, frequency: body.frequency || 'monthly', expense_type: body.expense_type || 'subscription', end_date: body.end_date || null }
      db.expenses.push(e)
      return [201, e]
    }
    const e = db.expenses.find((x) => x.id === id)
    if (!e) return E(404, 'Expense not found')
    if (method === 'PUT') {
      for (const k of ['name', 'amount', 'account_id', 'frequency', 'expense_type']) if (body[k] != null) e[k] = body[k]
      if (body.renewal_day !== undefined) e.renewal_day = body.renewal_day || null
      if (body.end_date !== undefined) e.end_date = body.end_date || null
      return [200, e]
    }
    db.expenses = db.expenses.filter((x) => x !== e)
    return [200, { success: true }]
  }
  return E(404, 'Not found')
}

// The real address may sit in .env (VITE_API_URL): only the path is read, nothing is ever sent.
window.fetch = async (url, opts = {}) => {
  const u = new URL(String(url), 'http://demo.invalid')
  const method = opts.method || 'GET'
  if (!u.pathname.startsWith('/api/')) throw new TypeError('The preview never goes online')
  await wait(180)
  const [status, body] = await handle(method, u.pathname.slice(4), u.searchParams, opts.body ? JSON.parse(opts.body) : null)
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

// Its own storage, so the preview never touches a real sign-in on the same address.
const kept = new Map(current === 'signin' ? [] : [['token', 'preview']])
Object.defineProperty(window, 'localStorage', { configurable: true, value: {
  getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, String(v)) }, removeItem: (k) => { kept.delete(k) },
} })
