import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import InfiniteScroll from 'react-infinite-scroll-component'
import { usePostStore } from '../../store/postStore'
import PostCard from './PostCard'
import { PostSkeleton } from '../ui/SkeletonLoader'
import { RefreshCw } from 'lucide-react'

export default function FeedList() {
  const { posts, fetchPosts, hasMore, isLoading, feedType, setFeedType } = usePostStore()

  useEffect(() => {
    if (posts.length === 0) fetchPosts(true)
  }, [])

  const tabs = [
    { key: 'following', label: 'Following' },
    { key: 'trending', label: 'Trending' },
    { key: 'all', label: 'Discover' },
  ]

  return (
    <div>
      {/* Feed tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setFeedType(t.key)}
            className="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 relative">
            {feedType === t.key && (
              <motion.div layoutId="feedTab" className="absolute inset-0 rounded-lg"
                style={{ background: 'linear-gradient(135deg, var(--accent), #5b3dd6)' }} />
            )}
            <span className="relative z-10" style={{ color: feedType === t.key ? 'white' : 'var(--text-secondary)' }}>
              {t.label}
            </span>
          </button>
        ))}
      </div>

      {/* Loading state */}
      {isLoading && posts.length === 0 && (
        <div>{[1, 2, 3].map((i) => <PostSkeleton key={i} />)}</div>
      )}

      {/* Empty state */}
      {!isLoading && posts.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="text-center py-20">
          <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center text-4xl"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>🌌</div>
          <h3 className="font-display text-xl font-semibold text-text-primary mb-2">The Nexus Awaits</h3>
          <p className="text-text-secondary text-sm mb-6">Follow people to see their posts here</p>
          <button onClick={() => fetchPosts(true)}
            className="btn-ghost flex items-center gap-2 mx-auto border rounded-xl px-4 py-2"
            style={{ borderColor: 'var(--border)' }}>
            <RefreshCw size={14} />Refresh
          </button>
        </motion.div>
      )}

      {/* Posts */}
      <InfiniteScroll
        dataLength={posts.length}
        next={fetchPosts}
        hasMore={hasMore}
        loader={<PostSkeleton />}
        endMessage={
          posts.length > 0 && (
            <p className="text-center text-text-secondary text-sm py-8">
              You've reached the end of the Nexus ✨
            </p>
          )
        }
      >
        <AnimatePresence>
          {posts.map((post) => <PostCard key={post.id} post={post} />)}
        </AnimatePresence>
      </InfiniteScroll>
    </div>
  )
}