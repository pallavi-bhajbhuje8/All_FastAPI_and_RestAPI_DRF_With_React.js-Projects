/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Sora', 'sans-serif'],
        display: ['Sora', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      colors: {
        // Named colors Tailwind can generate utilities from
        primary:   '#F0F4FF',
        secondary: '#8B99B8',
        muted:     '#4A5568',

        brand: {
          50:  '#eef5ff',
          100: '#d9e8ff',
          200: '#bcd5ff',
          300: '#8eb9ff',
          400: '#5890ff',
          500: '#2D6BE4',
          600: '#1a52cc',
          700: '#1540a6',
          800: '#163688',
          900: '#172f6f',
        },
        teal: {
          400: '#2dd4bf',
          500: '#14b8a6',
        },
        surface: {
          DEFAULT:  '#0F1117',
          card:     '#161B27',
          elevated: '#1C2333',
          border:   '#252D3E',
        },
      },
      animation: {
        'fade-in':     'fadeIn 0.4s ease-out',
        'slide-up':    'slideUp 0.4s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
        'pulse-slow':  'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float':       'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideRight: {
          from: { opacity: '0', transform: 'translateX(-20px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
      },
      boxShadow: {
        glow:      '0 0 30px rgba(45, 107, 228, 0.3)',
        'glow-teal':'0 0 30px rgba(20, 184, 166, 0.3)',
        card:      '0 4px 24px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
}