/** @type {import('tailwindcss').Config} */
export default {
  future: { hoverOnlyWhenSupported: true },
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        /* ===== Notte, OKX pass: pure black, neutral greys, one indigo accent (same token names) ===== */
        bg: '#000000',          // page background (opaque bars and drawer; the frame itself is transparent)
        surface: '#121212',      // the rare raised surface (sheet, dialog)
        surface2: '#1F1F1F',     // fills: secondary buttons, fields, chips, logo tiles
        line: 'rgba(255,255,255,0.07)',      // hairline (1px)
        'line-strong': 'rgba(255,255,255,0.14)', // field edge
        ink: '#F2F2F4',          // text primary
        'ink-dim': '#8C8C8C',    // text secondary (6.9:1 on bg, 5.3:1 on a #1F1F1F pill)
        'ink-faint': '#8C8C8C',  // text tertiary (single secondary grey)
        accent: '#8D9BFF',       // indigo accent / primary
        'accent-strong': '#8D9BFF', // flat: same indigo
        pos: '#4FD1A1',          // positive / gain
        neg: '#F58A9B',          // negative / destructive

        /* distribution tones — greens + grey, assigned by position */
        'tone-1': '#4FD1A1',
        'tone-2': '#2E9C78',
        'tone-3': '#1D6350',
        'tone-mute': '#3A3A3A',

        /* brand scale remapped to indigo so every brand-* utility adopts it */
        brand: {
          50: '#1F1F1F',
          100: '#1F1F1F',
          200: '#5F69B8',
          300: '#8D9BFF',
          400: '#8D9BFF',
          500: '#8D9BFF',
          600: '#8D9BFF',
          700: '#A3AEFF',
          800: '#5F69B8',
          900: '#3D4272',
          950: '#1F1F1F',
        },
      },
      animation: {
        'fade-in': 'fadeIn 200ms ease-out both',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
