import { useState, useEffect, useCallback } from 'react'
import Dashboard from './components/Dashboard'
import AccountView from './components/AccountView'
import Modal from './components/Modal'
import ExpenseForm from './components/ExpenseForm'
import AccountForm from './components/AccountForm'
import AuthPage from './components/AuthPage'
import Settings from './components/Settings'
import Sidebar from './components/Sidebar'
import { ToastProvider, useToast } from './components/Toast'

const API_BASE = import.meta.env.VITE_API_URL || ''
const API = API_BASE + '/api'

let authToken = localStorage.getItem('token')

async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`
  const res = await fetch(`${API}${path}`, {
    headers,
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  })
  if (res.status === 401) {
    authToken = null
    localStorage.removeItem('token')
    window.location.reload()
    throw new Error('Session expired')
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.error || `API error: ${res.status}`)
  }
  return res.json()
}

function AppContent({ onLogout }) {
  const toast = useToast()
  const [dashboard, setDashboard] = useState(null)
  const [accounts, setAccounts] = useState([])
  const [expenses, setExpenses] = useState([])
  const [activeView, setActiveView] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [expenseModal, setExpenseModal] = useState({ open: false, expense: null, defaultAccountId: null })
  const [accountModal, setAccountModal] = useState({ open: false, account: null })

  const loadData = useCallback(async () => {
    const [dash, accs, exps] = await Promise.all([api('/dashboard'), api('/accounts'), api('/expenses')])
    setDashboard(dash)
    setAccounts(accs)
    setExpenses(exps)
  }, [])

  // A failed load used to end in silence: an empty sidebar that read as "no accounts"
  const refresh = useCallback(() => {
    loadData().catch((err) => toast(err.message, 'error'))
  }, [loadData, toast])

  useEffect(() => { refresh() }, [refresh])

  // Stable function: the Overview refetches whenever its identity changes
  const loadWithdrawals = useCallback((month) => api(`/withdrawals${month ? `?month=${month}` : ''}`), [])

  // What was open stays until the card has faded out: emptied at once, "Edit Expense" flashed into "New Expense"
  const closeExpenseModal = () => setExpenseModal((m) => ({ ...m, open: false }))
  const closeAccountModal = () => setAccountModal((m) => ({ ...m, open: false }))

  const handleSaveExpense = async (data) => {
    const isEdit = !!expenseModal.expense
    try {
      if (isEdit) await api(`/expenses/${expenseModal.expense.id}`, { method: 'PUT', body: data })
      else await api('/expenses', { method: 'POST', body: data })
    } catch (err) {
      // keep the modal open with what was typed
      toast(err.message, 'error')
      return false
    }
    closeExpenseModal()
    toast(isEdit ? 'Expense updated' : 'Expense added', 'success')
    refresh()
  }

  const handleDeleteExpense = async (id) => {
    try {
      await api(`/expenses/${id}`, { method: 'DELETE' })
    } catch (err) {
      toast(err.message, 'error')
      return
    }
    toast('Expense deleted', 'info')
    refresh()
  }

  const handleSaveAccount = async (data) => {
    const isEdit = !!accountModal.account
    try {
      if (isEdit) await api(`/accounts/${accountModal.account.id}`, { method: 'PUT', body: data })
      else await api('/accounts', { method: 'POST', body: data })
    } catch (err) {
      // keep the modal open so the name can be changed
      toast(err.message, 'error')
      return false
    }
    closeAccountModal()
    toast(isEdit ? 'Account updated' : 'Account added', 'success')
    refresh()
  }

  const handleDeleteAccount = async (id) => {
    try {
      await api(`/accounts/${id}`, { method: 'DELETE' })
    } catch (err) {
      toast(err.message, 'error')
      return
    }
    toast('Account deleted', 'info')
    setActiveView('dashboard')
    refresh()
  }

  const getExpensesForAccount = (id) => expenses.filter((e) => e.account_id === id)
  const openAddExpense = (accountId) => setExpenseModal({ open: true, expense: null, defaultAccountId: accountId ?? accounts[0]?.id })

  const activeAccount = activeView.startsWith('account-')
    ? accounts.find((a) => a.id === parseInt(activeView.replace('account-', '')))
    : null

  return (
    <div className="flex app-shell">
      {sidebarOpen && <div className="fixed inset-0 z-20 backdrop-modal md:hidden animate-fade-in" onClick={() => setSidebarOpen(false)} />}

      <aside className={`${sidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 motion-reduce:translate-x-0 motion-reduce:pointer-events-none md:opacity-100'} fixed md:static z-30 h-full flex-shrink-0 transition-[transform,opacity] duration-200 ease-out md:translate-x-0`}>
        <Sidebar
          accounts={accounts}
          activeView={activeView}
          countFor={(id) => getExpensesForAccount(id).length}
          onSelect={(v) => { setActiveView(v); setSidebarOpen(false) }}
          onAddExpense={() => { openAddExpense(); setSidebarOpen(false) }}
          onAddAccount={() => { setAccountModal({ open: true, account: null }); setSidebarOpen(false) }}
          onLogout={onLogout}
          onClose={() => setSidebarOpen(false)}
        />
      </aside>

      <main className="flex-1 overflow-y-auto app-canvas">
        <div className="md:hidden sticky top-0 z-10 bg-bg px-3 pb-2 pt-[calc(0.5rem_+_var(--sat))]">
          <button onClick={() => setSidebarOpen(true)} aria-label="Open menu" className="press hit w-10 h-10 inline-flex items-center justify-center rounded-full text-ink hover:bg-white/[0.05]">
            <svg className="ico w-5 h-5" fill="none" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>
          </button>
        </div>

        <div key={activeView} className="px-6 md:px-12 pt-6 pb-[calc(4rem_+_var(--sab))] md:py-12 max-w-5xl">
          {activeAccount ? (
            <AccountView
              account={activeAccount}
              expenses={expenses}
              onAddExpense={openAddExpense}
              onEditExpense={(expense) => setExpenseModal({ open: true, expense, defaultAccountId: null })}
              onDeleteExpense={handleDeleteExpense}
              onEditAccount={(account) => setAccountModal({ open: true, account })}
              onDeleteAccount={handleDeleteAccount}
            />
          ) : activeView === 'settings' ? (
            <Settings />
          ) : (
            <Dashboard loadWithdrawals={loadWithdrawals} />
          )}
        </div>
      </main>

      <Modal open={expenseModal.open} onClose={closeExpenseModal} title={expenseModal.expense ? 'Edit Expense' : 'New Expense'}>
        <ExpenseForm
          expense={expenseModal.expense}
          accounts={expenseModal.defaultAccountId
            ? [accounts.find((a) => a.id === expenseModal.defaultAccountId), ...accounts.filter((a) => a.id !== expenseModal.defaultAccountId)].filter(Boolean)
            : accounts}
          onSubmit={handleSaveExpense}
          onCancel={closeExpenseModal}
        />
      </Modal>

      <Modal open={accountModal.open} onClose={closeAccountModal} title={accountModal.account ? 'Edit Account' : 'New Account'}>
        <AccountForm account={accountModal.account} onSubmit={handleSaveAccount} onCancel={closeAccountModal} />
      </Modal>
    </div>
  )
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  const handleAuth = (newToken, userData) => {
    authToken = newToken
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(userData))
    setToken(newToken)
  }

  const handleLogout = () => {
    authToken = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
  }

  if (!token) return <AuthPage onAuth={handleAuth} apiUrl={API_BASE} />

  return (
    <ToastProvider>
      <AppContent onLogout={handleLogout} />
    </ToastProvider>
  )
}
