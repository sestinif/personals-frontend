import { useState } from 'react'
import { bankBrand } from '../lib/banks'
import { vendorDomain } from '../lib/vendors'
import { AccountIcon } from './Icons'

// Neutral greys, as in Wealth: no colour for the initials fallback chip.
const TONES = [[150, 150, 150], [130, 130, 130], [110, 110, 110], [170, 170, 170]]
function toneFor(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return TONES[h % TONES.length]
}

// Avatar: shows the real logo of a bank or of whoever an expense is paid to
// (Netflix, Spotify…), via Google's favicon service, cut to a circle like every
// logo in the apps. Falls back to initials on a soft grey chip when there is no
// known domain or the logo fails to load. An account without a logo shows the icon
// chosen for it (until now it was asked in the form and never shown).
export default function Avatar({ name, icon, size = 32 }) {
  const [loaded, setLoaded] = useState(false)
  const brand = bankBrand(name)
  const label = (brand?.label || name || '').trim()
  const initials = label
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const [r, g, b] = toneFor(label.toLowerCase())
  const domain = brand?.domain || vendorDomain(name)
  const logo = domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64` : null

  return (
    <div
      className="ava relative rounded-full flex-shrink-0 flex items-center justify-center font-medium overflow-hidden"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(12, Math.round(size * 0.36)),
        background: loaded ? '#1F1F1F' : `rgba(${r},${g},${b},0.16)`,
        // Flat tile, no ring or halo: a hairline only keeps the edge on the dark page.
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
        color: `rgb(${Math.min(r + 70, 255)},${Math.min(g + 70, 255)},${Math.min(b + 70, 255)})`,
      }}
    >
      <span aria-hidden="true" className="w-full h-full flex items-center justify-center" style={{ opacity: loaded ? 0 : 1 }}>{icon ? <AccountIcon icon={icon} className="w-[60%] h-[60%]" /> : initials}</span>
      {logo && (
        <img
          src={logo}
          alt=""
          aria-hidden="true"
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(false)}
          className="absolute inset-0 m-auto transition-opacity duration-200"
          style={{ width: Math.round(size * 0.625), height: Math.round(size * 0.625), objectFit: 'cover', borderRadius: '50%', opacity: loaded ? 1 : 0 }}
        />
      )}
    </div>
  )
}
