import { useEffect, useRef, useState } from 'react'
import { XIcon, PencilIcon, TrashIcon } from './Icons'

// Detail sheet: bottom sheet on phones (≤640px), right panel on desktop.
// Closes on outside click / Esc. Destructive action uses double-confirm.
export default function DetailSheet({ open, onClose, title, subtitle, avatar, amount, rows = [], onEdit, onDelete, deleteLabel = 'Delete' }) {
  const [shown, setShown] = useState(false)
  const [render, setRender] = useState(false)
  const [armed, setArmed] = useState(false)
  const armTimer = useRef()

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
      armTimer.current = setTimeout(() => setArmed(false), 4000)
      return
    }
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
        className={`absolute left-0 right-0 bottom-0 sheet-max scroll-contain overflow-y-auto bg-surface surface-raised border-t border-line rounded-t-[20px] p-[10px_18px_24px]
          sm:left-auto sm:top-0 sm:bottom-0 sm:right-0 sm:w-[380px] sm:max-h-none sm:h-full sm:rounded-none sm:border-t-0 sm:border-l sm:p-6
          transition-[transform,opacity] duration-200 ease-out ${shown ? 'opacity-100 translate-y-0 sm:translate-x-0' : 'opacity-0 motion-safe:translate-y-full motion-safe:sm:translate-y-0 motion-safe:sm:translate-x-full'}`}
      >
        <div className="w-9 h-1 rounded-full bg-white/[0.16] mx-auto mb-4 sm:hidden" />
        <div className="flex items-start gap-3 mb-3">
          {avatar}
          <div className="flex-1 min-w-0">
            <div className="text-[16px] leading-[1.35] text-ink break-words text-pretty">{title}</div>
            {subtitle && <div className="text-[13px] text-ink-dim truncate">{subtitle}</div>}
          </div>
          <button onClick={onClose} aria-label="Close" className="press hit hidden sm:inline-flex w-8 h-8 items-center justify-center rounded-lg text-ink-dim hover:text-ink hover:bg-white/[0.06] transition-colors">
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        {amount && <div className="text-[29px] tracking-tight text-ink mb-3 font-number">{amount}</div>}
        <dl>
          {rows.map((r, i) => (
            <div key={i} className="flex items-center justify-between gap-4 py-[11px] border-t border-line text-[14px]">
              <dt className="text-ink-dim">{r.label}</dt>
              <dd className="text-ink text-right min-w-0 break-words">{r.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex gap-2 mt-4">
          {onEdit && (
            <button onClick={onEdit} className="press flex-1 inline-flex items-center justify-center gap-2 py-[11px] text-[15px] text-ink bg-transparent border border-line rounded-full hover:border-line-strong">
              <PencilIcon className="w-4 h-4" />Edit
            </button>
          )}
          <button
            onClick={handleDelete}
            className={`press flex-1 inline-flex items-center justify-center gap-2 py-[11px] text-[15px] text-neg rounded-full border ${armed ? 'bg-neg/[0.12] border-neg/40' : 'bg-transparent border-line'}`}
          >
            <TrashIcon className="w-4 h-4" />{armed ? 'Confirm' : deleteLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
