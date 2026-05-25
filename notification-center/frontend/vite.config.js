import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      // ── REST API proxy ───────────────────────────────────────────────
      '/notifications': {
        target:      'http://localhost:8000',
        changeOrigin: true,
        secure:       false,
      },
      '/health': {
        target:      'http://localhost:8000',
        changeOrigin: true,
        secure:       false,
      },
      // ── WebSocket proxy ──────────────────────────────────────────────
      // This is the KEY fix: ws + rewriteWsOrigin
      '/ws': {
        target:        'ws://localhost:8000',
        ws:            true,          // ← MUST be true for WebSocket
        changeOrigin:  true,
        secure:        false,
        rewrite:       (path) => path,
      },
    },
  },
})