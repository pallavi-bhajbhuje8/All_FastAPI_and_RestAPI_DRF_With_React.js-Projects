/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void:           '#050508',
        surface:        '#0d0d14',
        elevated:       '#12121c',
        border:         '#1e1e2e',
        accent:         '#7c5cfc',
        'accent-glow':  '#a78bfa',
        plasma:         '#00d4ff',
        neon:           '#39ff6a',
        ember:          '#ff4d6d',
        gold:           '#ffd700',
        muted:          '#6b7280',
        'text-primary': '#f0f0ff',
        'text-secondary':'#9ca3af',
      },
      fontFamily: {
        /*
         * Use CSS variable as primary — falls back through system stack.
         * The var() is set by applyFontStack() in main.jsx.
         */
        display: [
          'var(--font-display)',
          'Clash Display',
          '-apple-system',
          'SF Pro Display',
          'Segoe UI',
          'system-ui',
          'sans-serif',
        ],
        body: [
          'var(--font-body)',
          'Cabinet Grotesk',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          'var(--font-mono)',
          'JetBrains Mono',
          'SF Mono',
          'Cascadia Code',
          'Consolas',
          'monospace',
        ],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'mesh-1':
          'radial-gradient(ellipse at 20% 20%, rgba(124,92,252,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(0,212,255,0.1) 0%, transparent 60%)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'slide-up':   'slideUp 0.3s ease-out',
        'fade-in':    'fadeIn 0.4s ease-out',
        'ripple':     'ripple 0.6s ease-out',
        'shimmer':    'shimmer 1.5s infinite',
        'float':      'float 4s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(124,92,252,0.3)' },
          '50%':      { boxShadow: '0 0 40px rgba(124,92,252,0.6)' },
        },
        slideUp: {
          from: { transform: 'translateY(20px)', opacity: '0' },
          to:   { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        ripple: {
          '0%':   { transform: 'scale(0)', opacity: '1' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
      },
      boxShadow: {
        'glow-accent': '0 0 30px rgba(124,92,252,0.4)',
        'glow-plasma': '0 0 30px rgba(0,212,255,0.3)',
        'glow-neon':   '0 0 30px rgba(57,255,106,0.3)',
        'glow-ember':  '0 0 30px rgba(255,77,109,0.3)',
        'card':        '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover':  '0 8px 40px rgba(0,0,0,0.6)',
      },
    },
  },
  plugins: [],
}