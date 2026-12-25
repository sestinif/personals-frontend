import { useEffect, useRef, useState } from 'react'
import { XIcon } from './Icons'

export default function Modal({ open, onClose, title, children }) {
  const overlayRef = useRef()
  // Where the press began: selecting text in a field and letting go outside the
  // card also ends as a click on the backdrop, and closed the form with all in it.
  const pressedOutside = useRef(false)
  const [isVisible, setIsVisible] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)

  useEffect(() => {
    if (open) {
      setShouldRender(true)
      document.body.style.overflow = 'hidden'
      requestAnimationFrame(() => requestAnimationFrame(() => setIsVisible(true)))
    } else {
      setIsVisible(false)
      document.body.style.overflow = ''
      const t = setTimeout(() => setShouldRender(false), 170)
      return () => clearTimeout(t)
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') onClose() }
    if (open) window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [open, onClose])

  if (!shouldRender) return null

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 backdrop-modal scroll-contain flex items-center justify-center px-4 pt-[calc(1rem_+_var(--sat))] pb-[calc(1rem_+_var(--sab))] transition-opacity ease-out ${isVisible ? 'opacity-100 duration-300' : 'opacity-0 duration-150'}`}
      onMouseDown={(e) => { pressedOutside.current = e.target === overlayRef.current }}
      onClick={(e) => { if (e.target === overlayRef.current && pressedOutside.current) onClose() }}
    >
      <div
        className="relative surface-raised rounded-[24px] w-full max-w-md max-h-[calc(100vh-2rem)] max-h-[calc(100dvh_-_2rem_-_var(--sat)_-_var(--sab))] overflow-y-auto scroll-contain fx"
        data-fx={isVisible ? 'on' : open ? 'pre' : 'out'}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-1">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-ink">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="press hit w-9 h-9 -mr-2 inline-flex items-center justify-center rounded-full text-ink-dim hover:text-ink hover:bg-white/[0.06] transition-colors">
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 pt-4 pb-6">{children}</div>
      </div>
    </div>
  )
}
