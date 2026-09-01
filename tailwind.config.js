/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        kinetic: {
          surface: '#1a0046',
          dim: '#140039',
          card: '#24005b',
          cardHigh: '#290065',
          border: 'rgba(255, 255, 255, 0.12)',
          borderLime: 'rgba(195, 244, 0, 0.35)',
          lime: '#c3f400',
          limeDim: '#abd600',
          darkLime: '#283500',
          text: '#eaddff',
          muted: '#c4c9ac',
          graphite: '#1a1a1a',
        }
      },
      fontFamily: {
        audiowide: ['Audiowide', 'cursive', 'sans-serif'],
        lexend: ['Lexend', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-lime': '0 0 25px -5px rgba(195, 244, 0, 0.4)',
        'glow-purple': '0 0 35px -5px rgba(71, 0, 166, 0.6)',
      }
    },
  },
  plugins: [],
}
