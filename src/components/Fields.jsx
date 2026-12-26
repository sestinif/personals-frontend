import { useEffect, useId, useRef, useState } from 'react'
import { TrashIcon } from './Icons'

export const fieldClass = 'w-full h-12 px-3.5 bg-transparent border border-line-strong rounded-xl text-ink text-[16px] placeholder:text-ink-dim focus:border-accent outline-none transition-colors'
export const labelClass = 'block text-[13px] leading-[1.3] text-ink-dim mb-1.5'

// One of a few, underlined tabs as before, but real radio buttons: arrows move, screen readers say the choice.
export function Tabs({ label, options, value, onChange, className = '' }) {
  const name = useId()
  return (
    <fieldset className={className}>
      <legend className={labelClass}>{label}</legend>
      <div className="flex gap-6 border-b border-line">
        {options.map((o) => (
          <label key={o.value} className="tab">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

// Same, as pills that wrap: every option in sight, one tap.
export function Pills({ label, options, value, onChange }) {
  const name = useId()
  return (
    <fieldset>
      <legend className={labelClass}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="pill">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.icon}<span className="min-w-0 break-words">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

// Delete, twice: the first click arms it for 4 seconds, a double click is not a confirmation.
export function DeleteButton({ onDelete, disabled, onArm }) {
  const [armed, setArmed] = useState(false)
  const timer = useRef()
  const at = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const arm = (on) => { setArmed(on); onArm?.(on) }
  const click = () => {
    if (!armed) {
      arm(true)
      at.current = Date.now()
      timer.current = setTimeout(() => arm(false), 4000)
      return
    }
    if (Date.now() - at.current < 400) return
    clearTimeout(timer.current)
    arm(false)
    onDelete()
  }
  return (
    <button type="button" onClick={click} disabled={disabled} className={`press h-12 px-5 inline-flex items-center justify-center gap-2 rounded-full whitespace-nowrap text-[15px] font-medium text-neg disabled:opacity-50 ${armed ? 'bg-neg/[0.16]' : 'bg-surface2 hover:bg-[#282828]'}`}>
      <TrashIcon className="w-4 h-4" />{armed ? 'Confirm Delete' : 'Delete'}
    </button>
  )
}

export function FormError({ children }) {
  return <p role="alert" className="mb-3 text-[14px] leading-[1.45] text-neg text-pretty">{children}</p>
}
