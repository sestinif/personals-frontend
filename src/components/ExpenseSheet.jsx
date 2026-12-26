import { useId, useState } from 'react'
import Sheet from './Sheet'
import Avatar from './Avatar'
import { DeleteButton, FormError, Pills, Tabs, fieldClass, labelClass } from './Fields'
import { noAutofill } from '../lib/noAutofill'
import { endDay, eur, remaining } from '../lib/expenses'
import { useRun } from '../useRun'
import { dayNumber, inDays, nextCharge, paymentsLeft } from '../lib/due'

const shortDay = (d) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

function start(expense, accountId, accounts) {
  if (!expense) return { name: '', amount: '', renewal_day: '', frequency: 'monthly', expense_type: 'subscription', end_date: '', account_id: accountId || accounts[0]?.id || '' }
  return {
    name: expense.name,
    amount: expense.amount,
    renewal_day: expense.renewal_day || '',
    frequency: expense.frequency || 'monthly',
    expense_type: expense.expense_type || 'subscription',
    end_date: expense.end_date || '',
    account_id: expense.account_id,
  }
}

// New and edit, one form. In the order one says it: Netflix, 17.99 a month, on the 15th, from Revolut.
function Form({ id, expense, accountId, accounts, onSave, run }) {
  const [form, setForm] = useState(() => start(expense, accountId, accounts))
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const ids = useId()

  const draft = { ...form, amount: parseFloat(form.amount) || 0 }
  const next = nextCharge(draft)
  const left = paymentsLeft(draft)
  const dayHint = form.frequency === 'yearly' ? 'Yearly expenses have no month saved, so no next charge'
    : !form.renewal_day ? 'Day of the month'
    : next ? `Next charge ${shortDay(next)}, ${inDays(next).toLowerCase()}`
    : dayNumber(form.renewal_day) ? 'No more charges before the end date'
    : 'Not a day from 1 to 31: saved as a note'

  const submit = (e) => {
    e.preventDefault()
    const data = { ...form, amount: parseFloat(form.amount), account_id: parseInt(form.account_id) }
    if (form.expense_type === 'subscription') data.end_date = ''
    run(() => onSave(expense?.id, data), (why) => `Not saved: ${why}. What you typed is still here, try again.`)
  }

  return (
    <form id={id} onSubmit={submit} className="space-y-6">
      <div>
        <label htmlFor={`${ids}n`} className={labelClass}>Expense Name</label>
        <div className="flex items-center gap-3">
          <Avatar name={form.name} size={40} />
          <input {...noAutofill('personals-expense-name')} id={`${ids}n`} data-autofocus={expense ? undefined : ''} type="text" value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Netflix, MacBook…" className={fieldClass} required />
        </div>
      </div>

      <div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 items-end">
          <div>
            <label htmlFor={`${ids}a`} className={labelClass}>Amount</label>
            <div className="flex items-baseline gap-1 h-11 border-b border-line-strong focus-within:border-accent transition-colors">
              <span className="text-[32px] leading-none font-semibold tracking-[-0.03em] text-ink-dim">€</span>
              <input
                {...noAutofill('personals-amount')}
                id={`${ids}a`} type="number" step="0.01" min="0" inputMode="decimal" required placeholder="0.00"
                value={form.amount} onChange={(e) => set({ amount: e.target.value })}
                onWheel={(e) => e.currentTarget.blur()}
                className="amount-input h-full flex-1 w-0 min-w-0 p-0 bg-transparent border-0 outline-none text-ink text-[32px] leading-none font-semibold tracking-[-0.03em] font-number placeholder:text-ink-dim"
              />
            </div>
          </div>
          <Tabs label="Frequency" options={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} value={form.frequency} onChange={(v) => set({ frequency: v })} />
        </div>
        {form.frequency === 'yearly' && draft.amount > 0 && <p className="mt-2 text-[13px] text-ink-dim">{eur(draft.amount / 12)}/month</p>}
      </div>

      <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-x-4 items-center">
        <label htmlFor={`${ids}d`} className={`${labelClass} col-span-2`}>Renewal Day</label>
        <input {...noAutofill('personals-renewal-day')} id={`${ids}d`} aria-describedby={`${ids}dh`} type="text" inputMode={form.renewal_day && !dayNumber(form.renewal_day) ? 'text' : 'numeric'} value={form.renewal_day} onChange={(e) => set({ renewal_day: e.target.value })} placeholder="15" className={fieldClass} />
        <p id={`${ids}dh`} className="text-[13px] leading-[1.45] text-ink-dim text-pretty">{dayHint}</p>
      </div>

      <Pills label="Account" value={Number(form.account_id)} onChange={(v) => set({ account_id: v })}
        options={accounts.map((a) => ({ value: a.id, label: a.name, icon: <Avatar name={a.name} icon={a.icon} size={22} /> }))} />

      <div>
        <Tabs label="Type" options={[{ value: 'subscription', label: 'Subscription' }, { value: 'financing', label: 'Financing' }]} value={form.expense_type} onChange={(v) => set({ expense_type: v })} />
        {form.expense_type === 'financing' && (
          <div className="mt-4">
            <label htmlFor={`${ids}e`} className={labelClass}>End Date</label>
            <input {...noAutofill('personals-end-date')} id={`${ids}e`} type="date" value={form.end_date} onChange={(e) => set({ end_date: e.target.value })} className={fieldClass} />
            {form.end_date && (
              <p className="mt-2 text-[13px] leading-[1.45] text-ink-dim">
                {remaining(form.end_date) === 'Ended' ? `Ended ${endDay(form.end_date)}, still in the monthly total` : remaining(form.end_date)}
                {left && draft.amount > 0 && `, ${left.count} ${left.count === 1 ? 'payment' : 'payments'}, about ${eur(left.total)} to go`}
              </p>
            )}
          </div>
        )}
      </div>
    </form>
  )
}

export default function ExpenseSheet({ open, turn, expense, accountId, accounts, onClose, onSave, onDelete }) {
  return <Inner key={turn} {...{ open, turn, expense, accountId, accounts, onClose, onSave, onDelete }} />
}

function Inner({ open, turn, expense, accountId, accounts, onClose, onSave, onDelete }) {
  const { busy, error, run } = useRun(onClose)
  return (
    <Sheet open={open} onClose={onClose} title={expense ? 'Edit Expense' : 'New Expense'}
      footer={
        <>
          {error && <FormError>{error}</FormError>}
          <div className="flex gap-3">
            {expense && <DeleteButton onDelete={() => run(() => onDelete(expense.id), (why) => `Not deleted: ${why}. Try again.`)} disabled={busy} />}
            <button type="submit" form={`expense-${turn}`} disabled={busy} className="flex-1 h-12 px-5 text-[15px] font-medium text-bg bg-accent rounded-full hover:bg-brand-700 disabled:cursor-not-allowed">
              {expense ? 'Update' : 'Add Expense'}
            </button>
          </div>
        </>
      }>
      <Form id={`expense-${turn}`} {...{ expense, accountId, accounts, onSave, run }} />
    </Sheet>
  )
}
