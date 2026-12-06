import { useState } from 'react'
import Avatar from './Avatar'
import ExpenseLedger from './ExpenseLedger'
import DetailSheet from './DetailSheet'
import { PlusIcon, PencilIcon, ExternalLinkIcon } from './Icons'
import { eur, accountMonthly } from '../lib/expenses'
import { CountEur } from './CountUp'
import { bankBrand } from '../lib/banks'

// One account's page: header + monthly total + its expenses (row -> sheet).
// Editing / deleting the account is in a sheet opened from the header.
export default function AccountView({ account, expenses, onAddExpense, onEditExpense, onDeleteExpense, onEditAccount, onDeleteAccount }) {
  const [acctSheet, setAcctSheet] = useState(false)
  const items = expenses.filter((e) => e.account_id === account.id)
  const monthly = accountMonthly(account.id, expenses)
  const login = bankBrand(account.name)?.login

  return (
    <div>
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={account.name} size={44} />
          <div className="min-w-0">
            <h1 className="text-[25px] font-medium text-ink tracking-tight leading-tight line-clamp-2 break-words text-balance">{account.name}</h1>
            <div className="text-[14px] text-ink-dim">{items.length} active {items.length === 1 ? 'expense' : 'expenses'}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {login && (
            <a href={login} target="_blank" rel="noopener noreferrer" aria-label={`Log in to ${account.name}`} className="press hit h-9 inline-flex items-center justify-center gap-1.5 ps-3 pe-3.5 rounded-full border border-line text-ink-dim hover:text-ink hover:border-line-strong transition-colors text-[14px] max-[640px]:w-9 max-[640px]:px-0">
              <ExternalLinkIcon className="w-4 h-4" />
              <span className="max-[640px]:hidden">Log In</span>
            </a>
          )}
          <button onClick={() => setAcctSheet(true)} aria-label="Edit account" className="press hit w-9 h-9 inline-flex items-center justify-center rounded-full border border-line text-ink-dim hover:text-ink hover:border-line-strong transition-colors">
            <PencilIcon className="w-4 h-4" />
          </button>
          <button onClick={() => onAddExpense(account.id)} className="hit inline-flex items-center justify-center gap-2 bg-accent text-bg font-medium rounded-full h-9 ps-3.5 pe-4 text-[14px] hover:bg-brand-700 transition-colors max-[640px]:w-9 max-[640px]:px-0 max-[640px]:rounded-full">
            <PlusIcon className="w-4 h-4" />
            <span className="max-[640px]:hidden">Add Expense</span>
          </button>
        </div>
      </div>

      <div className="card p-[18px] mb-1">
        <div className="text-[13px] text-ink-dim">Monthly Spend</div>
        <div className="text-[33px] tracking-tight mt-[2px] text-ink font-number hero-amount"><CountEur value={monthly} /></div>
      </div>

      <ExpenseLedger
        expenses={items}
        accounts={[account]}
        grouped={false}
        onEditExpense={onEditExpense}
        onDeleteExpense={onDeleteExpense}
        emptyLabel="No expenses on this account"
      />

      <DetailSheet
        open={acctSheet}
        onClose={() => setAcctSheet(false)}
        title={account.name}
        subtitle={`${items.length} ${items.length === 1 ? 'expense' : 'expenses'}`}
        avatar={<Avatar name={account.name} size={40} />}
        amount={`${eur(monthly)}/month`}
        rows={[
          { label: 'Expenses', value: items.length },
          { label: 'Monthly Total', value: eur(monthly) },
        ]}
        onEdit={() => { setAcctSheet(false); onEditAccount(account) }}
        onDelete={() => { setAcctSheet(false); onDeleteAccount(account.id) }}
        deleteLabel="Delete Account"
      />
    </div>
  )
}
