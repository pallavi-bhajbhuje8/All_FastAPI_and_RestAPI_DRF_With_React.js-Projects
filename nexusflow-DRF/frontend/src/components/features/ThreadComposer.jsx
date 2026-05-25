import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Send, Link2 } from 'lucide-react'
import Avatar from '../ui/Avatar'
import { useAuthStore } from '../../store/authStore'

export default function ThreadComposer() {
  const { user } = useAuthStore()
  const [tweets, setTweets] = useState([''])

  const addTweet = () => setTweets([...tweets, ''])
  const removeTweet = (i) => tweets.length > 1 && setTweets(tweets.filter((_, idx) => idx !== i))
  const updateTweet = (i, v) => setTweets(tweets.map((t, idx) => idx === i ? v : t))
  const filledCount = tweets.filter(t => t.trim()).length

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="px-5 py-4 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <Link2 size={15} style={{ color: 'var(--accent)' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Thread Composer</h3>
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
          {filledCount}/{tweets.length} posts
        </span>
      </div>

      <div className="p-4 space-y-1">
        <AnimatePresence>
          {tweets.map((tweet, i) => (
            <motion.div key={i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }} className="relative flex gap-3">
              {/* Thread line */}
              <div className="flex flex-col items-center flex-shrink-0">
                <Avatar user={user} size={32} />
                {i < tweets.length - 1 && (
                  <div className="w-0.5 flex-1 my-1 rounded-full" style={{ background: 'linear-gradient(to bottom, var(--accent), rgba(91,79,207,0.2))' }} />
                )}
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-start justify-between gap-2">
                  <textarea value={tweet} onChange={e => updateTweet(i, e.target.value)}
                    placeholder={i === 0 ? "What's your first thought?" : `Continue your thread...`}
                    className="w-full bg-transparent resize-none outline-none text-sm leading-relaxed"
                    style={{ color: 'var(--text-primary)', minHeight: '60px' }} maxLength={280} rows={2} />
                  {tweets.length > 1 && i > 0 && (
                    <button onClick={() => removeTweet(i)} className="p-1 rounded-lg flex-shrink-0 mt-1"
                      style={{ color: 'var(--text-tertiary)' }}
                      onMouseEnter={e => { e.currentTarget.style.color = 'var(--ember)'; e.currentTarget.style.background = 'var(--ember-light)' }}
                      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.background = 'transparent' }}>
                      <X size={12} />
                    </button>
                  )}
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{i + 1} of {tweets.length}</span>
                  <span className="text-xs font-medium" style={{ color: tweet.length > 250 ? 'var(--ember)' : 'var(--text-tertiary)' }}>
                    {280 - tweet.length}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="flex gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <button onClick={addTweet} disabled={tweets.length >= 10}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all disabled:opacity-40"
            style={{ color: 'var(--accent)', border: '1.5px dashed rgba(91,79,207,0.3)' }}
            onMouseEnter={e => { if (tweets.length < 10) e.currentTarget.style.background = 'var(--accent-light)' }}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <Plus size={12} /> Add to thread
          </button>
          <button className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ background: filledCount > 0 ? 'linear-gradient(135deg, var(--accent), #4338ca)' : 'var(--border)', cursor: filledCount > 0 ? 'pointer' : 'not-allowed' }}>
            <Send size={12} /> Post Thread
          </button>
        </div>
      </div>
    </div>
  )
}