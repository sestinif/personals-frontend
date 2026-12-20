/** @type {import('tailwindcss').Config} */
export default {
  future: { hoverOnlyWhenSupported: true },
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],   // same family as Wealth
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        /* ===== OKX, same as Wealth: pure black, neutral greys, white as the one accent (same token names) ===== */
        bg: '#000000',          // page background (opaque bars and drawer; the frame itself is transparent)
        surface: '#121212',      // the rare raised surface (sheet, dialog)
        surface2: '#1F1F1F',     // fills: secondary buttons, fields, chips, logo tiles
        line: 'rgba(255,255,255,0.07)',      // hairline (1px)
        'line-strong': 'rgba(255,255,255,0.14)', // field edge
        ink: '#FFFFFF',          // text primary
        'ink-dim': '#8C8C8C',    // text secondary (6.9:1 on bg, 5.3:1 on a #1F1F1F pill)
        'ink-faint': '#8C8C8C',  // text tertiary (single secondary grey)
        accent: '#FFFFFF',       // the one accent: primary button, active state, chart bar
        'accent-strong': '#FFFFFF', // flat: same white
        pos: '#2EBD85',          // positive / gain
        neg: '#F0506E',          // negative / destructive

        /* distribution tones — greens + grey, assigned by position */
        'tone-1': '#2EBD85',
        'tone-2': '#2E9C78',
        'tone-3': '#1D6350',
        'tone-mute': '#3A3A3A',

        /* brand scale remapped to white/greys so every brand-* utility adopts it */
        brand: {
          50: '#1F1F1F',
          100: '#1F1F1F',
          200: '#8C8C8C',
          300: '#FFFFFF',
          400: '#FFFFFF',
          500: '#FFFFFF',
          600: '#FFFFFF',
          700: '#E6E6E6',   // hover on the white primary
          800: '#8C8C8C',
          900: '#3A3A3A',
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
