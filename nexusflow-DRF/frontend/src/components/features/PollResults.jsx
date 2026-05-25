import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Users } from 'lucide-react'

const POLL_COLORS = [
  { bar: 'linear-gradient(90deg, #5b4fcf, #7c6fd4)', bg: 'var(--accent-light)', text: 'var(--accent)' },
  { bar: 'linear-gradient(90deg, #0ea5e9, #38bdf8)', bg: 'var(--plasma-light)', text: 'var(--plasma)' },
  { bar: 'linear-gradient(90deg, #f97316, #fb923c)', bg: 'var(--coral-light)', text: 'var(--coral)' },
  { bar: 'linear-gradient(90deg, #16a34a, #22c55e)', bg: 'var(--neon-light)', text: 'var(--neon)' },
]

export default function PollResults({ poll }) {
  const [voted, setVoted] = useState(null)
  const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0)
  const maxVotes = Math.max(...poll.options.map(o => o.votes))

  const handleVote = (i) => { if (!voted) setVoted(i) }

  return (
    <div className="rounded-2xl p-5" style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-display font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{poll.question}</p>
          <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-tertiary)' }}>
            <Users size={11} />{totalVotes} votes · {poll.timeLeft} left
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {poll.options.map((opt, i) => {
          const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0
          const isWinning = opt.votes === maxVotes && totalVotes > 0
          const color = POLL_COLORS[i % POLL_COLORS.length]
          const isSelected = voted === i
          const showResults = voted !== null

          return (
            <motion.div key={i} whileHover={!voted ? { scale: 1.01 } : {}}
              onClick={() => handleVote(i)}
              className="relative overflow-hidden rounded-xl cursor-pointer transition-all"
              style={{
                border: `1.5px solid ${isSelected ? 'var(--accent)' : isWinning && showResults ? 'var(--border-strong)' : 'var(--border)'}`,
                background: 'var(--surface)',
              }}>
              {showResults && (
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-xl"
                  style={{ background: color.bg, opacity: 0.6 }} />
              )}
              <div className="relative flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: isSelected ? 'var(--accent)' : 'var(--border-strong)', background: isSelected ? 'var(--accent)' : 'transparent' }}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{opt.label}</span>
                </div>
                {showResults && (
                  <div className="flex items-center gap-2">
                    {isWinning && <CheckCircle2 size={14} style={{ color: color.text }} />}
                    <span className="text-sm font-bold" style={{ color: isSelected ? 'var(--accent)' : 'var(--text-primary)' }}>{pct}%</span>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}