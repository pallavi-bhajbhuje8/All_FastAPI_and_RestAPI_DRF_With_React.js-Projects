import React, { useState } from 'react'
import { Save, Plus, Trash2, Lock, Tag } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTasks } from '../context/TaskContext'
import { authAPI } from '../api/auth'
import toast from 'react-hot-toast'

const ICONS = ['📁', '🚀', '💼', '🎨', '🔥', '⭐', '📌', '🎯', '💡', '🛠️']
const COLORS = ['#8B5CF6', '#22D3EE', '#34D399', '#FBBF24', '#FB7185', '#6366F1', '#F59E0B', '#EC4899']

export default function Profile() {
  const { user, updateUser } = useAuth()
  const { categories, createCategory, deleteCategory } = useTasks()
  const [profileForm, setProfileForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    bio: user?.bio || '',
    job_title: user?.job_title || '',
  })
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '' })
  const [catForm, setCatForm] = useState({ name: '', color: '#8B5CF6', icon: '📁' })
  const [loading, setLoading] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)
  const [catLoading, setCatLoading] = useState(false)

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateUser(profileForm)
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPwLoading(true)
    try {
      await authAPI.changePassword(pwForm)
      setPwForm({ old_password: '', new_password: '' })
      toast.success('Password changed!')
    } catch (err) {
      const msg = err.response?.data?.old_password?.[0] || err.response?.data?.new_password?.[0] || 'Failed'
      toast.error(msg)
    } finally {
      setPwLoading(false)
    }
  }

  const handleCreateCategory = async (e) => {
    e.preventDefault()
    if (!catForm.name.trim()) return
    setCatLoading(true)
    try {
      await createCategory(catForm)
      setCatForm({ name: '', color: '#8B5CF6', icon: '📁' })
    } catch (err) {
      const msg = err.response?.data?.name?.[0] || 'Failed to create category'
      toast.error(msg)
    } finally {
      setCatLoading(false)
    }
  }

  const initials = (user?.first_name?.[0] || user?.email?.[0] || 'U').toUpperCase()

  return (
    <div className="p-6 space-y-6 animate-fade-in max-w-4xl mx-auto">
      {/* Profile header */}
      <div className="glass-card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #7C3AED, #22D3EE)' }}>
          {initials}
        </div>
        <div>
          <h2 className="text-xl font-bold text-white"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {user?.first_name} {user?.last_name}
          </h2>
          <p className="text-sm text-white/40">{user?.email}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-lg">
              {user?.completion_rate}% completion rate
            </span>
            <span className="text-xs text-white/30 font-mono">
              {user?.tasks_completed}/{user?.total_tasks} tasks done
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Profile form */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            <Save className="w-4 h-4 text-violet-400" />
            Edit Profile
          </h3>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[['first_name', 'First Name'], ['last_name', 'Last Name']].map(([k, label]) => (
                <div key={k}>
                  <label className="text-xs text-white/40 mb-1.5 block font-mono uppercase tracking-wider">{label}</label>
                  <input
                    type="text" className="input-field"
                    value={profileForm[k]}
                    onChange={e => setProfileForm(p => ({ ...p, [k]: e.target.value }))}
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="text-xs text-white/40 mb-1.5 block font-mono uppercase tracking-wider">Job Title</label>
              <input
                type="text" className="input-field"
                placeholder="Senior Developer"
                value={profileForm.job_title}
                onChange={e => setProfileForm(p => ({ ...p, job_title: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-xs text-white/40 mb-1.5 block font-mono uppercase tracking-wider">Bio</label>
              <textarea
                className="input-field resize-none"
                rows={3}
                placeholder="Tell us about yourself..."
                value={profileForm.bio}
                onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))}
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password form */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            <Lock className="w-4 h-4 text-violet-400" />
            Change Password
          </h3>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            {[['old_password', 'Current Password'], ['new_password', 'New Password']].map(([k, label]) => (
              <div key={k}>
                <label className="text-xs text-white/40 mb-1.5 block font-mono uppercase tracking-wider">{label}</label>
                <input
                  type="password" className="input-field"
                  placeholder="••••••••"
                  value={pwForm[k]}
                  onChange={e => setPwForm(p => ({ ...p, [k]: e.target.value }))}
                />
              </div>
            ))}

            <button type="submit" disabled={pwLoading} className="btn-primary w-full py-2.5 text-sm">
              {pwLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Categories manager */}
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            <Tag className="w-4 h-4 text-violet-400" />
            Manage Categories
          </h3>

          {/* Create category */}
          <form onSubmit={handleCreateCategory} className="flex flex-wrap items-end gap-3 mb-5 pb-5 border-b border-white/[0.06]">
            <div className="flex-1 min-w-[150px]">
              <label className="text-xs text-white/40 mb-1.5 block font-mono uppercase tracking-wider">Name</label>
              <input
                type="text" className="input-field"
                placeholder="Category name"
                value={catForm.name}
                onChange={e => setCatForm(p => ({ ...p, name: e.target.value }))}
              />
            </div>

            {/* Icon picker */}
            <div>
              <label className="text-xs text-white/40 mb-1.5 block font-mono uppercase tracking-wider">Icon</label>
              <select
                value={catForm.icon}
                onChange={e => setCatForm(p => ({ ...p, icon: e.target.value }))}
                className="input-field w-20"
                style={{ colorScheme: 'dark' }}
              >
                {ICONS.map(ic => (
                  <option key={ic} value={ic} style={{ background: '#1A1A2E' }}>{ic}</option>
                ))}
              </select>
            </div>

            {/* Color */}
            <div>
              <label className="text-xs text-white/40 mb-1.5 block font-mono uppercase tracking-wider">Color</label>
              <div className="flex gap-1.5">
                {COLORS.map(c => (
                  <button
                    key={c} type="button"
                    onClick={() => setCatForm(p => ({ ...p, color: c }))}
                    className="w-6 h-6 rounded-md transition-all"
                    style={{
                      background: c,
                      transform: catForm.color === c ? 'scale(1.2)' : 'scale(1)',
                      outline: catForm.color === c ? `2px solid ${c}40` : 'none',
                      outlineOffset: '2px',
                    }}
                  />
                ))}
              </div>
            </div>

            <button type="submit" disabled={catLoading}
              className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4">
              <Plus className="w-4 h-4" />
              Add
            </button>
          </form>

          {/* Category list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {categories.map(cat => (
              <div key={cat.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-white/[0.04]
                  hover:border-white/[0.08] transition-all group">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                  style={{ background: `${cat.color}18` }}>
                  {cat.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white/80 truncate">{cat.name}</p>
                  <p className="text-xs text-white/30 font-mono">{cat.task_count} tasks</p>
                </div>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg flex items-center justify-center
                    text-white/20 hover:text-rose-400 hover:bg-rose-500/[0.08] transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}