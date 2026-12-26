import { useCallback, useEffect, useState } from 'react'
import { useToast } from './components/Toast'

export const API_BASE = import.meta.env.VITE_API_URL || ''
const API = API_BASE + '/api'

let authToken = localStorage.getItem('token')
export const setAuthToken = (token) => { authToken = token }

export async function api(path, opts = {}) {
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

// Accounts and expenses, with the same calls as before. A save or a delete answers with
// the error text (or null), so the form can say it next to its button and stay open.
export function useData() {
  const toast = useToast()
  const [data, setData] = useState(null) // null until the first load has worked
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setError(null)
    try {
      const [accounts, expenses] = await Promise.all([api('/accounts'), api('/expenses')])
      setData({ accounts, expenses })
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const send = async (path, method, body, done, tone = 'success') => {
    try {
      await api(path, { method, body })
    } catch (err) {
      return err.message
    }
    toast(done, tone)
    refresh()
    return null
  }

  return {
    accounts: data?.accounts || [],
    expenses: data?.expenses || [],
    loading: !data && !error,
    failed: !data && error,          // nothing to show: the page says so
    stale: data && error,            // an old list is on screen: a line says so
    refresh,
    saveExpense: (id, body) => id ? send(`/expenses/${id}`, 'PUT', body, 'Expense updated') : send('/expenses', 'POST', body, 'Expense added'),
    deleteExpense: (id) => send(`/expenses/${id}`, 'DELETE', undefined, 'Expense deleted', 'info'),
    saveAccount: (id, body) => id ? send(`/accounts/${id}`, 'PUT', body, 'Account updated') : send('/accounts', 'POST', body, 'Account added'),
    deleteAccount: (id) => send(`/accounts/${id}`, 'DELETE', undefined, 'Account deleted', 'info'),
  }
}
