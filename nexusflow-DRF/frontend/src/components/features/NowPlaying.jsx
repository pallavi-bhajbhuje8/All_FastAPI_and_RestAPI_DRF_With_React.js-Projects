import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Music2, Play, Pause, SkipForward, SkipBack, Volume2, Heart } from 'lucide-react'

const TRACKS = [
  { title: 'Midnight Electric', artist: 'Nova Pulse', duration: '3:42', cover: '🎸', color: '#5b4fcf' },
  { title: 'Solar Wind', artist: 'Aura Beats', duration: '4:15', cover: '🌊', color: '#0ea5e9' },
  { title: 'Neon Daydream', artist: 'Synthwave Duo', duration: '3:58', cover: '✨', color: '#7c3aed' },
]

export default function NowPlaying() {
  const [trackIdx, setTrackIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(38)
  const [liked, setLiked] = useState(false)
  const track = TRACKS[trackIdx]

  const prev = () => setTrackIdx(i => (i - 1 + TRACKS.length) % TRACKS.length)
  const next = () => setTrackIdx(i => (i + 1) % TRACKS.length)

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${track.color}18 0%, var(--elevated) 60%)`, border: '1.5px solid var(--border)' }}>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <motion.div animate={{ rotate: playing ? 360 : 0 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
            <Music2 size={14} style={{ color: track.color }} />
          </motion.div>
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: track.color }}>Now Playing</span>
        </div>

        <div className="flex items-center gap-4 mb-5">
          <motion.div key={trackIdx} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
            style={{ background: track.color + '20', border: `2px solid ${track.color}40`, boxShadow: playing ? `0 8px 24px ${track.color}40` : 'none' }}>
            {track.cover}
          </motion.div>
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div key={trackIdx} initial={{ x: 10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -10, opacity: 0 }}>
                <p className="font-display font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{track.title}</p>
                <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>{track.artist}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{track.duration}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => setLiked(!liked)}
            style={{ color: liked ? '#e11d48' : 'var(--text-tertiary)' }}>
            <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
          </motion.button>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="relative h-1.5 rounded-full overflow-hidden cursor-pointer" style={{ background: 'var(--border)' }}
            onClick={e => { const rect = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - rect.left) / rect.width) * 100) }}>
            <motion.div animate={{ width: `${progress}%` }} transition={{ duration: 0.1 }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${track.color}, ${track.color}cc)` }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full shadow-sm"
              style={{ left: `${progress}%`, transform: `translate(-50%, -50%)`, background: 'white', border: `2px solid ${track.color}` }} />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
              {Math.floor(progress * 0.0222)}:{String(Math.floor((progress * 2.22) % 60)).padStart(2, '0')}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{track.duration}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <button className="p-1.5 rounded-lg" style={{ color: 'var(--text-tertiary)' }}>
            <Volume2 size={14} />
          </button>
          <div className="flex items-center gap-3">
            <motion.button whileTap={{ scale: 0.85 }} onClick={prev}
              className="p-2 rounded-xl transition-all" style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <SkipBack size={18} />
            </motion.button>
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setPlaying(!playing)}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all"
              style={{ background: track.color, boxShadow: `0 4px 16px ${track.color}50` }}
              whileHover={{ scale: 1.05 }}>
              {playing ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
            </motion.button>
            <motion.button whileTap={{ scale: 0.85 }} onClick={next}
              className="p-2 rounded-xl transition-all" style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <SkipForward size={18} />
            </motion.button>
          </div>
          <div className="w-8" />
        </div>
      </div>
    </div>
  )
}