import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Trash2, CheckCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { usePostStore } from '../../store/postStore'
import { useAuthStore } from '../../store/authStore'
import { postService } from '../../services/postService'
import Avatar from '../ui/Avatar'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function PostCard({ post }) {
  const { toggleLike, removePost } = usePostStore()
  const { user } = useAuthStore()
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(post.is_bookmarked)
  const navigate = useNavigate()

  const handleLike = () => toggleLike(post.id)

  const handleBookmark = async () => {
    try {
      await postService.bookmarkPost(post.id)
      setIsBookmarked(!isBookmarked)
      toast.success(isBookmarked ? 'Removed from bookmarks' : 'Bookmarked!')
    } catch {}
  }

  const loadComments = async () => {
    if (!showComments) {
      try {
        const data = await postService.getComments(post.id)
        setComments(data)
      } catch {}
    }
    setShowComments(!showComments)
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    try {
      const comment = await postService.addComment(post.id, newComment)
      setComments([comment, ...comments])
      setNewComment('')
    } catch {}
  }

  const handleDelete = async () => {
    try {
      await postService.deletePost(post.id)
      removePost(post.id)
      toast.success('Post deleted')
    } catch {
      toast.error('Failed to delete')
    }
    setShowMenu(false)
  }

  const renderContent = (content) => {
    return content.split(/(#\w+|@\w+)/g).map((part, i) => {
      if (part.startsWith('#')) return <span key={i} className="cursor-pointer font-medium" style={{ color: 'var(--accent-glow)' }}
        onClick={() => navigate(`/explore?q=${part.slice(1)}`)}>{part}</span>
      if (part.startsWith('@')) return <span key={i} className="cursor-pointer font-medium" style={{ color: 'var(--plasma)' }}>{part}</span>
      return part
    })
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="card p-5 mb-4 hover:border-accent/30 transition-colors duration-300 group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 cursor-pointer" onClick={() => navigate(`/profile/${post.author.username}`)}>
          <Avatar user={post.author} size={42} showOnline={true} />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-text-primary text-sm hover:text-accent-glow transition-colors">
                {post.author.display_name || post.author.username}
              </span>
              {post.author.is_verified && (
                <CheckCircle size={14} style={{ color: 'var(--plasma)' }} />
              )}
            </div>
            <p className="text-xs text-text-secondary">
              @{post.author.username} · {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>

        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)}
            className="p-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all opacity-0 group-hover:opacity-100">
            <MoreHorizontal size={16} />
          </button>
          <AnimatePresence>
            {showMenu && (
              <motion.div initial={{ opacity: 0, scale: 0.9, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -8 }}
                className="absolute right-0 top-10 glass-strong neon-border rounded-xl overflow-hidden z-10 w-36">
                {post.author.id === user?.id && (
                  <button onClick={handleDelete}
                    className="flex items-center gap-2 w-full px-4 py-3 text-sm text-ember hover:bg-white/5 transition-colors">
                    <Trash2 size={14} />Delete
                  </button>
                )}
                <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); setShowMenu(false) }}
                  className="flex items-center gap-2 w-full px-4 py-3 text-sm text-text-secondary hover:bg-white/5 transition-colors">
                  <Share2 size={14} />Share
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Content */}
      <div className="mb-4">
        <p className="text-text-primary leading-relaxed text-sm">{renderContent(post.content)}</p>
        {post.image && (
          <motion.div className="mt-3 rounded-xl overflow-hidden" layoutId={`image-${post.id}`}>
            <img src={post.image} alt="post" className="w-full object-cover" style={{ maxHeight: '400px' }} />
          </motion.div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
        <motion.button
          onClick={handleLike}
          whileTap={{ scale: 0.8 }}
          className={`post-action-btn ${post.is_liked ? 'liked' : ''}`}
        >
          <motion.div animate={{ scale: post.is_liked ? [1, 1.4, 1] : 1 }} transition={{ duration: 0.3 }}>
            <Heart size={16} fill={post.is_liked ? 'currentColor' : 'none'} />
          </motion.div>
          <span>{post.likes_count || 0}</span>
        </motion.button>

        <button onClick={loadComments} className={`post-action-btn ${showComments ? 'text-plasma' : ''}`}>
          <MessageCircle size={16} />
          <span>{post.comments_count || 0}</span>
        </button>

        <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Copied!') }}
          className="post-action-btn">
          <Share2 size={16} />
          <span>{post.shares_count || 0}</span>
        </button>

        <motion.button
          onClick={handleBookmark}
          whileTap={{ scale: 0.8 }}
          className={`post-action-btn ml-auto ${isBookmarked ? 'bookmarked' : ''}`}
        >
          <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
        </motion.button>
      </div>

      {/* Comments */}
      <AnimatePresence>
        {showComments && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
            <form onSubmit={handleComment} className="flex gap-2 mb-4">
              <Avatar user={user} size={28} />
              <input value={newComment} onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="input-field text-sm py-2 flex-1" />
            </form>
            <div className="space-y-3">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2">
                  <Avatar user={c.author} size={28} />
                  <div className="flex-1 rounded-xl p-3 text-sm" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <span className="font-semibold text-text-primary mr-2">{c.author.username}</span>
                    <span className="text-text-secondary">{c.content}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}