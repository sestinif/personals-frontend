// Segmented control: active segment gets the elevated surface.
export default function Segmented({ options, value, onChange }) {
  return (
    <div className="grid p-[3px] bg-white/[0.04] rounded-[12px]" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`press py-2 rounded-[9px] text-[14px] truncate ${
            value === o.value ? 'bg-[#2A2A30] text-ink font-medium' : 'text-ink-dim hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
