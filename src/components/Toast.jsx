import { useState, useEffect, useCallback, createContext, useContext } from 'react'

const ToastContext = createContext()

export function useToast() {
  return useContext(ToastContext)
}

function ToastItem({ toast, onRemove }) {
  const [fx, setFx] = useState('pre')

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFx('on'))
    let gone
    const t = setTimeout(() => {
      setFx('out')
      gone = setTimeout(onRemove, 170)
    }, 2500)
    return () => { cancelAnimationFrame(raf); clearTimeout(t); clearTimeout(gone) }
  }, [onRemove])

  // Neutral surface; the type is carried by the icon's shape and colour.
  const colors = {
    success: 'text-pos',
    error: 'text-neg',
    info: 'text-ink-dim',
  }

  const icons = {
    success: (
      <svg className="ico w-4 h-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
      </svg>
    ),
    error: (
      <svg className="ico w-4 h-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
      </svg>
    ),
    info: (
      <svg className="ico w-4 h-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
      </svg>
    ),
  }

  return (
    <div
      data-fx={fx}
      className="fx toast-surface flex items-start gap-3 ps-4 pe-4 py-3.5 rounded-2xl text-ink text-[14px] leading-[1.4] font-medium sm:max-w-[360px]"
    >
      <span className={`flex-shrink-0 mt-[1px] ${colors[toast.type] || colors.info}`}>{icons[toast.type] || icons.info}</span>
      <span className="min-w-0 break-words text-pretty">{toast.message}</span>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div role="status" aria-live="polite" className="fixed bottom-[calc(1.5rem_+_var(--sab))] inset-x-4 sm:inset-x-auto sm:right-6 z-[100] flex flex-col items-stretch sm:items-end gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
