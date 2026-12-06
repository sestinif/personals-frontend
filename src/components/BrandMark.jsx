// The Personals mark — the same drawing as public/favicon.svg: one brand,
// one drawing, used in the sidebar and login (like Wealth's BrandMark).
// Monocromo family (06/12/2026): white mark on the shared #0B0B0D tile, no colour.
// It paints its own rounded tile and white edge, so wrappers only handle
// size and spacing — no background, no glow.
export default function BrandMark({ size = 32, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 1024 1024" className={className} role="img" aria-label="Personals">
      <rect width="1024" height="1024" rx="230" fill="#0B0B0D"/>
      <rect x="20" y="20" width="984" height="984" rx="210" fill="none" stroke="#FFFFFF" strokeOpacity="0.26" strokeWidth="40"/>
      <g transform="translate(512 512) scale(1.36)">
      <circle cx="0" cy="0" r="240" fill="none" stroke="#F2F2F4" strokeWidth="92"/>
      <path d="M0 0V-148A148 148 0 0 1 148 0Z" fill="#F2F2F4"/>
      </g>
    </svg>
  )
}
