import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { XIcon } from './Icons'

// What was open stays until the sheet has slid away; `turn` gives every opening a fresh form.
export function useSheet() {
  const [state, setState] = useState({ open: false, turn: 0 })
  const show = useCallback((props) => setState((s) => ({ ...props, open: true, turn: s.turn + 1 })), [])
  const hide = useCallback(() => setState((s) => ({ ...s, open: false })), [])
  return [state, show, hide]
}

// The one place where things open: a panel on the right on a computer, from the bottom on a phone.
// Closes with ×, Esc or a click that both starts and ends outside. Keeps the focus inside, then gives it back.
export default function Sheet({ open, onClose, title, footer, children }) {
  const [render, setRender] = useState(false)
  const [shown, setShown] = useState(false)
  const box = useRef(null)
  const from = useRef(null)
  const pressedOutside = useRef(false)
  const titleId = useId()
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!open) {
      setShown(false)
      const t = setTimeout(() => setRender(false), 210)
      return () => clearTimeout(t)
    }
    from.current = document.activeElement
    setRender(true)
    const t = setTimeout(() => setShown(true), 20)
    const onKey = (e) => {
      if (e.key === 'Escape') { close.current(); return }
      if (e.key !== 'Tab' || !box.current) return
      const stops = [...box.current.querySelectorAll('button,a[href],input,select,textarea')].filter((n) => !n.disabled && n.offsetParent !== null)
      const first = stops[0], last = stops[stops.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); from.current?.focus?.({ preventScroll: true }) }
  }, [open])

  useEffect(() => {
    if (!render || !box.current) return
    const auto = box.current.querySelector('[data-autofocus]') || box.current
    auto.focus({ preventScroll: true })
  }, [render])

  if (!render) return null

  return (
    <div
      className={`fixed inset-0 z-50 backdrop-modal transition-opacity duration-200 ease-out ${shown ? 'opacity-100' : 'opacity-0'}`}
      onMouseDown={(e) => { pressedOutside.current = e.target === e.currentTarget }}
      onClick={(e) => { if (e.target === e.currentTarget && pressedOutside.current) onClose() }}
    >
      <div
        ref={box} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        className={`sheet surface-raised ${shown ? 'is-in' : ''}`}
      >
        <div className="flex items-center justify-between gap-4 ps-6 pe-4 pt-5 pb-2">
          <h2 id={titleId} className="text-[20px] font-semibold tracking-[-0.015em] leading-[1.25] text-ink min-w-0 break-words">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="press icon-btn flex-shrink-0"><XIcon className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto scroll-contain px-6 pt-3 pb-6">{children}</div>
        {footer && <div className="px-6 pt-4 pb-[calc(20px_+_var(--sab))] border-t border-line">{footer}</div>}
      </div>
    </div>
  )
}
