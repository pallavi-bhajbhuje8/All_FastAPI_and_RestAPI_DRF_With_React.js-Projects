import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Image, Hash, Smile, Send, X, Video } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { usePostStore } from '../../store/postStore'
import { postService } from '../../services/postService'
import Avatar from '../ui/Avatar'
import toast from 'react-hot-toast'

export default function CreatePost() {
  const { user } = useAuthStore()
  const { addPost } = usePostStore()
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [isPosting, setIsPosting] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const fileRef = useRef()
  const maxLen = 2000

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) { toast.error('Image too large (max 10MB)'); return }
    setImage(file)
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim() && !image) { toast.error('Write something first!'); return }
    setIsPosting(true)
    try {
      const post = await postService.createPost({ content, image })
      addPost(post)
      setContent('')
      setImage(null)
      setPreview(null)
      setIsFocused(false)
      toast.success('Posted!')
    } catch (err) {
      toast.error('Failed to post. Try again.')
    } finally {
      setIsPosting(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
      className="card p-5 mb-6">
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          <Avatar user={user} size={42} showRing={true} />
        </div>
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder="What's happening in the Nexus?"
            className="w-full bg-transparent outline-none resize-none text-text-primary placeholder-text-secondary text-base leading-relaxed"
            style={{ minHeight: isFocused ? '100px' : '44px', transition: 'min-height 0.3s ease' }}
            maxLength={maxLen}
          />

          {/* Image preview */}
          <AnimatePresence>
            {preview && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                className="relative mt-3 rounded-xl overflow-hidden" style={{ maxHeight: '300px' }}>
                <img src={preview} alt="preview" className="w-full h-full object-cover" />
                <button onClick={() => { setImage(null); setPreview(null) }}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center text-white transition-all"
                  style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isFocused && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                className="flex items-center justify-between mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-1">
                  <input type="file" ref={fileRef} onChange={handleImageSelect} accept="image/*" className="hidden" />
                  <button onClick={() => fileRef.current.click()}
                    className="p-2 rounded-xl hover:bg-white/5 text-text-secondary hover:text-plasma transition-all">
                    <Image size={18} />
                  </button>
                  <button className="p-2 rounded-xl hover:bg-white/5 text-text-secondary hover:text-accent transition-all">
                    <Hash size={18} />
                  </button>
                  <button className="p-2 rounded-xl hover:bg-white/5 text-text-secondary hover:text-gold transition-all">
                    <Smile size={18} />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  {content.length > 0 && (
                    <div className="relative w-8 h-8">
                      <svg className="w-8 h-8 -rotate-90" viewBox="0 0 32 32">
                        <circle cx="16" cy="16" r="12" fill="none" stroke="var(--border)" strokeWidth="2" />
                        <circle cx="16" cy="16" r="12" fill="none"
                          stroke={content.length > maxLen * 0.9 ? 'var(--ember)' : 'var(--accent)'}
                          strokeWidth="2" strokeDasharray={`${(content.length / maxLen) * 75.4} 75.4`} strokeLinecap="round" />
                      </svg>
                      {maxLen - content.length < 100 && (
                        <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold"
                          style={{ color: content.length > maxLen * 0.9 ? 'var(--ember)' : 'var(--text-secondary)' }}>
                          {maxLen - content.length}
                        </span>
                      )}
                    </div>
                  )}
                  <motion.button onClick={handleSubmit} disabled={isPosting || (!content.trim() && !image)}
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    className="btn-primary flex items-center gap-2 text-white text-sm px-5 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed">
                    {isPosting ? <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      : <><Send size={14} />Post</>}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}