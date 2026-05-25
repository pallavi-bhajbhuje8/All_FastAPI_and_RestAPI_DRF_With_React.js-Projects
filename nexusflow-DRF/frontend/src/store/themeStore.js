import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      accentColor: '#5b4fcf',

      setTheme: (theme) => {
        set({ theme })
        document.documentElement.setAttribute('data-theme', theme)
      },

      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light'
        get().setTheme(next)
      },

      initTheme: () => {
        const { theme } = get()
        document.documentElement.setAttribute('data-theme', theme)
      },
    }),
    { name: 'nexusflow-theme' }
  )
)