/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'game': {
          'bg': '#0f1419',
          'ui': '#1a1a2e',
          'accent': '#00d4ff',
          'success': '#00ff88',
          'warning': '#ffaa44',
          'danger': '#ff4444',
        },
        'creature': {
          'primary': '#4ade80',
          'secondary': '#3b82f6',
          'tertiary': '#f59e0b',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s infinite',
        'bounce-gentle': 'bounce 2s infinite',
      },
      fontFamily: {
        'mono': ['Courier New', 'monospace'],
      }
    },
  },
  plugins: [],
}