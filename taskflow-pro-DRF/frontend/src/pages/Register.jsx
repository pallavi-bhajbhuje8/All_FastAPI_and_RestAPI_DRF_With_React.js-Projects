import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Zap, ArrowRight, Mail, Lock, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: '', username: '', first_name: '',
    last_name: '', password: '', password2: ''
  })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.password2) return toast.error("Passwords don't match")
    
    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard')
    } catch (err) {
      const errors = err.response?.data
      if (typeof errors === 'object') {
        Object.values(errors).forEach(msgs => {
          const msg = Array.isArray(msgs) ? msgs[0] : msgs
          toast.error(msg)
        })
      } else {
        toast.error('Registration failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4 grid-bg relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full orb pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/3 left-1/4 w-72 h-72 rounded-full orb pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)', animationDelay: '1.5s' }} />

      <div className="w-full max-w-lg relative z-10">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 float-animation"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #22D3EE)' }}>
            <Zap className="w-7 h-7 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-3xl font-bold gradient-text"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Join TaskFlow Pro
          </h1>
          <p className="text-sm text-white/40 mt-1">Create your account and start managing tasks</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-4">
              {[['first_name', 'First Name'], ['last_name', 'Last Name']].map(([k, label]) => (
                <div key={k}>
                  <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">
                    {label}
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder={label}
                    value={form[k]}
                    onChange={e => set(k, e.target.value)}
                  />
                </div>
              ))}
            </div>

            {/* Email */}
            <div>
              <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
                <input
                  type="email" className="input-field pl-10"
                  placeholder="you@example.com" value={form.email}
                  onChange={e => set('email', e.target.value)} required
                />
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
                <input
                  type="text" className="input-field pl-10"
                  placeholder="cool_username" value={form.username}
                  onChange={e => set('username', e.target.value)} required
                />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-2 gap-4">
              {[['password', 'Password'], ['password2', 'Confirm Password']].map(([k, label]) => (
                <div key={k}>
                  <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">{label}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      className="input-field pl-10"
                      placeholder="••••••••" value={form[k]}
                      onChange={e => set(k, e.target.value)} required
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2
                disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Account <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="text-center mt-6 pt-6 border-t border-white/[0.06]">
            <p className="text-sm text-white/40">
              Already have an account?{' '}
              <Link to="/login" className="text-violet-400 hover:text-violet-300 font-semibold transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}