/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: '#00F5FF',
          magenta: '#FF10F0',
          lime: '#CCFF00',
          purple: '#9D00FF',
        },
        cyber: {
          dark: '#0A0E27',
          darker: '#050816',
          gray: '#1A1F3A',
          blue: '#0F172A',
        }
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        spaceMono: ['Space Mono', 'monospace'],
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgba(0, 245, 255, 0.5)',
        'neon-magenta': '0 0 20px rgba(255, 16, 240, 0.5)',
        'neon-lime': '0 0 20px rgba(204, 255, 0, 0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 8s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
}