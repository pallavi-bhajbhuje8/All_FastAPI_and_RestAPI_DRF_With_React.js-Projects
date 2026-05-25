import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import api from '../../services/api'
import { useAuthStore } from '../../store/authStore'
import Avatar from '../ui/Avatar'

export default function StoriesBar() {
  const { user } = useAuthStore()
  const [stories, setStories] = useState([])

  useEffect(() => {
    api.get('/stories/').then((r) => setStories(r.data.results || r.data)).catch(() => {})
  }, [])

  return (
    <div className="mb-6">
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {/* Add story */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer">
          <div className="relative">
            <Avatar user={user} size={56} showRing={false} />
            <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full flex items-center justify-center"
              style={{ background: 'var(--accent)', border: '2px solid var(--void)' }}>
              <Plus size={10} className="text-white" />
            </div>
          </div>
          <span className="text-xs text-text-secondary">Your story</span>
        </motion.div>

        {/* Stories */}
        {stories.map((story, i) => (
          <motion.div key={story.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: (i + 1) * 0.05 }}
            className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer">
            <div className={story.is_viewed ? 'p-0.5 rounded-full' : 'story-ring'}>
              <div style={{ padding: story.is_viewed ? '0' : '2px', borderRadius: '50%' }}>
                <img src={story.author.avatar_url} alt={story.author.username}
                  className="w-14 h-14 rounded-full object-cover"
                  style={{ border: story.is_viewed ? '2px solid var(--border)' : '2px solid var(--void)' }} />
              </div>
            </div>
            <span className="text-xs text-text-secondary truncate max-w-[60px]">@{story.author.username}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}