import { PlusIcon } from './Icons'

// The accounts could not be read: say it where they would be, with the way out.
export function LoadError({ message, onRetry }) {
  return (
    <section role="alert" className="okx-card">
      <h2 className="section-title">Your accounts could not be loaded</h2>
      <p className="mt-2 text-[15px] leading-[1.5] text-ink-dim text-pretty">{message}. Nothing is lost: what you saved is on the server.</p>
      <button type="button" onClick={onRetry} className="press ghost-btn mt-4">Try Again</button>
    </section>
  )
}

export function StaleNotice({ message, onRetry }) {
  return (
    <div role="alert" className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-surface2 ps-4 pe-2 py-2 text-[14px] leading-[1.45] text-ink">
      <span className="min-w-0 text-pretty">This list may be out of date: {message}.</span>
      <button type="button" onClick={onRetry} className="press h-11 px-4 rounded-full font-medium whitespace-nowrap hover:bg-white/[0.06]">Try Again</button>
    </div>
  )
}

export function FirstStart({ hasAccount, onAddAccount, onAddExpense }) {
  return (
    <section className="okx-card">
      <h2 className="section-title">{hasAccount ? 'Now add what you pay every month' : 'Start with an account'}</h2>
      <p className="mt-2 text-[15px] leading-[1.5] text-ink-dim max-w-[52ch] text-pretty">
        {hasAccount ? 'Subscriptions, insurance, financing. The total and the next charges appear here by themselves.' : 'The card or bank your subscriptions are charged to. Then you add the expenses to it.'}
      </p>
      <button type="button" onClick={hasAccount ? onAddExpense : onAddAccount} className={`mt-5 ${hasAccount ? 'ghost-btn press' : 'h-11 ps-3.5 pe-4 inline-flex items-center gap-2 bg-accent text-bg rounded-full text-[14px] font-medium hover:bg-brand-700'}`}><PlusIcon className="w-4 h-4" />{hasAccount ? 'New Expense' : 'New Account'}</button>
    </section>
  )
}

export function Loading({ h = 260 }) {
  return <div aria-busy="true" aria-label="Loading" className="rounded-2xl bg-surface animate-pulse motion-reduce:animate-none" style={{ height: h }} />
}
