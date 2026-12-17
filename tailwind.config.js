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
        cyber: {
          canvas: '#0D0221',
          surface1: '#180736',
          surface2: '#240E4B',
          volt: '#CCFF00',
          cyan: '#00E5FF',
          allowed: '#00E676',
          warning: '#FFAB00',
          denied: '#FF1744',
          text: '#eaddff',
          muted: '#c4c9ac'
        }
      },
      fontFamily: {
        audiowide: ['Orbitron', 'Audiowide', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'Lexend', 'sans-serif'],
        lexend: ['Lexend', '"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-lime': '0 0 25px -5px rgba(204, 255, 0, 0.35)',
        'glow-cyan': '0 0 25px -5px rgba(0, 229, 255, 0.3)',
      }
    },
  },
  plugins: [],
};
