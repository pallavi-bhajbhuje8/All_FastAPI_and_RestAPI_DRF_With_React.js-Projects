import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, Shield, Bell, Search, BarChart3, MessageSquare,
  Users, Heart, Star, Zap, Globe, Lock, Eye, TrendingUp,
  Camera, Mic, Video, Hash, Map, Gift, Award, Briefcase,
  Coffee, Moon, Sun, Layers, RefreshCw, CheckCircle,
  ArrowRight, Play, Pause, Volume2, Download, Share2,
  ChevronDown, Flame, Activity, Target, Music2,
  SkipForward, SkipBack, ExternalLink, Link2,
  Plus, X, Tag, Clock, Calendar, Bookmark,
  BarChart2, FolderPlus, Folder, ChevronRight,
  MessageCircle, Settings, UserPlus, AtSign,
  Paperclip, Smile, Send, Volume
} from 'lucide-react'
import { useThemeStore } from '../store/themeStore'

/* ─────────────────────────────────────────────────
   Import feature components (each in its own file)
   ───────────────────────────────────────────────── */
import ThemeToggle         from '../components/features/ThemeToggle'
import PollCreator         from '../components/features/PollCreator'
import PollResults         from '../components/features/PollResults'
import MoodSelector        from '../components/features/MoodSelector'
import InterestTags        from '../components/features/InterestTags'
import ReadingTime         from '../components/features/ReadingTime'
import BookmarkCollections from '../components/features/BookmarkCollections'
import ContentCalendar     from '../components/features/ContentCalendar'
import ActivityHeatmap     from '../components/features/ActivityHeatmap'
import GoalTracker         from '../components/features/GoalTracker'
import NowPlaying          from '../components/features/NowPlaying'
import LinkPreview         from '../components/features/LinkPreview'
import ThreadComposer      from '../components/features/ThreadComposer'

/* ─── Inline Feature Components ──────────────────── */

/* Feature 14 — Reaction Picker */
const REACTIONS = [
  { emoji: '❤️', label: 'Love',       count: 482 },
  { emoji: '🔥', label: 'Fire',       count: 231 },
  { emoji: '👏', label: 'Clap',       count: 178 },
  { emoji: '💡', label: 'Insightful', count:  95 },
  { emoji: '🚀', label: 'Rocket',     count:  64 },
  { emoji: '😮', label: 'Wow',        count:  43 },
]

function ReactionPicker() {
  const [selected, setSelected] = useState(null)
  const [hovered,  setHovered]  = useState(null)
  const total = REACTIONS.reduce((s, r) => s + r.count, 0)

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <p className="text-xs font-semibold uppercase tracking-wider mb-4"
        style={{ color: 'var(--text-secondary)' }}>
        Reaction Picker
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        {REACTIONS.map(r => (
          <motion.button
            key={r.label}
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.9 }}
            onMouseEnter={() => setHovered(r.label)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => setSelected(selected === r.label ? null : r.label)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all"
            style={{
              background: selected === r.label ? 'var(--accent-light)' : 'var(--surface)',
              border: `1.5px solid ${selected === r.label ? 'rgba(91,79,207,0.3)' : 'var(--border)'}`,
              color:   selected === r.label ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            <motion.span animate={{ scale: hovered === r.label || selected === r.label ? 1.25 : 1 }}>
              {r.emoji}
            </motion.span>
            <span>{r.count + (selected === r.label ? 1 : 0)}</span>
          </motion.button>
        ))}
      </div>
      <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
        {total.toLocaleString()} total reactions
      </p>
    </div>
  )
}

