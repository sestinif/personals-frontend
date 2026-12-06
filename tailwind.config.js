/** @type {import('tailwindcss').Config} */
export default {
  future: { hoverOnlyWhenSupported: true },
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Hanken Grotesk', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        /* ===== Mercury dark palette (same token names, new values) ===== */
        bg: '#14141B',          // page background
        surface: '#1B1B24',      // card / surface
        surface2: '#23232E',     // elevated: inputs / hover / modal
        line: 'rgba(255,255,255,0.08)',      // default border (1px)
        'line-strong': 'rgba(255,255,255,0.16)', // emphasis border
        ink: '#EDEDF3',          // text primary
        'ink-dim': '#9A9AA8',    // text secondary
        'ink-faint': '#9A9AA8',  // text tertiary (single secondary grey)
        accent: '#8D9BFF',       // indigo accent / primary
        'accent-strong': '#8D9BFF', // flat: same indigo
        pos: '#4FD1A1',          // positive / gain
        neg: '#F58A9B',          // negative / destructive

        /* distribution tones — greens + grey, assigned by position */
        'tone-1': '#4FD1A1',
        'tone-2': '#2E9C78',
        'tone-3': '#1D6350',
        'tone-mute': '#6B6B7B',

        /* brand scale remapped to indigo so every brand-* utility adopts it */
        brand: {
          50: '#23232E',
          100: '#23232E',
          200: '#5F69B8',
          300: '#8D9BFF',
          400: '#8D9BFF',
          500: '#8D9BFF',
          600: '#8D9BFF',
          700: '#A3AEFF',
          800: '#5F69B8',
          900: '#3D4272',
          950: '#23232E',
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
