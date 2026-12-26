import { useRef, useState } from 'react'
import AuthPage from './components/AuthPage'
import AccountActions from './components/AccountActions'
import AccountSheet from './components/AccountSheet'
import Avatar from './components/Avatar'
import BrandMark from './components/BrandMark'
import ExpenseSheet from './components/ExpenseSheet'
import Ledger from './components/Ledger'
import Settings from './components/Settings'
import Sheet, { useSheet } from './components/Sheet'
import { Financing, fixedTotal, plural } from './components/Fixed'
import { FirstStart, LoadError, Loading, StaleNotice } from './components/States'
import { ChevronIcon, GearIcon, LogoutIcon, PlusIcon } from './components/Icons'
import { HeroEur } from './components/CountUp'
import { SpentCard, monthLabel, useSpent } from './components/Spent'
import { ToastProvider } from './components/Toast'
import { API_BASE, api, setAuthToken, useData } from './useData'
import { accountMonthly, eur } from './lib/expenses'

// The figure that leads the page: 'fixed' (what goes out by itself every month) or
// 'spent' (what really left the business account). Change the word and the two swap places.
const FIRST_FIGURE = 'fixed'

const loadWithdrawals = (month) => api(`/withdrawals${month ? `?month=${month}` : ''}`)

// The whole app on one page. No sidebar, no account pages: an account is a filter.
function OnePage({ onLogout, first }) {
  const d = useData()
  const s = useSpent(loadWithdrawals)
  const [picked, setPicked] = useState(null)
  const [settings, setSettings] = useState(false)
  const [expense, openExpense, closeExpense] = useSheet()
  const [account, openAccount, closeAccount] = useSheet()
  const spent = useRef(null)

  const active = d.accounts.find((a) => a.id === picked)
  const shown = active ? d.expenses.filter((e) => e.account_id === active.id) : d.expenses
  const total = fixedTotal(d.accounts, d.expenses)
  const rows = d.accounts.map((a) => ({ a, sum: accountMonthly(a.id, d.expenses) })).sort((x, y) => y.sum - x.sum)
  const addAccount = () => openAccount({})
  const addExpense = () => openExpense({ accountId: active?.id })
  const openRow = (e) => openExpense({ expense: e })
  const spentFirst = first === 'spent'
  const spentLine = !spentFirst && s.data?.month && !s.off && !s.early && !s.error

  const fixedColumn = (
    <div className="min-w-0">
      {d.failed ? <LoadError message={d.failed} onRetry={d.refresh} /> : d.loading ? <Loading h={300} /> : !d.accounts.length ? <FirstStart onAddAccount={addAccount} /> : (
        <>
          <header className={`op-hero ${total >= 10000 ? 'is-long' : ''}`}>
            <h1 className="section-title">Fixed Every Month</h1>
            <div className="mt-2.5"><HeroEur value={total} /></div>
            <p className="mt-3.5 text-[15px] text-ink">{plural(d.expenses.length, 'expense')} on {plural(d.accounts.length, 'account')}</p>
          </header>

          {total > 0 && (
            <div className={`op-bar mt-6 ${active ? '' : 'is-all'}`} aria-hidden="true">
              {rows.filter((r) => r.sum > 0).map((r) => <span key={r.a.id} className={active?.id === r.a.id ? 'is-on' : ''} style={{ flex: r.sum }} />)}
            </div>
          )}
          <div className="op-accounts mt-3" role="group" aria-label="Show one account">
            {rows.map(({ a, sum }) => (
              <button key={a.id} type="button" aria-pressed={active?.id === a.id} onClick={() => setPicked(active?.id === a.id ? null : a.id)} className="op-acc">
                <Avatar name={a.name} icon={a.icon} size={28} />
                <span className="min-w-0">
                  <span className="text-[13px] leading-[1.35] text-ink-dim break-words line-clamp-2">{a.name}</span>
                  <span className="block text-[15px] leading-[1.35] font-medium font-number text-ink">{eur(sum)}</span>
                </span>
              </button>
            ))}
            <button type="button" onClick={addAccount} className="op-acc is-new"><span className="w-7 flex justify-center flex-shrink-0"><PlusIcon className="w-[18px] h-[18px]" /></span><span className="text-[14px]">New Account</span></button>
          </div>

          {spentLine && (
            <button type="button" onClick={() => spent.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })} className="row-btn min-[1000px]:hidden mt-5 border-y border-line">
              <span className="flex items-center justify-between gap-3 min-h-[52px] text-[15px]">
                <span className="text-ink-dim">{s.data.month === s.today ? 'Spent So Far in' : 'Spent in'} {monthLabel(s.data.month)}</span>
                <span className="flex items-center gap-2 font-medium font-number whitespace-nowrap">{eur(s.data.total_eur)}<ChevronIcon className="w-4 h-4 rotate-90 text-ink-dim" /></span>
              </span>
            </button>
          )}

          {active && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <div className="min-w-0">
                <h2 className="text-[22px] font-bold tracking-[-0.02em] leading-[1.25] break-words">{active.name}</h2>
                <p className="mt-1 text-[14px] text-ink-dim">{plural(shown.length, 'expense')}</p>
              </div>
              <AccountActions account={active} onEdit={() => openAccount({ account: active })} />
            </div>
          )}
          <div className={active ? 'mt-3' : 'mt-7'}>
            {d.expenses.length ? <Ledger expenses={shown} accounts={d.accounts} showAccount={!active} onOpen={openRow} limit={12} empty="No expenses on this account" /> : <FirstStart hasAccount onAddExpense={addExpense} />}
          </div>
          {/* On a phone the instalments follow the list; on a computer they sit in the right column */}
          <div className="min-[1000px]:hidden mt-10 empty:hidden"><Financing expenses={shown} onOpen={openRow} /></div>
        </>
      )}
    </div>
  )

  const spentColumn = (
    <div className="min-w-0 space-y-9">
      <div ref={spent} className="scroll-mt-20"><SpentCard s={s} /></div>
      <div className="max-[999px]:hidden"><Financing expenses={shown} onOpen={openRow} /></div>
    </div>
  )

  return (
    <main className="app-shell overflow-y-auto">
      <div className="op-top">
        <div className="op !pb-0 h-16 flex items-center gap-2">
          <BrandMark size={30} />
          <span className="ms-1 text-[15px] font-medium max-[374px]:sr-only">Personals</span>
          <button type="button" onClick={() => setSettings(true)} aria-label="Settings" className="press icon-btn ml-auto"><GearIcon className="w-5 h-5" /></button>
          <button type="button" onClick={onLogout} aria-label="Log Out" className="press icon-btn max-md:hidden"><LogoutIcon className="w-5 h-5" /></button>
          {d.accounts.length > 0 && <button type="button" onClick={addExpense} className="h-11 ps-3.5 pe-4 inline-flex items-center gap-1.5 bg-accent text-bg rounded-full text-[14px] font-medium hover:bg-brand-700"><PlusIcon className="w-4 h-4" />New Expense</button>}
        </div>
      </div>

      <div className="op !pt-5 md:!pt-9">
        {d.stale && <StaleNotice message={d.stale} onRetry={d.refresh} />}
        <div className={`op-body ${spentFirst ? 'is-spent-first' : ''}`}>
          {spentFirst ? <>{spentColumn}{fixedColumn}</> : <>{fixedColumn}{spentColumn}</>}
        </div>
      </div>

      <ExpenseSheet {...expense} accounts={d.accounts} onClose={closeExpense} onSave={d.saveExpense} onDelete={d.deleteExpense} />
      <AccountSheet {...account} count={d.expenses.filter((e) => e.account_id === account.account?.id).length} onClose={closeAccount} onSave={d.saveAccount}
        onDelete={async (id) => { const failed = await d.deleteAccount(id); if (!failed) setPicked(null); return failed }} />
      <Sheet open={settings} onClose={() => setSettings(false)} title="Settings" footer={<button type="button" onClick={onLogout} className="press ghost-btn w-full"><LogoutIcon className="w-4 h-4" />Log Out</button>}><Settings /></Sheet>
    </main>
  )
}

export default function App({ first = FIRST_FIGURE }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  const handleAuth = (newToken, userData) => {
    setAuthToken(newToken)
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(userData))
    setToken(newToken)
  }

  const handleLogout = () => {
    setAuthToken(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
  }

  if (!token) return <AuthPage onAuth={handleAuth} apiUrl={API_BASE} />

  return (
    <ToastProvider>
      <OnePage onLogout={handleLogout} first={first} />
    </ToastProvider>
  )
}