/* Feature 15 — User Presence */
function PresenceIndicator() {
  const users = [
    { name: 'Alex Kim',   status: 'online',  activity: 'Writing a post',  avatar: 'AK', color: '#5b4fcf' },
    { name: 'Jordan Lee', status: 'away',    activity: 'Idle for 15 min', avatar: 'JL', color: '#0ea5e9' },
    { name: 'Sam Chen',   status: 'busy',    activity: 'In a meeting',    avatar: 'SC', color: '#e11d48' },
    { name: 'Taylor M.',  status: 'offline', activity: 'Last seen 2h ago',avatar: 'TM', color: '#78716c' },
  ]
  const dot = { online: '#16a34a', away: '#d97706', busy: '#e11d48', offline: '#9ca3af' }
  const lbl = { online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline' }

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="px-4 py-3 border-b flex items-center gap-2"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <Globe size={14} style={{ color: 'var(--accent)' }} />
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Online Now</span>
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-semibold"
          style={{ background: '#dcfce7', color: '#16a34a' }}>
          {users.filter(u => u.status === 'online').length} active
        </span>
      </div>
      <div className="p-3 space-y-1">
        {users.map((u, i) => (
          <motion.div key={u.name}
            initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 px-2 py-2 rounded-xl cursor-pointer transition-all"
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div className="relative flex-shrink-0">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: u.color }}>{u.avatar}</div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2"
                style={{ background: dot[u.status], borderColor: 'var(--elevated)' }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{u.name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>{u.activity}</p>
            </div>
            <span className="text-xs font-medium flex-shrink-0" style={{ color: dot[u.status] }}>
              {lbl[u.status]}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* Feature 16 — Quick Share */
function QuickShare() {
  const [copied, setCopied]         = useState(false)
  const [activeShare, setActiveShare] = useState(null)

  const platforms = [
    { name: 'Twitter',  icon: '𝕏',  color: '#000000', bg: '#f0f0f0' },
    { name: 'LinkedIn', icon: 'in', color: '#0077b5', bg: '#e0f0fb' },
    { name: 'Reddit',   icon: '◉',  color: '#ff4500', bg: '#fff0eb' },
    { name: 'Discord',  icon: '⊕',  color: '#5865f2', bg: '#eef0ff' },
    { name: 'WhatsApp', icon: '✉',  color: '#25d366', bg: '#e8fdf0' },
    { name: 'Email',    icon: '✉',  color: '#ea4335', bg: '#fdecea' },
  ]

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {platforms.map((p, i) => (
          <motion.button key={p.name}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.06, y: -2 }} whileTap={{ scale: 0.95 }}
            onClick={() => setActiveShare(p.name)}
            className="flex flex-col items-center gap-2 py-3 px-2 rounded-xl transition-all"
            style={{
              background: activeShare === p.name ? p.bg : 'var(--surface)',
              border: `1.5px solid ${activeShare === p.name ? p.color + '40' : 'var(--border)'}`,
            }}>
            <span className="text-lg font-bold" style={{ color: p.color }}>{p.icon}</span>
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{p.name}</span>
          </motion.button>
        ))}
      </div>
      <div className="flex gap-2 p-3 rounded-xl"
        style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}>
        <input readOnly value="nexusflow.io/post/xyz123"
          className="flex-1 bg-transparent text-xs outline-none"
          style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }} />
        <motion.button onClick={handleCopy} whileTap={{ scale: 0.9 }}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
          style={{
            background: copied ? '#dcfce7' : 'var(--accent-light)',
            color:      copied ? '#16a34a' : 'var(--accent)',
          }}>
          {copied ? '✓ Copied' : 'Copy'}
        </motion.button>
      </div>
    </div>
  )
}

