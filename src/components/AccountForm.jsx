import { useState, useEffect } from 'react'
import { AccountIcon } from './Icons'
import { noAutofill } from '../lib/noAutofill'

const iconOptions = [
  { value: 'building', label: 'Bank' },
  { value: 'credit-card', label: 'Card' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'briefcase', label: 'Business' },
]

const fieldClass = 'w-full h-12 px-3.5 bg-transparent border border-line-strong rounded-xl text-ink text-[16px] placeholder:text-ink-dim focus:border-accent outline-none transition-colors'
const labelClass = 'block text-[13px] text-ink-dim mb-1.5'

export default function AccountForm({ account, onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: '', icon: 'credit-card' })

  useEffect(() => {
    if (account) setForm({ name: account.name, icon: account.icon || 'credit-card' })
  }, [account])

  const handleSubmit = (e) => {
    e.preventDefault()
    // color is kept in the DB but no longer shown; preserve it, default to indigo.
    onSubmit({ name: form.name, icon: form.icon, color: account?.color || '#8D9BFF' })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className={labelClass}>Account Name</label>
        <input
          {...noAutofill('personals-account-name')}
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Intesa Sanpaolo"
          className={fieldClass}
          required
          autoFocus
        />
      </div>

      <div>
        <label className={labelClass}>Icon</label>
        <div className="grid grid-cols-4 gap-2">
          {iconOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm({ ...form, icon: opt.value })}
              className={`press flex flex-col items-center gap-1.5 py-3 rounded-xl border text-[13px] transition-colors ${
                form.icon === opt.value
                  ? 'border-accent bg-surface2 text-ink'
                  : 'border-transparent bg-white/[0.03] text-ink-dim hover:text-ink'
              }`}
            >
              <AccountIcon icon={opt.value} className="w-5 h-5" />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel} className="press flex-1 h-12 text-[15px] font-medium text-ink bg-white/[0.07] rounded-full hover:bg-white/[0.1] transition-colors">
          Cancel
        </button>
        <button type="submit" className="flex-1 h-12 text-[15px] font-medium text-bg bg-accent rounded-full hover:bg-brand-700 transition-colors">
          {account ? 'Update' : 'Add'}
        </button>
      </div>
    </form>
  )
}
