// A ledger row: optional avatar, name + detail on the left, amount (+ optional sub) on the right.
// The whole row is a button that opens the detail sheet.
export default function LedgerRow({ avatar, title, sub, amount, amountSub, tone, onClick }) {
  const amtClass = tone === 'up' ? 'text-pos' : tone === 'down' ? 'text-neg' : 'text-ink'
  return (
    <button
      onClick={onClick}
      className="w-full grid grid-cols-[1fr_auto] gap-4 items-center py-4 border-t border-line text-left transition-colors hover:bg-white/[0.02] active:bg-white/[0.04]"
    >
      <span className="min-w-0 flex items-center gap-3">
        {avatar}
        <span className="min-w-0">
          <span className={`block text-[15px] text-ink ${onClick ? 'truncate' : 'break-words'}`}>{title}</span>
          {sub && <span className="block text-[13px] text-ink-dim break-words text-pretty mt-[1px]">{sub}</span>}
        </span>
      </span>
      <span className="text-right whitespace-nowrap">
        <span className={`block text-[16px] font-medium font-number tracking-[-0.02em] ${amtClass}`}>{amount}</span>
        {amountSub && <span className="block text-[13px] text-ink-dim font-number mt-[1px]">{amountSub}</span>}
      </span>
    </button>
  )
}
