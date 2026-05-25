import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { useThemeStore } from '../../store/themeStore'

export default function ThemeToggle({ compact = false }) {
  const { theme, toggleTheme } = useThemeStore()
  const isLight = theme === 'light'

  return (
    <motion.button
      onClick={toggleTheme}
      whileTap={{ scale: 0.92 }}
      className="relative flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-300"
      style={{
        background: isLight ? 'var(--accent-light)' : 'rgba(124,92,252,0.15)',
        border: `1.5px solid ${isLight ? 'rgba(91,79,207,0.25)' : 'rgba(124,92,252,0.3)'}`,
      }}
      aria-label="Toggle theme"
    >
      {/* Track */}
      <div className="relative w-10 h-5 rounded-full overflow-hidden"
        style={{ background: isLight ? 'var(--accent)' : 'rgba(255,255,255,0.1)' }}>
        <motion.div
          animate={{ x: isLight ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full flex items-center justify-center"
          style={{ background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}
        >
          <AnimatePresence mode="wait">
            {isLight ? (
              <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <Sun size={9} style={{ color: 'var(--accent)' }} />
              </motion.div>
            ) : (
              <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <Moon size={9} style={{ color: '#7c5cfc' }} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
      {!compact && (
        <span className="text-xs font-semibold" style={{ color: isLight ? 'var(--accent)' : 'var(--accent-glow)' }}>
          {isLight ? 'Light' : 'Dark'}
        </span>
      )}
    </motion.button>
  )
}