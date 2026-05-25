import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Hash, TrendingUp, Users } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { postService } from '../services/postService'
import api from '../services/api'
import PostCard from '../components/feed/PostCard'
import Avatar from '../components/ui/Avatar'

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [activeTab, setActiveTab] = useState('posts')
  const [results, setResults] = useState({ posts: [], users: [], hashtags: [] })
  const [isSearching, setIsSearching] = useState(false)
  const [trending, setTrending] = useState([])

  useEffect(() => {
    postService.getTrendingHashtags().then(setTrending).catch(() => {})
  }, [])

  useEffect(() => {
    const q = searchParams.get('q') || ''
    setQuery(q)
    if (q) performSearch(q)
  }, [searchParams])

  const performSearch = async (q) => {
    if (!q.trim()) return
    setIsSearching(true)
    try {
      const [postsRes, usersRes] = await Promise.all([
        postService.searchPosts(q),
        api.get(`/auth/users/search/?q=${q}`)
      ])
      setResults({ posts: postsRes, users: usersRes.data, hashtags: [] })
    } catch {}
    setIsSearching(false)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) setSearchParams({ q: query })
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <form onSubmit={handleSearch} className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts, users, hashtags..."
          className="input-field pl-12 py-4 text-base" />
      </form>

      {!query && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} style={{ color: 'var(--accent-glow)' }} />
            <h2 className="font-display font-semibold text-text-primary">Trending Topics</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {trending.map((item, i) => (
              <motion.button key={item.tag} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => { setQuery(item.tag); setSearchParams({ q: item.tag }) }}
                className="card p-4 text-left hover:border-accent/30 transition-all duration-200">
                <div className="flex items-center gap-2 mb-1">
                  <Hash size={14} style={{ color: 'var(--accent)' }} />
                  <span className="font-semibold text-text-primary text-sm">{item.tag}</span>
                </div>
                <p className="text-xs text-text-secondary">{item.count} posts</p>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {query && (
        <div>
          <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>
            {[
              { key: 'posts', label: 'Posts', count: results.posts.length },
              { key: 'users', label: 'Users', count: results.users.length },
            ].map((t) => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 relative">
                {activeTab === t.key && <motion.div layoutId="exploreTab" className="absolute inset-0 rounded-lg"
                  style={{ background: 'linear-gradient(135deg, var(--accent), #5b3dd6)' }} />}
                <span className="relative z-10" style={{ color: activeTab === t.key ? 'white' : 'var(--text-secondary)' }}>
                  {t.label} {t.count > 0 && `(${t.count})`}
                </span>
              </button>
            ))}
          </div>

          {isSearching ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin mx-auto mb-3" />
              <p className="text-text-secondary text-sm">Searching...</p>
            </div>
          ) : (
            <div>
              {activeTab === 'posts' && (
                <div>
                  {results.posts.length === 0 ? (
                    <div className="text-center py-16"><p className="text-text-secondary">No posts found for "{query}"</p></div>
                  ) : results.posts.map((post) => <PostCard key={post.id} post={post} />)}
                </div>
              )}
              {activeTab === 'users' && (
                <div className="space-y-3">
                  {results.users.length === 0 ? (
                    <div className="text-center py-16"><p className="text-text-secondary">No users found</p></div>
                  ) : results.users.map((u) => (
                    <div key={u.id} className="card p-4 flex items-center gap-4">
                      <Avatar user={u} size={48} showOnline={true} />
                      <div className="flex-1">
                        <div className="flex items-center gap-1">
                          <p className="font-semibold text-text-primary">{u.display_name || u.username}</p>
                          {u.is_verified && <span style={{ color: 'var(--plasma)' }}>✓</span>}
                        </div>
                        <p className="text-sm text-text-secondary">@{u.username} · {u.followers_count} followers</p>
                        {u.bio && <p className="text-sm text-text-secondary mt-1 line-clamp-1">{u.bio}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </motion.div>
  )
}