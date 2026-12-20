// Segmented control, OKX style: bare labels side by side, the chosen one
// in white with a 2px white underline. Same buttons and handlers as before.
export default function Segmented({ options, value, onChange }) {
  return (
    <div className="flex gap-6 border-b border-line">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`hit -mb-px h-11 min-w-0 border-b-2 text-[15px] truncate transition-colors duration-150 ${
            value === o.value ? 'border-ink text-ink font-semibold' : 'border-transparent text-ink-dim hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
