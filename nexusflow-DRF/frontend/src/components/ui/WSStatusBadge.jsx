import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wifi, WifiOff, Loader } from 'lucide-react'
import { wsManager } from '../../websocket/wsManager'

/**
 * Displays a small badge showing WebSocket connection health.
 * Green = connected, amber = connecting, red = failed/disconnected.
 */
export default function WSStatusBadge({ socketKey = 'notifications', label = 'Live' }) {
  const [state, setState] = useState('idle')

  useEffect(() => {
    // Poll the wsManager state every second
    const interval = setInterval(() => {
      setState(wsManager.getState(socketKey))
    }, 1000)
    return () => clearInterval(interval)
  }, [socketKey])

  const config = {
    idle:         { color: '#9ca3af', bg: 'rgba(156,163,175,0.1)', icon: WifiOff,  text: 'Idle'         },
    connecting:   { color: '#d97706', bg: 'rgba(217,119,6,0.1)',   icon: Loader,   text: 'Connecting…'  },
    connected:    { color: '#16a34a', bg: 'rgba(22,163,74,0.1)',   icon: Wifi,     text: label           },
    disconnected: { color: '#e11d48', bg: 'rgba(225,29,72,0.1)',   icon: WifiOff,  text: 'Disconnected' },
    failed:       { color: '#e11d48', bg: 'rgba(225,29,72,0.1)',   icon: WifiOff,  text: 'Offline'      },
  }

  const { color, bg, icon: Icon, text } = config[state] || config.idle
  const isSpinning = state === 'connecting'

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={state}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
        style={{ background: bg, color, border: `1px solid ${color}30` }}
      >
        {/* Animated dot for connected state */}
        {state === 'connected' && (
          <motion.div
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: color }}
            animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}

        <motion.div
          animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
          transition={isSpinning ? { duration: 1, repeat: Infinity, ease: 'linear' } : {}}
        >
          <Icon size={11} />
        </motion.div>

        <span>{text}</span>
      </motion.div>
    </AnimatePresence>
  )
}