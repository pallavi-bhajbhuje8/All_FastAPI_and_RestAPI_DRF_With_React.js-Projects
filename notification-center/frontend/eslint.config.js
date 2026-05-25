/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Instrument Serif"', 'serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"Fira Code"', 'monospace'],
      },
      colors: {
        violet: { DEFAULT: '#6c47ff', light: '#8b6fff', pale: '#ede9ff', pale2: '#f4f1ff' },
        sky:     { DEFAULT: '#0ea5e9', pale: '#e0f2fe' },
        emerald: { DEFAULT: '#10b981', pale: '#d1fae5' },
        amber:   { DEFAULT: '#f59e0b', pale: '#fef3c7' },
        rose:    { DEFAULT: '#f43f5e', pale: '#ffe4e6' },
        ink: {
          950: '#0f0f14', 900: '#1a1a24', 800: '#2d2d3d',
          700: '#4a4a60', 600: '#6b6b85', 500: '#8f8fa8',
          400: '#b4b4c8', 300: '#d4d4e0', 200: '#e8e8f0',
          100: '#f2f2f7', 50:  '#f8f8fc',
        },
        surface: { 0: '#ffffff', 1: '#f7f7fb', 2: '#f0f0f7', 3: '#e8e8f2' },
      },
      boxShadow: {
        'violet-sm':  '0 2px 8px rgba(108,71,255,0.15)',
        'violet-md':  '0 4px 16px rgba(108,71,255,0.2)',
        'violet-lg':  '0 8px 32px rgba(108,71,255,0.25)',
        'card':       '0 2px 8px rgba(108,71,255,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 8px 32px rgba(108,71,255,0.12), 0 4px 8px rgba(0,0,0,0.06)',
        'panel':      '0 24px 80px rgba(108,71,255,0.15), 0 8px 24px rgba(0,0,0,0.08)',
      },
      backgroundImage: {
        'gradient-violet': 'linear-gradient(135deg, #6c47ff 0%, #4f2fe0 100%)',
        'gradient-warm':   'linear-gradient(135deg, #f59e0b 0%, #f43f5e 100%)',
        'gradient-cool':   'linear-gradient(135deg, #0ea5e9 0%, #6c47ff 100%)',
        'gradient-success':'linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)',
        'dot-pattern':     'radial-gradient(circle, #e8e8f0 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
}