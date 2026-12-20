import Avatar from './Avatar'
import BrandMark from './BrandMark'
import { PlusIcon, ChartIcon, XIcon, GearIcon, LogoutIcon } from './Icons'

const itemClass = (active) =>
  `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[15px] transition-colors ${
    active ? 'nav-active-pill text-ink' : 'text-ink-dim hover:bg-white/[0.03] hover:text-ink active:bg-white/[0.05]'
  }`

export default function Sidebar({ accounts, activeView, countFor, onSelect, onAddExpense, onAddAccount, onLogout, onClose }) {
  return (
    <div className="w-[calc(260px_+_var(--sal))] h-full flex flex-col bg-bg md:bg-transparent border-r border-line pt-[var(--sat)] pb-[var(--sab)] pl-[var(--sal)]">
      <div className="px-5 py-5 flex items-center gap-3">
        <BrandMark size={36} />
        <div className="min-w-0">
          <div className="text-[16px] font-medium text-ink leading-tight">Personals</div>
          <div className="text-[13px] text-ink-dim">Recurring Expenses</div>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close menu" className="press hit md:hidden ml-auto -mr-1 w-9 h-9 inline-flex items-center justify-center rounded-full text-ink-dim hover:text-ink hover:bg-white/[0.04] transition-colors">
            <XIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-2 overflow-y-auto scroll-contain">
        <div className="px-3 pb-2 text-[13px] text-ink-dim">Menu</div>
        <button onClick={() => onSelect('dashboard')} className={itemClass(activeView === 'dashboard')}>
          <ChartIcon className="w-[18px] h-[18px]" />
          <span className="truncate">Dashboard</span>
        </button>

        <div className="mt-3 mb-1 px-3 text-[13px] text-ink-dim">Accounts</div>
        {accounts.map((a) => {
          const active = activeView === `account-${a.id}`
          return (
            <button key={a.id} onClick={() => onSelect(`account-${a.id}`)} className={itemClass(active)}>
              <Avatar name={a.name} size={26} />
              <span className="truncate flex-1 text-left">{a.name}</span>
              <span className="text-[13px] font-number text-ink-dim">
                {countFor(a.id)}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="px-3 pb-5 pt-3 space-y-1 border-t border-line">
        <button onClick={onAddExpense} className="press w-full flex items-center gap-2.5 px-3.5 py-2.5 mb-2 rounded-full text-[14px] font-medium text-bg bg-accent hover:bg-brand-700 transition-colors">
          <PlusIcon className="w-[18px] h-[18px]" />New Expense
        </button>
        <button onClick={onAddAccount} className="press w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[14px] text-ink-dim hover:bg-white/[0.03] hover:text-ink transition-colors">
          <PlusIcon className="w-[18px] h-[18px]" />New Account
        </button>
        <button onClick={() => onSelect('settings')} className={`press w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[14px] transition-colors ${activeView === 'settings' ? 'nav-active-pill text-ink' : 'text-ink-dim hover:bg-white/[0.03] hover:text-ink'}`}>
          <GearIcon className="w-[18px] h-[18px]" />Settings
        </button>
        <button onClick={onLogout} className="press w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[14px] text-ink-dim hover:bg-white/[0.03] hover:text-ink transition-colors">
          <LogoutIcon className="w-[18px] h-[18px]" />Log Out
        </button>
      </div>
    </div>
  )
}
