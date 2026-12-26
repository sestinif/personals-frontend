import { useState } from 'react'
import BrandMark from './BrandMark'

const fieldClass = 'w-full h-[52px] px-3.5 bg-transparent border-[1.5px] border-line-strong rounded-xl text-ink text-[16px] placeholder:text-ink-dim focus:border-accent outline-none transition-colors'

export default function AuthPage({ onAuth, apiUrl }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json().catch(() => ({})) // a server waking up answers with a page, not JSON
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      onAuth(data.token, data.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-fill app-canvas flex items-center justify-center px-6 pt-[calc(1rem_+_var(--sat))] pb-[calc(1rem_+_var(--sab))]">
      <div className="w-full max-w-[360px]">
        <div className="mb-8">
          <BrandMark size={44} className="mb-7" />
          <h1 className="text-[40px] font-bold text-ink tracking-[-0.035em] leading-[1.1]">Personals</h1>
          <p className="text-[15px] text-ink-dim mt-2">Sign in to your account</p>
        </div>

        <div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-[13px] text-ink-dim mb-2">Username</label>
              <input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} className={fieldClass} required autoFocus autoComplete="username" />
            </div>
            <div>
              <label htmlFor="password" className="block text-[13px] text-ink-dim mb-2">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={fieldClass} required autoComplete="current-password" />
            </div>

            {error && (
              <div role="alert" className="px-3.5 py-3 rounded-xl bg-neg/[0.08]">
                <p className="text-[14px] text-neg">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full h-[52px] mt-2 text-[16px] font-semibold text-bg bg-accent rounded-full hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? 'Signing In…' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
