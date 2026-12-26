import { useState } from 'react'
import Sheet from './Sheet'
import { AccountIcon } from './Icons'
import { DeleteButton, FormError, Pills, fieldClass, labelClass } from './Fields'
import { useRun } from '../useRun'
import { noAutofill } from '../lib/noAutofill'

const iconOptions = [
  { value: 'building', label: 'Bank' },
  { value: 'credit-card', label: 'Card' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'briefcase', label: 'Business' },
].map((o) => ({ ...o, icon: <AccountIcon icon={o.value} className="w-[18px] h-[18px]" /> }))

export default function AccountSheet(props) {
  return <Inner key={props.turn} {...props} />
}

function Inner({ open, account, count = 0, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({ name: account?.name || '', icon: account?.icon || 'credit-card' })
  const { busy, error, run } = useRun(onClose)
  const [armed, setArmed] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    // color is kept in the DB but no longer shown; preserve it, default to indigo.
    run(() => onSave(account?.id, { name: form.name, icon: form.icon, color: account?.color || '#8D9BFF' }), (why) => `Not saved: ${why}.`)
  }

  return (
    <Sheet open={open} onClose={onClose} title={account ? 'Edit Account' : 'New Account'}
      footer={
        <>
          {error && <FormError>{error}</FormError>}
          {armed && count > 0 && <FormError>Its {count} {count === 1 ? 'expense is' : 'expenses are'} deleted too.</FormError>}
          <div className="flex gap-3">
            {account && <DeleteButton onDelete={() => run(() => onDelete(account.id), (why) => `Not deleted: ${why}. Try again.`)} disabled={busy} onArm={setArmed} />}
            <button type="submit" form="account-form" disabled={busy} className="flex-1 h-12 px-5 text-[15px] font-medium text-bg bg-accent rounded-full hover:bg-brand-700 disabled:cursor-not-allowed">
              {account ? 'Update' : 'Add Account'}
            </button>
          </div>
        </>
      }>
      <form id="account-form" onSubmit={submit} className="space-y-7">
        <div>
          <label htmlFor="account-name" className={labelClass}>Account Name</label>
          <input {...noAutofill('personals-account-name')} id="account-name" data-autofocus="" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Intesa Sanpaolo" className={fieldClass} required />
        </div>
        <Pills label="Icon" options={iconOptions} value={form.icon} onChange={(v) => setForm({ ...form, icon: v })} />
      </form>
    </Sheet>
  )
}
