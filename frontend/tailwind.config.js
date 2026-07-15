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
          dark: '#0a0a0f',
          deeper: '#05050a',
          navy: '#0f172a',
          panel: '#1a1a2e',
          card: '#16213e',
          border: '#1e3a5f',
          cyan: '#00d4ff',
          'cyan-dim': '#0891b2',
          emerald: '#10b981',
          neon: '#39ff14',
          amber: '#f59e0b',
          red: '#ef4444',
          purple: '#a855f7',
          'text-primary': '#e2e8f0',
          'text-secondary': '#94a3b8',
          'text-muted': '#64748b',
        },
      },
      fontFamily: {
        inter: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'glow-green': 'glow-green 2s ease-in-out infinite alternate',
        'glow-red': 'glow-red 2s ease-in-out infinite alternate',
        'pulse-cyan': 'pulse-cyan 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slide-up 0.5s ease-out',
        'fade-in': 'fade-in 0.6s ease-out',
        'dash': 'dash 20s linear infinite',
      },
      keyframes: {
        'glow-green': {
          '0%': { boxShadow: '0 0 5px #10b981, 0 0 10px #10b98133' },
          '100%': { boxShadow: '0 0 10px #10b981, 0 0 20px #10b98155, 0 0 30px #10b98122' },
        },
        'glow-red': {
          '0%': { boxShadow: '0 0 5px #ef4444, 0 0 10px #ef444433' },
          '100%': { boxShadow: '0 0 10px #ef4444, 0 0 20px #ef444455, 0 0 30px #ef444422' },
        },
        'pulse-cyan': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.5 },
        },
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        'fade-in': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        'dash': {
          '0%': { strokeDashoffset: '0' },
          '100%': { strokeDashoffset: '-100' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