/* Feature 17 — Language Selector */
function LanguageSelector() {
  const langs = [
    { code: 'en', name: 'English',    flag: '🇺🇸' },
    { code: 'es', name: 'Español',    flag: '🇪🇸' },
    { code: 'fr', name: 'Français',   flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch',    flag: '🇩🇪' },
    { code: 'ja', name: '日本語',      flag: '🇯🇵' },
    { code: 'zh', name: '中文',        flag: '🇨🇳' },
    { code: 'ar', name: 'العربية',    flag: '🇸🇦' },
    { code: 'pt', name: 'Português',  flag: '🇧🇷' },
  ]
  const [selected, setSelected] = useState('en')
  const [open, setOpen]         = useState(false)
  const current = langs.find(l => l.code === selected)

  return (
    <div className="relative">
      <motion.button onClick={() => setOpen(!open)} whileTap={{ scale: 0.97 }}
        className="flex items-center gap-2 px-4 py-3 rounded-xl w-full transition-all"
        style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
        <span className="text-xl">{current.flag}</span>
        <span className="text-sm font-medium flex-1 text-left" style={{ color: 'var(--text-primary)' }}>
          {current.name}
        </span>
        <Globe size={14} style={{ color: 'var(--text-tertiary)' }} />
        <motion.div animate={{ rotate: open ? 180 : 0 }}>
          <ChevronDown size={14} style={{ color: 'var(--text-tertiary)' }} />
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{   opacity: 0, y: -8,  scale: 0.97 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute top-14 left-0 right-0 rounded-xl overflow-hidden z-20"
            style={{
              background: 'var(--elevated)',
              border: '1.5px solid var(--border)',
              boxShadow: 'var(--shadow-lg)',
            }}>
            {langs.map((lang, i) => (
              <motion.button key={lang.code}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => { setSelected(lang.code); setOpen(false) }}
                className="flex items-center gap-3 w-full px-4 py-2.5 transition-all text-left"
                style={{ background: selected === lang.code ? 'var(--accent-light)' : 'transparent' }}
                onMouseEnter={e => { if (selected !== lang.code) e.currentTarget.style.background = 'var(--surface)' }}
                onMouseLeave={e => { if (selected !== lang.code) e.currentTarget.style.background = 'transparent' }}>
                <span className="text-lg">{lang.flag}</span>
                <span className="text-sm font-medium"
                  style={{ color: selected === lang.code ? 'var(--accent)' : 'var(--text-primary)' }}>
                  {lang.name}
                </span>
                {selected === lang.code && (
                  <CheckCircle size={14} style={{ color: 'var(--accent)', marginLeft: 'auto' }} />
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* Feature 18 — Skill Badges */
function SkillBadges() {
  const skills = [
    { name: 'Top Creator',  icon: '⭐', color: '#d97706', bg: '#fef3c7', level: 'Gold'   },
    { name: 'Early Adopter',icon: '🚀', color: '#5b4fcf', bg: '#ede9ff', level: 'Rare'   },
    { name: 'Trendsetter',  icon: '🔥', color: '#e11d48', bg: '#ffe4e6', level: 'Epic'   },
    { name: 'Connector',    icon: '🌐', color: '#0ea5e9', bg: '#e0f2fe', level: 'Blue'   },
    { name: '100 Posts',    icon: '✍️', color: '#16a34a', bg: '#dcfce7', level: 'Green'  },
    { name: 'Helpful',      icon: '🤝', color: '#7c3aed', bg: '#ede9fe', level: 'Purple' },
  ]
  const [hovered, setHovered] = useState(null)

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center gap-2 mb-4">
        <Award size={16} style={{ color: '#d97706' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Achievement Badges
        </h3>
        <span className="ml-auto text-xs" style={{ color: 'var(--text-tertiary)' }}>
          {skills.length}/24 unlocked
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {skills.map((s, i) => (
          <motion.div key={s.name}
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.06, type: 'spring', stiffness: 200 }}
            whileHover={{ scale: 1.08, y: -2 }}
            onMouseEnter={() => setHovered(s.name)}
            onMouseLeave={() => setHovered(null)}
            className="flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer transition-all"
            style={{
              background: hovered === s.name ? s.bg : 'var(--surface)',
              border: `1.5px solid ${hovered === s.name ? s.color + '40' : 'var(--border)'}`,
              boxShadow: hovered === s.name ? `0 4px 16px ${s.color}25` : 'none',
            }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
              style={{ background: s.bg, border: `2px solid ${s.color}30` }}>
              {s.icon}
            </div>
            <div className="text-center">
              <p className="text-xs font-semibold leading-tight" style={{ color: 'var(--text-primary)' }}>
                {s.name}
              </p>
              <p className="text-[10px] mt-0.5 font-medium" style={{ color: s.color }}>{s.level}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* Feature 19 — Typing Speed */
function TypingSpeed() {
  const [text,      setText]      = useState('')
  const [wpm,       setWpm]       = useState(0)
  const [startTime, setStartTime] = useState(null)
  const [isActive,  setIsActive]  = useState(false)

  const handleChange = e => {
    const val = e.target.value
    if (!startTime && val.length > 0) { setStartTime(Date.now()); setIsActive(true) }
    setText(val)
    if (val.length > 0 && startTime) {
      const mins  = (Date.now() - startTime) / 60000
      const words = val.trim().split(/\s+/).filter(Boolean).length
      setWpm(mins > 0 ? Math.round(words / mins) : 0)
    }
  }

  const reset = () => { setText(''); setWpm(0); setStartTime(null); setIsActive(false) }
  const speedColor = wpm === 0 ? 'var(--text-tertiary)' : wpm < 40 ? '#e11d48' : wpm < 70 ? '#d97706' : '#16a34a'
  const speedLabel = wpm === 0 ? 'Start typing…' : wpm < 40 ? 'Slow' : wpm < 70 ? 'Average' : wpm < 100 ? 'Fast' : '⚡ Blazing!'

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center gap-2 mb-4">
        <Zap size={16} style={{ color: '#d97706' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Typing Speed
        </h3>
        {isActive && (
          <button onClick={reset}
            className="ml-auto text-xs px-2 py-1 rounded-lg transition-all"
            style={{ color: 'var(--text-tertiary)', border: '1px solid var(--border)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            Reset
          </button>
        )}
      </div>
      <textarea value={text} onChange={handleChange}
        placeholder="Start typing anything to measure your WPM…"
        className="input-field resize-none text-sm w-full" rows={3} />
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-3">
          <div className="text-center">
            <motion.p key={wpm} initial={{ scale: 0.8 }} animate={{ scale: 1 }}
              className="font-display text-3xl font-bold" style={{ color: speedColor }}>
              {wpm}
            </motion.p>
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>WPM</p>
          </div>
          <div className="h-10 w-px" style={{ background: 'var(--border)' }} />
          <div>
            <p className="text-sm font-semibold" style={{ color: speedColor }}>{speedLabel}</p>
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
              {text.split(/\s+/).filter(Boolean).length} words
            </p>
          </div>
        </div>
        {/* Circular gauge */}
        <svg viewBox="0 0 64 64" className="w-14 h-14 -rotate-90">
          <circle cx="32" cy="32" r="28" fill="none" stroke="var(--border)" strokeWidth="4" />
          <motion.circle cx="32" cy="32" r="28" fill="none"
            stroke={speedColor} strokeWidth="4" strokeLinecap="round"
            strokeDasharray="175.9"
            animate={{ strokeDashoffset: 175.9 * (1 - Math.min(wpm / 120, 1)) }}
            transition={{ duration: 0.3 }} />
        </svg>
      </div>
    </div>
  )
}

/* Feature 20 — Mention Autocomplete */
function MentionAutocomplete() {
  const USERS = [
    { name: 'alexkim',   displayName: 'Alex Kim',      avatar: 'AK', color: '#5b4fcf', verified: true },
    { name: 'jordanlee', displayName: 'Jordan Lee',    avatar: 'JL', color: '#0ea5e9', verified: false },
    { name: 'samchen',   displayName: 'Sam Chen',      avatar: 'SC', color: '#16a34a', verified: true },
    { name: 'taylorwu',  displayName: 'Taylor Wu',     avatar: 'TW', color: '#e11d48', verified: false },
    { name: 'rileym',    displayName: 'Riley Morgan',  avatar: 'RM', color: '#d97706', verified: true },
  ]
  const [query,    setQuery]    = useState('')
  const [showList, setShowList] = useState(false)

  const atIdx   = query.lastIndexOf('@')
  const fragment = atIdx >= 0 ? query.slice(atIdx + 1).toLowerCase() : ''
  const filtered = fragment.length > 0
    ? USERS.filter(u => u.name.includes(fragment) || u.displayName.toLowerCase().includes(fragment))
    : []

  const handleInput = e => {
    const val = e.target.value
    setQuery(val)
    setShowList(val.includes('@') && val.slice(val.lastIndexOf('@') + 1).length > 0)
  }

  const selectUser = user => {
    const before = query.substring(0, query.lastIndexOf('@'))
    setQuery(`${before}@${user.name} `)
    setShowList(false)
  }

  return (
    <div className="relative rounded-2xl p-5"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center gap-2 mb-4">
        <AtSign size={15} style={{ color: 'var(--plasma)' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Mention Autocomplete
        </h3>
      </div>
      <textarea value={query} onChange={handleInput}
        placeholder="Type @ to mention someone…"
        className="input-field resize-none text-sm w-full" rows={2} />
      <AnimatePresence>
        {showList && filtered.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className="mt-2 rounded-xl overflow-hidden"
            style={{
              border: '1.5px solid var(--border)',
              boxShadow: 'var(--shadow-md)',
              background: 'var(--elevated)',
            }}>
            {filtered.map((u, i) => (
              <motion.button key={u.name}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => selectUser(u)}
                className="w-full flex items-center gap-3 px-4 py-2.5 transition-all text-left"
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                  style={{ background: u.color }}>{u.avatar}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {u.displayName}
                    </p>
                    {u.verified && <CheckCircle size={12} style={{ color: 'var(--plasma)' }} />}
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>@{u.name}</p>
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* Feature 21 — Scheduled Posts */
function ScheduledPostPreview() {
  const posts = [
    { id: 1, content: 'Big announcement dropping this week! 🚀 #launch', time: '9:00 AM Tomorrow', status: 'scheduled' },
    { id: 2, content: "Weekly thread on design principles I've learned…",  time: 'Mon 2:00 PM',     status: 'scheduled' },
    { id: 3, content: 'Sharing my top 5 productivity tools 💻',           time: 'Draft',           status: 'draft'     },
  ]
  const style = {
    scheduled: { bg: '#dcfce7', color: '#16a34a', label: '⏰ Scheduled' },
    draft:     { bg: '#fef3c7', color: '#d97706', label: '✏️ Draft'     },
  }

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="px-5 py-3.5 border-b flex items-center gap-2"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <RefreshCw size={14} style={{ color: 'var(--accent)' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Scheduled Posts
        </h3>
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full"
          style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
          {posts.filter(p => p.status === 'scheduled').length} pending
        </span>
      </div>
      <div className="p-4 space-y-3">
        {posts.map((p, i) => {
          const s = style[p.status]
          return (
            <motion.div key={p.id}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="p-4 rounded-xl"
              style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-xs font-semibold px-2 py-1 rounded-full"
                  style={{ background: s.bg, color: s.color }}>{s.label}</span>
                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{p.time}</span>
              </div>
              <p className="text-sm leading-relaxed line-clamp-2"
                style={{ color: 'var(--text-primary)' }}>{p.content}</p>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/* Feature 22 — Streak Counter */
function StreakCounter() {
  const days     = 23
  const weekData = [1, 1, 0, 1, 1, 1, 1]
  const dayLbls  = ['M','T','W','T','F','S','S']

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'linear-gradient(135deg,#fff7ed 0%,var(--elevated) 100%)', border: '1.5px solid #fed7aa' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Flame size={18} style={{ color: '#f97316' }} />
          <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
            Posting Streak
          </h3>
        </div>
        <span className="text-xs" style={{ color: '#92400e' }}>Best: 47 days</span>
      </div>
      <div className="flex items-end gap-3 mb-5">
        <div>
          <motion.p className="font-display text-5xl font-black" style={{ color: '#f97316' }}
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}>
            {days}
          </motion.p>
          <p className="text-sm font-semibold" style={{ color: '#92400e' }}>day streak 🔥</p>
        </div>
        <div className="flex-1 flex items-end justify-end gap-1 pb-1">
          {weekData.map((active, i) => (
            <motion.div key={i}
              initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.08 }}
              className="w-6 rounded-t-md"
              style={{
                height: active ? '40px' : '16px',
                background: active ? 'linear-gradient(to top,#f97316,#fb923c)' : 'var(--border)',
                transformOrigin: 'bottom',
              }}>
              <p className="text-center text-[9px] font-bold mt-0.5" style={{ color: active ? 'white' : 'var(--text-tertiary)' }}>
                {dayLbls[i]}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="flex gap-3">
        {[
          { label: 'Total posts', value: '284', color: '#f97316' },
          { label: 'This week',   value:   '6', color: '#16a34a' },
          { label: 'Missed days', value:   '3', color: '#e11d48' },
        ].map(s => (
          <div key={s.label} className="flex-1 text-center p-2.5 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid #fed7aa' }}>
            <p className="font-display text-lg font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs" style={{ color: '#78716c' }}>{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/* Feature 23 — Follower Milestone */
function FollowerMilestone() {
  const current   = 847
  const milestone = 1000
  const pct       = (current / milestone) * 100

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'linear-gradient(135deg,#ede9ff 0%,#e0f2fe 100%)', border: '1.5px solid rgba(91,79,207,0.2)' }}>
      <div className="flex items-center gap-2 mb-4">
        <Star size={16} style={{ color: '#d97706' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Next Milestone
        </h3>
      </div>
      <div className="text-center mb-5">
        <p className="font-display text-4xl font-black mb-1"
          style={{ background: 'linear-gradient(135deg,var(--accent),var(--plasma))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          {current.toLocaleString()}
        </p>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          followers · <strong>{milestone - current}</strong> to go
        </p>
      </div>
      <div className="relative mb-3">
        <div className="h-4 rounded-full overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.6)', border: '1.5px solid rgba(91,79,207,0.2)' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg,var(--accent),var(--plasma))' }} />
        </div>
        <div className="absolute right-0 -top-6 text-xs font-bold" style={{ color: 'var(--accent)' }}>
          🏆 {milestone.toLocaleString()}
        </div>
      </div>
      <p className="text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
        {pct.toFixed(1)}% complete
      </p>
    </div>
  )
}

/* Feature 24 — Performance Meter */
function PerformanceMeter({ score = 82 }) {
  const lvls = [
    { min:  0, max: 30, label: 'Low',       color: '#e11d48' },
    { min: 30, max: 60, label: 'Average',   color: '#d97706' },
    { min: 60, max: 80, label: 'Good',      color: '#0ea5e9' },
    { min: 80, max:100, label: 'Excellent', color: '#16a34a' },
  ]
  const lvl   = lvls.find(l => score >= l.min && score <= l.max) || lvls[3]
  const angle = (score / 100) * 180 - 90

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 size={16} style={{ color: 'var(--accent)' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Content Score
        </h3>
      </div>
      <div className="relative flex justify-center mb-4" style={{ height: '100px' }}>
        <svg width="180" height="100" viewBox="0 0 180 100">
          <path d="M 10 90 A 80 80 0 0 1 170 90" fill="none" stroke="var(--border)" strokeWidth="12" strokeLinecap="round" />
          <motion.path d="M 10 90 A 80 80 0 0 1 170 90" fill="none" stroke={lvl.color} strokeWidth="12"
            strokeLinecap="round" strokeDasharray="251.3" initial={{ strokeDashoffset: 251.3 }}
            animate={{ strokeDashoffset: 251.3 * (1 - score / 100) }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }} />
          <motion.line x1="90" y1="90" x2="90" y2="20"
            stroke={lvl.color} strokeWidth="3" strokeLinecap="round"
            initial={{ rotate: -90 }}
            animate={{ rotate: angle }}
            style={{ transformOrigin: '90px 90px' }}
            transition={{ duration: 1, delay: 0.2, type: 'spring', stiffness: 60 }} />
          <circle cx="90" cy="90" r="6" fill={lvl.color} />
        </svg>
        <div className="absolute bottom-0 text-center">
          <motion.p className="font-display text-3xl font-black" style={{ color: lvl.color }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            {score}
          </motion.p>
          <p className="text-xs font-bold" style={{ color: lvl.color }}>{lvl.label}</p>
        </div>
      </div>
    </div>
  )
}

/* Feature 25 — Related Content */
function RelatedContent() {
  const items = [
    { title: 'Building scalable React apps in 2024',           author: 'techpro',   reads: '4.2k', tag: 'Dev',      color: '#5b4fcf' },
    { title: 'The psychology of viral social content',         author: 'growthlab', reads: '8.1k', tag: 'Marketing',color: '#e11d48' },
    { title: 'Design systems that scale: A deep dive',         author: 'designwiz', reads: '3.7k', tag: 'Design',   color: '#0ea5e9' },
  ]

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="px-4 py-3.5 border-b flex items-center gap-2"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <Sparkles size={14} style={{ color: 'var(--accent)' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          You Might Like
        </h3>
      </div>
      <div className="p-4 space-y-3">
        {items.map((p, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-start gap-3 cursor-pointer">
            <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-lg"
              style={{ background: p.color + '15', border: `1.5px solid ${p.color}30` }}>📄</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug transition-colors" style={{ color: 'var(--text-primary)' }}>
                {p.title}
              </p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>@{p.author}</span>
                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>· {p.reads} reads</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: p.color + '15', color: p.color }}>{p.tag}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* Feature 26 — Spotlight Search */
function SpotlightSearch() {
  const [q, setQ] = useState('')
  const results = q.length > 1 ? [
    { icon: '👤', label: `@${q}user`,        sub: '1.2k followers' },
    { icon: '📝', label: `Posts about "${q}"`, sub: '42 results'   },
    { icon: '#',  label: `#${q}`,             sub: '8.4k posts'    },
  ] : []

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center gap-3 px-4 py-3.5 border-b"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <Search size={16} style={{ color: 'var(--text-tertiary)' }} />
        <input value={q} onChange={e => setQ(e.target.value)}
          placeholder="Spotlight search…"
          className="flex-1 bg-transparent outline-none text-sm"
          style={{ color: 'var(--text-primary)' }} />
        {q && (
          <button onClick={() => setQ('')} style={{ color: 'var(--text-tertiary)' }}>✕</button>
        )}
      </div>
      <AnimatePresence>
        {results.length > 0 && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            {results.map((r, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-all"
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <span className="text-xl w-7 text-center">{r.icon}</span>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{r.label}</p>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{r.sub}</p>
                </div>
                <ArrowRight size={12} style={{ color: 'var(--text-tertiary)', marginLeft: 'auto' }} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* Feature 27 — Connection Map */
function ConnectionMap() {
  const connections = [
    { name: 'Design',  users: 142, color: '#7c3aed' },
    { name: 'Tech',    users: 289, color: '#0ea5e9' },
    { name: 'Finance', users:  67, color: '#d97706' },
    { name: 'Health',  users:  93, color: '#16a34a' },
    { name: 'Art',     users:  54, color: '#e11d48' },
  ]
  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center gap-2 mb-4">
        <Map size={15} style={{ color: 'var(--accent)' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Your Network
        </h3>
        <span className="ml-auto font-bold text-sm" style={{ color: 'var(--accent)' }}>645 total</span>
      </div>
      <div className="space-y-2.5">
        {connections.map((c, i) => (
          <motion.div key={c.name}
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{c.name}</span>
              <span style={{ color: c.color, fontWeight: 600 }}>{c.users}</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <motion.div initial={{ width: 0 }}
                animate={{ width: `${(c.users / 289) * 100}%` }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
                className="h-full rounded-full" style={{ background: c.color }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* Feature 28 — Quick Reply Templates */
function QuickReplyTemplates() {
  const templates = [
    { icon: '👋', label: 'Welcome',   text: 'Welcome to the community!' },
    { icon: '🙏', label: 'Thanks',    text: 'Thank you for sharing this!' },
    { icon: '💡', label: 'Insightful',text: 'Really insightful perspective!' },
    { icon: '🔥', label: 'Great',     text: 'This is absolutely amazing!' },
    { icon: '🤔', label: 'Question',  text: "I'd love to learn more about this." },
    { icon: '🎉', label: 'Congrats',  text: 'Congratulations on this milestone!' },
  ]
  const [copied, setCopied] = useState(null)

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare size={15} style={{ color: 'var(--plasma)' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Quick Replies
        </h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {templates.map((t, i) => (
          <motion.button key={t.label}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => {
              navigator.clipboard.writeText(t.text).catch(() => {})
              setCopied(t.label)
              setTimeout(() => setCopied(null), 1500)
            }}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 p-3 rounded-xl text-left transition-all"
            style={{
              background: copied === t.label ? 'var(--neon-light)' : 'var(--surface)',
              border: `1.5px solid ${copied === t.label ? 'rgba(22,163,74,0.3)' : 'var(--border)'}`,
            }}>
            <span className="text-lg">{t.icon}</span>
            <span className="text-xs font-semibold"
              style={{ color: copied === t.label ? 'var(--neon)' : 'var(--text-primary)' }}>
              {copied === t.label ? 'Copied!' : t.label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

/* Feature 29 — Privacy Settings */
function PrivacySettings() {
  const [settings, setSettings] = useState({
    publicProfile: true,
    showOnline:    true,
    allowDMs:      true,
    showActivity:  false,
    dataCollection:false,
    twoFactor:     true,
  })

  const labels = {
    publicProfile:  { label: 'Public profile',         desc: 'Anyone can view your profile' },
    showOnline:     { label: 'Show online status',      desc: "Others see when you're active" },
    allowDMs:       { label: 'Allow direct messages',   desc: 'Anyone can message you' },
    showActivity:   { label: 'Activity visibility',     desc: 'Show your post activity' },
    dataCollection: { label: 'Analytics tracking',      desc: 'Help improve the platform' },
    twoFactor:      { label: '2-Factor auth',           desc: 'Extra security layer' },
  }

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="px-5 py-3.5 border-b flex items-center gap-2"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <Shield size={15} style={{ color: 'var(--accent)' }} />
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          Privacy Controls
        </h3>
      </div>
      <div className="p-4 space-y-1">
        {Object.entries(settings).map(([key, val], i) => {
          const info = labels[key]
          return (
            <motion.div key={key}
              initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center justify-between py-2.5 px-2 rounded-xl transition-all"
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{info.label}</p>
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{info.desc}</p>
              </div>
              <button
                onClick={() => setSettings(s => ({ ...s, [key]: !s[key] }))}
                className="w-11 h-6 rounded-full flex items-center px-0.5 flex-shrink-0 ml-3 transition-colors duration-200"
                style={{ background: val ? 'var(--accent)' : 'var(--border)' }}>
                <motion.div animate={{ x: val ? 20 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </button>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/* Feature 30 — Verification Progress */
function VerificationProgress() {
  const steps = [
    { label: 'Email verified',              done: true  },
    { label: 'Phone number added',          done: true  },
    { label: 'Profile complete (80%+)',      done: true  },
    { label: '500+ followers',              done: false, current: 847, target: 1000 },
    { label: 'Account age 30 days',         done: true  },
    { label: 'No policy violations',        done: true  },
  ]
  const completedSteps = steps.filter(s => s.done).length

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="px-5 py-4 border-b"
        style={{ borderColor: 'var(--border)', background: 'linear-gradient(135deg,#e0f2fe 0%,#ede9ff 100%)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle size={16} style={{ color: 'var(--plasma)' }} />
            <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              Verification Status
            </h3>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(91,79,207,0.15)', color: 'var(--accent)' }}>
            {completedSteps}/{steps.length} done
          </span>
        </div>
        <div className="mt-3 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.5)' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${(completedSteps / steps.length) * 100}%` }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg,var(--accent),var(--plasma))' }} />
        </div>
      </div>
      <div className="p-4 space-y-2">
        {steps.map((step, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center gap-3 py-1">
            <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: step.done ? '#dcfce7' : 'var(--surface)', border: `1.5px solid ${step.done ? '#86efac' : 'var(--border)'}` }}>
              {step.done
                ? <CheckCircle size={13} style={{ color: '#16a34a' }} />
                : <span style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>○</span>}
            </div>
            <div className="flex-1">
              <p className="text-sm" style={{ color: step.done ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                {step.label}
              </p>
              {step.current && (
                <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div className="h-full rounded-full"
                    style={{ width: `${(step.current / step.target) * 100}%`, background: 'var(--plasma)' }} />
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ─── Feature Section Wrapper ─────────────────────── */
function FeatureSection({ title, icon: Icon, color, visible, children }) {
  if (!visible) return null
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: color + '20' }}>
          <Icon size={14} style={{ color }} />
        </div>
        <h2 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>{title}</h2>
        <div className="h-px flex-1" style={{ background: 'var(--border)' }} />
      </div>
      {children}
    </motion.section>
  )
}

function FeatureCard({ num, label, children }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-center gap-2 mb-2">
        <span className="w-5 h-5 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
          style={{ background: 'var(--accent)', fontSize: '9px' }}>{num}</span>
        <span className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-tertiary)' }}>{label}</span>
      </div>
      {children}
    </motion.div>
  )
}

/* ─── FEATURE GROUPS DEFINITION ──────────────────── */
const FEATURE_GROUPS = [
  { title: 'Engagement',  icon: Heart,      color: '#e11d48' },
  { title: 'Content',     icon: Layers,     color: '#5b4fcf' },
  { title: 'Profile',     icon: Users,      color: '#0ea5e9' },
  { title: 'Analytics',   icon: TrendingUp, color: '#16a34a' },
  { title: 'Organization',icon: Briefcase,  color: '#d97706' },
  { title: 'Discovery',   icon: Search,     color: '#7c3aed' },
  { title: 'Social Tools',icon: Share2,     color: '#0d9488' },
]

/* ─── MAIN PAGE ───────────────────────────────────── */
export default function FeaturesPage() {
  const [activeGroup, setActiveGroup] = useState(null)
  const visible = (title) => !activeGroup || activeGroup === title

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-16">

      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden p-8"
        style={{
          background: 'linear-gradient(135deg,var(--accent-light) 0%,var(--plasma-light) 50%,var(--neon-light) 100%)',
          border: '1.5px solid rgba(91,79,207,0.15)',
        }}>
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} style={{ color: 'var(--accent)' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            55 Features
          </span>
        </div>
        <h1 className="font-display text-3xl font-black mb-2" style={{ color: 'var(--text-primary)' }}>
          NexusFlow Feature Lab
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
          Every interaction refined. Every feature crafted for the light-mode experience.
        </p>
        {/* Filter pills */}
        <div className="flex flex-wrap gap-2 mt-5">
          {FEATURE_GROUPS.map((g, i) => (
            <motion.button key={g.title}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.04 }}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setActiveGroup(activeGroup === g.title ? null : g.title)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={{
                background: activeGroup === g.title ? g.color : g.color + '20',
                color:      activeGroup === g.title ? 'white'  : g.color,
                border:     `1.5px solid ${g.color}40`,
                boxShadow:  activeGroup === g.title ? `0 4px 12px ${g.color}40` : 'none',
              }}>
              <g.icon size={11} />
              {g.title}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ── Engagement ── */}
      <FeatureSection title="Engagement" icon={Heart} color="#e11d48" visible={visible('Engagement')}>
        <div className="space-y-4">
          <FeatureCard num={14} label="Reaction Picker"><ReactionPicker /></FeatureCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={2} label="Poll Creator"><PollCreator /></FeatureCard>
            <FeatureCard num={3} label="Poll Results">
              <PollResults poll={{
                question: 'Best frontend framework?',
                timeLeft: '23h',
                options: [
                  { label: 'React',   votes: 234 },
                  { label: 'Vue',     votes: 127 },
                  { label: 'Svelte',  votes:  89 },
                  { label: 'Angular', votes:  52 },
                ],
              }} />
            </FeatureCard>
          </div>
          <FeatureCard num={28} label="Quick Reply Templates"><QuickReplyTemplates /></FeatureCard>
        </div>
      </FeatureSection>

      {/* ── Content ── */}
      <FeatureSection title="Content Creation" icon={Layers} color="#5b4fcf" visible={visible('Content')}>
        <div className="space-y-4">
          <FeatureCard num={13} label="Thread Composer"><ThreadComposer /></FeatureCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={21} label="Scheduled Posts"><ScheduledPostPreview /></FeatureCard>
            <FeatureCard num={6} label="Reading Time">
              <ReadingTime content="This is a sample article about real-time social platforms covering WebSockets, React state management, Django Channels, and Redis pub/sub patterns for scalable architecture handling thousands of concurrent connections." />
            </FeatureCard>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={20} label="Mention Autocomplete"><MentionAutocomplete /></FeatureCard>
            <FeatureCard num={12} label="Link Unfurler">
              <LinkPreview
                url="https://developer.mozilla.org"
                title="MDN Web Docs — The Web developer's guide"
                description="Learn web development with the most trusted reference for HTML, CSS, and JavaScript."
                siteName="MDN Web Docs"
              />
            </FeatureCard>
          </div>
        </div>
      </FeatureSection>

      {/* ── Profile ── */}
      <FeatureSection title="Profile & Identity" icon={Users} color="#0ea5e9" visible={visible('Profile')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={4} label="Mood Selector">
              <div className="p-4 rounded-xl space-y-3"
                style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>How are you feeling today?</p>
                <MoodSelector />
              </div>
            </FeatureCard>
            <FeatureCard num={22} label="Streak Counter"><StreakCounter /></FeatureCard>
          </div>
          <FeatureCard num={5} label="Interest Tags">
            <div className="p-4 rounded-xl"
              style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}>
              <InterestTags
                initial={[
                  { label: 'Design', color: '#7c3aed', bg: '#ede9fe' },
                  { label: 'AI/ML',  color: '#5b4fcf', bg: '#ede9ff' },
                ]}
              />
            </div>
          </FeatureCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={18} label="Achievement Badges"><SkillBadges /></FeatureCard>
            <FeatureCard num={23} label="Follower Milestone"><FollowerMilestone /></FeatureCard>
          </div>
          <FeatureCard num={30} label="Verification Progress"><VerificationProgress /></FeatureCard>
        </div>
      </FeatureSection>

      {/* ── Analytics ── */}
      <FeatureSection title="Analytics & Insights" icon={TrendingUp} color="#16a34a" visible={visible('Analytics')}>
        <div className="space-y-4">
          <FeatureCard num={9} label="Activity Heatmap"><ActivityHeatmap /></FeatureCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={24} label="Content Score"><PerformanceMeter score={82} /></FeatureCard>
            <FeatureCard num={27} label="Connection Map"><ConnectionMap /></FeatureCard>
          </div>
          <FeatureCard num={10} label="Weekly Goal Tracker"><GoalTracker /></FeatureCard>
        </div>
      </FeatureSection>

      {/* ── Organization ── */}
      <FeatureSection title="Organization" icon={Briefcase} color="#d97706" visible={visible('Organization')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={7} label="Bookmark Collections"><BookmarkCollections /></FeatureCard>
            <FeatureCard num={8} label="Content Calendar"><ContentCalendar /></FeatureCard>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={17} label="Language Selector"><LanguageSelector /></FeatureCard>
            <FeatureCard num={29} label="Privacy Settings"><PrivacySettings /></FeatureCard>
          </div>
        </div>
      </FeatureSection>

      {/* ── Discovery ── */}
      <FeatureSection title="Discovery & Search" icon={Search} color="#7c3aed" visible={visible('Discovery')}>
        <div className="space-y-4">
          <FeatureCard num={26} label="Spotlight Search"><SpotlightSearch /></FeatureCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={25} label="Related Content"><RelatedContent /></FeatureCard>
            <FeatureCard num={15} label="User Presence"><PresenceIndicator /></FeatureCard>
          </div>
          <FeatureCard num={11} label="Now Playing Card"><NowPlaying /></FeatureCard>
        </div>
      </FeatureSection>

      {/* ── Social Tools ── */}
      <FeatureSection title="Social Tools" icon={Share2} color="#0d9488" visible={visible('Social Tools')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard num={16} label="Quick Share"><QuickShare /></FeatureCard>
            <FeatureCard num={19} label="Typing Speed"><TypingSpeed /></FeatureCard>
          </div>
          <FeatureCard num={1} label="Theme Toggle">
            <div className="p-5 rounded-xl flex flex-col items-center gap-4"
              style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Switch between light and dark mode
              </p>
              <ThemeToggle />
            </div>
          </FeatureCard>
        </div>
      </FeatureSection>

      {/* Footer */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="text-center py-8 rounded-3xl"
        style={{ background: 'linear-gradient(135deg,var(--accent-light) 0%,var(--plasma-light) 100%)', border: '1.5px solid rgba(91,79,207,0.15)' }}>
        <div className="text-5xl mb-3">⚡</div>
        <h2 className="font-display text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          55 Features Shipped
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          All production-ready with the warm ivory light theme
        </p>
        <div className="flex justify-center gap-3 mt-4 flex-wrap">
          {['React', 'Framer Motion', 'Tailwind', 'Zustand', 'Django', 'WebSockets'].map(tech => (
            <span key={tech} className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{ background: 'white', color: 'var(--accent)', border: '1.5px solid rgba(91,79,207,0.2)' }}>
              {tech}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}