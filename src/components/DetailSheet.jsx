import { useEffect, useRef, useState } from 'react'
import { XIcon, PencilIcon, TrashIcon } from './Icons'

// Detail sheet: bottom sheet on phones (≤640px), right panel on desktop.
// Closes on outside click / Esc. Destructive action uses double-confirm.
export default function DetailSheet({ open, onClose, title, subtitle, avatar, amount, rows = [], onEdit, onDelete, deleteLabel = 'Delete', deleteNote }) {
  const [shown, setShown] = useState(false)
  const [render, setRender] = useState(false)
  const [armed, setArmed] = useState(false)
  const armTimer = useRef()
  const armedAt = useRef(0)

  useEffect(() => {
    if (open) {
      setRender(true)
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
    } else {
      setShown(false)
      setArmed(false)
      const t = setTimeout(() => setRender(false), 210)
      return () => clearTimeout(t)
    }
  }, [open])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => () => clearTimeout(armTimer.current), [])

  if (!render) return null

  const handleDelete = () => {
    if (!armed) {
      setArmed(true)
      armedAt.current = Date.now()
      armTimer.current = setTimeout(() => setArmed(false), 4000)
      return
    }
    if (Date.now() - armedAt.current < 400) return // a double click is not a confirmation
    clearTimeout(armTimer.current)
    onDelete()
  }

  return (
    <div className="fixed inset-0 z-[400]" aria-modal="true" role="dialog">
      <div
        className={`absolute inset-0 backdrop-modal transition-opacity duration-200 ease-out ${shown ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <div
        className={`absolute left-0 right-0 bottom-0 sheet-max scroll-contain overflow-y-auto surface-raised rounded-t-[28px] pt-[10px] px-6 pb-[calc(28px_+_var(--sab))]
          sm:left-auto sm:top-0 sm:bottom-0 sm:right-0 sm:w-[400px] sm:max-h-none sm:h-full sm:rounded-none sm:border-l sm:border-line sm:p-8 sm:pt-[calc(2rem_+_var(--sat))] sm:pb-[calc(2rem_+_var(--sab))] sm:pr-[calc(2rem_+_var(--sar))]
          transition-[transform,opacity] duration-200 ease-out ${shown ? 'opacity-100 translate-y-0 sm:translate-x-0' : 'opacity-0 motion-safe:translate-y-full motion-safe:sm:translate-y-0 motion-safe:sm:translate-x-full'}`}
      >
        <div className="w-9 h-1 rounded-full bg-white/[0.14] mx-auto mb-6 sm:hidden" />
        <div className="flex items-start gap-3 mb-7">
          {avatar}
          <div className="flex-1 min-w-0">
            <div className="text-[18px] font-medium tracking-[-0.01em] leading-[1.3] text-ink break-words text-pretty">{title}</div>
            {subtitle && <div className="text-[13px] text-ink-dim truncate">{subtitle}</div>}
          </div>
          <button onClick={onClose} aria-label="Close" className="press hit hidden sm:inline-flex w-9 h-9 items-center justify-center rounded-full text-ink-dim hover:text-ink hover:bg-white/[0.06] transition-colors">
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        {/* A long amount goes to a new line before "/month", not inside the word */}
        {amount && <div className="text-[clamp(32px,10vw,44px)] font-medium tracking-[-0.045em] leading-[1.05] text-ink mb-7 font-number break-words">{amount.replace('/', '\u200B/')}</div>}
        <dl>
          {rows.map((r, i) => (
            <div key={i} className="flex items-center justify-between gap-4 py-3 border-t border-line text-[15px]">
              <dt className="text-ink-dim">{r.label}</dt>
              <dd className="text-ink text-right min-w-0 break-words">{r.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex gap-2 mt-7">
          {onEdit && (
            <button onClick={onEdit} className="press flex-1 min-w-0 inline-flex items-center justify-center gap-2 h-12 px-3 whitespace-nowrap text-[15px] font-medium text-ink bg-surface2 rounded-full hover:bg-[#282828] transition-colors">
              <PencilIcon className="w-4 h-4" />Edit
            </button>
          )}
          <button
            onClick={handleDelete}
            className={`press flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 h-12 px-3 whitespace-nowrap text-[15px] max-[360px]:text-[14px] font-medium text-neg rounded-full transition-colors ${armed ? 'bg-neg/[0.16]' : 'bg-surface2 hover:bg-[#282828]'}`}
          >
            <TrashIcon className="w-4 h-4" />{armed ? 'Confirm' : deleteLabel}
          </button>
        </div>
        {armed && deleteNote && <div className="mt-3 text-[13px] text-neg text-right text-pretty">{deleteNote}</div>}
      </div>
    </div>
  )
}
