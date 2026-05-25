import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center p-6"
      style={{ background: 'var(--void)' }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }} className="text-center max-w-md">

        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-8xl mb-6">
          🌌
        </motion.div>

        <h1 className="font-display text-6xl font-black mb-3"
          style={{ background: 'linear-gradient(135deg, var(--accent), var(--plasma))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          404
        </h1>

        <h2 className="font-display text-2xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
          Lost in the Nexus
        </h2>

        <p className="text-sm mb-8 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          This page doesn't exist or was moved to another dimension.
        </p>

        <div className="flex gap-3 justify-center">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all"
            style={{ border: '1.5px solid var(--border)', color: 'var(--text-primary)' }}>
            <ArrowLeft size={16} /> Go back
          </motion.button>

          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/feed')}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, var(--accent), #4338ca)' }}>
            <Home size={16} /> Home
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}