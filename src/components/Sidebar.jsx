import Avatar from './Avatar'
import BrandMark from './BrandMark'
import { PlusIcon, ChartIcon, XIcon, GearIcon, LogoutIcon } from './Icons'

// Same frame as Wealth's sidebar: 216px, mark above the name, grey section labels,
// 15px items, the chosen one white and semibold on a #1F1F1F fill, icons at half
// strength until chosen. Same buttons and handlers as before.
const itemClass = (active) =>
  `group w-full flex items-center gap-[9px] px-2.5 py-2 mb-px rounded-[10px] text-[15px] transition-colors ${
    active ? 'bg-surface2 text-ink font-semibold' : 'text-ink-dim hover:bg-[#1A1A1A] hover:text-ink active:bg-[#1A1A1A]'
  }`
const iconClass = (active) => `w-[18px] h-[18px] flex-shrink-0 ${active ? '' : 'opacity-50'}`
const labelClass = 'px-2.5 mb-1 text-[13px] text-ink-dim'

export default function Sidebar({ accounts, activeView, countFor, onSelect, onAddExpense, onAddAccount, onLogout, onClose }) {
  return (
    <div className="w-[calc(216px_+_var(--sal))] h-full flex flex-col bg-bg md:bg-transparent border-r border-line pt-[calc(20px_+_var(--sat))] pb-[calc(16px_+_var(--sab))] pl-[calc(12px_+_var(--sal))] pr-3">
      <div className="mb-7 px-1.5 flex items-start gap-3">
        <div className="min-w-0">
          <BrandMark size={30} className="mb-2.5" />
          <div className="text-[15px] font-medium text-ink leading-tight">Personals</div>
          <div className="text-[13px] text-ink-dim">Recurring Expenses</div>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close menu" className="press hit md:hidden ml-auto -mr-1 w-9 h-9 inline-flex items-center justify-center rounded-full text-ink-dim hover:text-ink hover:bg-surface2 transition-colors">
            <XIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 -mx-3 px-3 overflow-y-auto scroll-contain">
        <div className="mb-3.5">
          <div className={labelClass}>Overview</div>
          <button onClick={() => onSelect('dashboard')} className={itemClass(activeView === 'dashboard')}>
            <ChartIcon className={iconClass(activeView === 'dashboard')} />
            <span className="truncate">Dashboard</span>
          </button>
        </div>

        <div className="mb-3.5">
          <div className={labelClass}>Add</div>
          <button onClick={onAddExpense} className={`press ${itemClass(false)} !text-ink`}>
            <PlusIcon className="w-[18px] h-[18px] flex-shrink-0 opacity-90" />
            <span className="truncate">New Expense</span>
          </button>
          <button onClick={onAddAccount} className={`press ${itemClass(false)}`}>
            <PlusIcon className={iconClass(false)} />
            <span className="truncate">New Account</span>
          </button>
        </div>

        <div className="mb-3.5">
          <div className={labelClass}>Accounts</div>
          {accounts.map((a) => {
            const active = activeView === `account-${a.id}`
            return (
              <button key={a.id} onClick={() => onSelect(`account-${a.id}`)} className={itemClass(active)}>
                <Avatar name={a.name} size={22} />
                <span className="truncate flex-1 text-left">{a.name}</span>
                <span className="text-[13px] font-normal font-number text-ink-dim">
                  {countFor(a.id)}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      <div className="pt-3 border-t border-line">
        <button onClick={() => onSelect('settings')} className={`press ${itemClass(activeView === 'settings')} !py-[7px] mb-1.5`}>
          <GearIcon className={iconClass(activeView === 'settings')} />
          <span className="truncate">Settings</span>
        </button>
        <button onClick={onLogout} className="flex items-center gap-2 px-2.5 py-1 text-[13px] text-ink-dim hover:text-neg transition-colors">
          <LogoutIcon className="w-4 h-4" />Log Out
        </button>
      </div>
    </div>
  )
}
