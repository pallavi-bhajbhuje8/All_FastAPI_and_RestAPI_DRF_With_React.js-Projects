import React, { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MapPin, Link2, Calendar, CheckCircle, Users,
  Heart, FileText, Edit3, Camera, Loader, X
} from 'lucide-react'
import { format } from 'date-fns'
import { useAuthStore } from '../store/authStore'
import { userService }  from '../services/userService'
import { postService }  from '../services/postService'
import Avatar    from '../components/ui/Avatar'
import PostCard  from '../components/feed/PostCard'
import Modal     from '../components/ui/Modal'
import toast     from 'react-hot-toast'

/* ── Edit Profile Modal ─────────────────────────── */
function EditProfileModal({ user, isOpen, onClose, onSave }) {
  const [form, setForm]           = useState({
    display_name: user?.display_name || '',
    bio:          user?.bio          || '',
    location:     user?.location     || '',
    website:      user?.website      || '',
  })
  const [avatar,   setAvatar]     = useState(null)
  const [cover,    setCover]      = useState(null)
  const [avatarPv, setAvatarPv]   = useState(null)
  const [coverPv,  setCoverPv]    = useState(null)
  const [saving,   setSaving]     = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        display_name: user.display_name || '',
        bio:          user.bio          || '',
        location:     user.location     || '',
        website:      user.website      || '',
      })
    }
  }, [user])

  const handleFile = (e, type) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (ev) => {
      if (type === 'avatar') { setAvatar(file); setAvatarPv(ev.target.result) }
      else                   { setCover(file);  setCoverPv(ev.target.result)  }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form }
      if (avatar) payload.avatar      = avatar
      if (cover)  payload.cover_image = cover

      const updated = await userService.updateProfile(payload)
      onSave(updated)
      toast.success('Profile updated!')
      onClose()
    } catch (err) {
      const msg = err.response?.data
      if (typeof msg === 'object') {
        Object.entries(msg).forEach(([k, v]) => toast.error(`${k}: ${v}`))
      } else {
        toast.error('Failed to update profile')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile" size="md">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Cover */}
        <div className="relative h-28 rounded-xl overflow-hidden cursor-pointer group"
          style={{ background: 'linear-gradient(135deg, var(--accent-light), var(--plasma-light))' }}
          onClick={() => document.getElementById('cover-input').click()}>
          {(coverPv || user?.cover_url) && (
            <img src={coverPv || user.cover_url} className="w-full h-full object-cover" alt="" />
          )}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: 'rgba(0,0,0,0.4)' }}>
            <Camera size={20} className="text-white" />
          </div>
          <input id="cover-input" type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFile(e, 'cover')} />
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-4 -mt-8 px-2 relative z-10">
          <div className="relative cursor-pointer group" onClick={() => document.getElementById('avatar-input').click()}>
            <img
              src={avatarPv || user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`}
              className="w-16 h-16 rounded-full object-cover border-4"
              style={{ borderColor: 'var(--elevated)' }}
              alt=""
            />
            <div className="absolute inset-0 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: 'rgba(0,0,0,0.5)' }}>
              <Camera size={14} className="text-white" />
            </div>
            <input id="avatar-input" type="file" accept="image/*" className="hidden"
              onChange={(e) => handleFile(e, 'avatar')} />
          </div>
        </div>

        {/* Fields */}
        {[
          { key: 'display_name', label: 'Display Name',  placeholder: 'Your name',        maxLength: 100 },
          { key: 'bio',          label: 'Bio',            placeholder: 'Tell your story…', maxLength: 500, textarea: true },
          { key: 'location',     label: 'Location',       placeholder: 'City, Country',    maxLength: 100 },
          { key: 'website',      label: 'Website',        placeholder: 'https://…',        maxLength: 200 },
        ].map(({ key, label, placeholder, maxLength, textarea }) => (
          <div key={key}>
            <label className="text-xs font-semibold uppercase tracking-wider block mb-1.5"
              style={{ color: 'var(--text-secondary)' }}>{label}</label>
            {textarea ? (
              <textarea
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                maxLength={maxLength}
                rows={3}
                className="input-field resize-none w-full"
              />
            ) : (
              <input
                type="text"
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                maxLength={maxLength}
                className="input-field w-full"
              />
            )}
          </div>
        ))}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose}
            className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all"
            style={{ border: '1.5px solid var(--border)', color: 'var(--text-secondary)' }}>
            Cancel
          </button>
          <motion.button type="submit" disabled={saving}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-[2] py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, var(--accent), #4338ca)' }}>
            {saving ? <><Loader size={14} className="animate-spin" /> Saving…</> : 'Save Changes'}
          </motion.button>
        </div>
      </form>
    </Modal>
  )
}

/* ── Profile Page ────────────────────────────────── */
export default function Profile() {
  const { username }   = useParams()
  const { user: me, updateUser } = useAuthStore()
  const navigate       = useNavigate()

  const [profile,     setProfile]     = useState(null)
  const [posts,       setPosts]       = useState([])
  const [isLoading,   setIsLoading]   = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)
  const [tab,         setTab]         = useState('posts')
  const [editOpen,    setEditOpen]    = useState(false)
  const [notFound,    setNotFound]    = useState(false)

  const isOwn = me?.username === username

  const loadProfile = useCallback(async () => {
    setIsLoading(true)
    setNotFound(false)
    try {
      const found = await userService.getProfile(username)
      if (!found) { setNotFound(true); return }

      setProfile(found)
      setIsFollowing(found.is_following)

      // Load posts
      const postsRes = await postService.getPosts('all')
      const userPosts = (postsRes?.results || postsRes || []).filter(
        (p) => p.author?.username === username
      )
      setPosts(userPosts)
    } catch {
      setNotFound(true)
    } finally {
      setIsLoading(false)
    }
  }, [username])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const handleFollow = async () => {
    if (!profile || followLoading) return
    setFollowLoading(true)
    try {
      const res = await userService.followUser(profile.id)
      setIsFollowing(res.is_following)
      setProfile((p) => ({ ...p, followers_count: res.followers_count }))
      toast.success(res.is_following ? `Following @${profile.username}` : 'Unfollowed')
    } catch {
      toast.error('Action failed')
    } finally {
      setFollowLoading(false)
    }
  }

  const handleProfileSaved = (updatedUser) => {
    setProfile((p) => ({ ...p, ...updatedUser }))
    if (isOwn) updateUser(updatedUser)
  }

  if (isLoading) return (
    <div className="space-y-4">
      <div className="skeleton h-44 rounded-2xl" />
      <div className="card p-6">
        <div className="flex gap-4">
          <div className="skeleton w-20 h-20 rounded-full" />
          <div className="flex-1 space-y-3 pt-2">
            <div className="skeleton h-5 w-40 rounded" />
            <div className="skeleton h-4 w-24 rounded" />
          </div>
        </div>
      </div>
    </div>
  )

  if (notFound) return (
    <div className="text-center py-24">
      <div className="text-6xl mb-4">🔍</div>
      <h2 className="font-display text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
        User not found
      </h2>
      <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
        @{username} doesn't exist or has been removed
      </p>
      <button onClick={() => navigate('/feed')} className="btn-primary px-6 py-3 text-white rounded-xl">
        Go to Feed
      </button>
    </div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Cover */}
      <div className="h-44 rounded-2xl mb-4 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(124,92,252,0.3), rgba(0,212,255,0.3))', border: '1px solid var(--border)' }}>
        {profile.cover_url && (
          <img src={profile.cover_url} alt="cover" className="w-full h-full object-cover" />
        )}
      </div>

      {/* Profile Card */}
      <div className="card p-6 mb-6 -mt-12 relative">
        <div className="flex items-end justify-between mb-4">
          <div className="avatar-ring" style={{ padding: 3, borderRadius: '50%' }}>
            <img
              src={profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.username}`}
              alt={profile.username}
              className="w-20 h-20 rounded-full object-cover"
              style={{ border: '3px solid var(--elevated)' }}
            />
          </div>

          {isOwn ? (
            <button onClick={() => setEditOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ border: '1.5px solid var(--border)', color: 'var(--text-primary)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <Edit3 size={14} /> Edit Profile
            </button>
          ) : (
            <motion.button
              onClick={handleFollow}
              disabled={followLoading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-60"
              style={isFollowing ? {
                border: '1.5px solid var(--border)',
                color:  'var(--text-primary)',
              } : {
                background: 'linear-gradient(135deg, var(--accent), #4338ca)',
                color:      'white',
                boxShadow:  '0 4px 16px rgba(91,79,207,0.4)',
              }}>
              {followLoading
                ? <Loader size={14} className="animate-spin" />
                : isFollowing ? 'Following ✓' : 'Follow'
              }
            </motion.button>
          )}
        </div>

        <div className="mb-3">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {profile.display_name || profile.username}
            </h1>
            {profile.is_verified && <CheckCircle size={20} style={{ color: 'var(--plasma)' }} />}
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>@{profile.username}</p>
        </div>

        {profile.bio && (
          <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-primary)' }}>
            {profile.bio}
          </p>
        )}

        <div className="flex flex-wrap gap-4 text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>
          {profile.location && (
            <span className="flex items-center gap-1"><MapPin size={12} />{profile.location}</span>
          )}
          {profile.website && (
            <a href={profile.website} target="_blank" rel="noreferrer"
              className="flex items-center gap-1 transition-colors"
              style={{ color: 'var(--accent-glow)' }}>
              <Link2 size={12} />{profile.website.replace(/https?:\/\//, '')}
            </a>
          )}
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            Joined {format(new Date(profile.created_at), 'MMMM yyyy')}
          </span>
        </div>

        <div className="flex gap-6">
          {[
            { icon: FileText, value: profile.posts_count,     label: 'Posts'     },
            { icon: Users,    value: profile.followers_count, label: 'Followers' },
            { icon: Heart,    value: profile.following_count, label: 'Following' },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <s.icon size={14} style={{ color: 'var(--text-secondary)' }} />
              <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                {(s.value || 0).toLocaleString()}
              </span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b mb-6" style={{ borderColor: 'var(--border)' }}>
        {['posts', 'media', 'likes'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className="relative px-6 py-3 text-sm font-medium capitalize transition-colors"
            style={{ color: tab === t ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
            {t}
            {tab === t && (
              <motion.div layoutId="profileTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                style={{ background: 'linear-gradient(90deg, var(--accent), var(--plasma))' }} />
            )}
          </button>
        ))}
      </div>

      {/* Posts */}
      {posts.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">📭</div>
          <p style={{ color: 'var(--text-secondary)' }}>No posts yet</p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      )}

      {/* Edit Modal */}
      <EditProfileModal
        user={profile}
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleProfileSaved}
      />
    </motion.div>
  )
}