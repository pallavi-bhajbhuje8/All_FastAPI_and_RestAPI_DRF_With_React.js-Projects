import React, { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import {
  Eye, EyeOff, Zap, User, Mail, Lock,
  CheckCircle, XCircle, Loader, AlertCircle,
  ArrowRight, ArrowLeft, Check
} from 'lucide-react'
import api from '../../services/api'

/* ── Password strength checker ─────────────────── */
function getPasswordStrength(password) {
  const checks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'Contains uppercase',     pass: /[A-Z]/.test(password) },
    { label: 'Contains lowercase',     pass: /[a-z]/.test(password) },
    { label: 'Contains number',        pass: /\d/.test(password) },
    { label: 'Contains symbol',        pass: /[!@#$%^&*]/.test(password) },
  ]
  const score = checks.filter(c => c.pass).length
  const levels = [
    { label: 'Very Weak', color: '#e11d48', bg: '#ffe4e6', width: '20%' },
    { label: 'Weak',      color: '#f97316', bg: '#ffedd5', width: '40%' },
    { label: 'Fair',      color: '#d97706', bg: '#fef3c7', width: '60%' },
    { label: 'Strong',    color: '#16a34a', bg: '#dcfce7', width: '80%' },
    { label: 'Very Strong',color:'#059669', bg: '#d1fae5', width: '100%' },
  ]
  return { score, level: levels[score - 1] || levels[0], checks }
}

/* ── Username availability checker ─────────────── */
function useUsernameCheck(username) {
  const [status, setStatus] = useState('idle') // idle | checking | available | taken | error
  const [debounceTimer, setDebounceTimer] = useState(null)

  useEffect(() => {
    if (!username || username.length < 3) {
      setStatus('idle')
      return
    }

    clearTimeout(debounceTimer)
    setStatus('checking')

    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/auth/users/search/?q=${username}`)
        const users = res.data
        const taken = users.some(u => u.username.toLowerCase() === username.toLowerCase())
        setStatus(taken ? 'taken' : 'available')
      } catch {
        setStatus('error')
      }
    }, 600)

    setDebounceTimer(timer)
    return () => clearTimeout(timer)
  }, [username])

  return status
}

/* ── Field with validation indicator ───────────── */
function Field({ icon: Icon, label, error, success, hint, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-secondary)' }}>
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: error ? 'var(--ember)' : success ? 'var(--neon)' : 'var(--text-secondary)' }} />
        )}
        {children}
      </div>
      <AnimatePresence mode="wait">
        {error && (
          <motion.p key="error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1.5 text-xs"
            style={{ color: 'var(--ember)' }}>
            <XCircle size={12} />{error}
          </motion.p>
        )}
        {!error && hint && (
          <motion.p key="hint" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {hint}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Step indicator ────────────────────────────── */
function StepIndicator({ current, steps }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {steps.map((step, i) => (
        <React.Fragment key={step}>
          <div className="flex flex-col items-center gap-1">
            <motion.div
              animate={{
                background: i < current
                  ? 'linear-gradient(135deg, var(--neon), #22c55e)'
                  : i === current
                    ? 'linear-gradient(135deg, var(--accent), var(--plasma))'
                    : 'var(--border)',
                scale: i === current ? 1.1 : 1,
              }}
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
            >
              {i < current ? <Check size={14} /> : i + 1}
            </motion.div>
            <span className="text-[10px] font-semibold hidden sm:block"
              style={{ color: i <= current ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className="flex-1 h-0.5 mx-2 mb-4 rounded-full overflow-hidden"
              style={{ background: 'var(--border)' }}>
              <motion.div className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, var(--accent), var(--plasma))' }}
                animate={{ width: i < current ? '100%' : '0%' }}
                transition={{ duration: 0.4 }} />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

/* ── Main Register Component ────────────────────── */
export default function Register() {
  const navigate = useNavigate()
  const { register, isLoading } = useAuthStore()

  const [step, setStep] = useState(0)
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [serverErrors, setServerErrors] = useState({})

  const [form, setForm] = useState({
    display_name:     '',
    username:         '',
    email:            '',
    password:         '',
    password_confirm: '',
  })

  const [touched, setTouched] = useState({})

  const usernameStatus = useUsernameCheck(form.username)
  const passwordStrength = getPasswordStrength(form.password)

  const STEPS = ['Identity', 'Contact', 'Security']

  /* ── Validation ──────────────────────────────── */
  const validate = useCallback(() => {
    const errs = {}

    if (step >= 0) {
      if (!form.display_name.trim())
        errs.display_name = 'Display name is required'
      else if (form.display_name.length < 2)
        errs.display_name = 'At least 2 characters'

      if (!form.username.trim())
        errs.username = 'Username is required'
      else if (form.username.length < 3)
        errs.username = 'At least 3 characters'
      else if (!/^[a-z0-9_]+$/.test(form.username))
        errs.username = 'Only lowercase letters, numbers, underscores'
      else if (usernameStatus === 'taken')
        errs.username = 'Username is already taken'
    }

    if (step >= 1) {
      if (!form.email.trim())
        errs.email = 'Email is required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errs.email = 'Enter a valid email address'
    }

    if (step >= 2) {
      if (!form.password)
        errs.password = 'Password is required'
      else if (form.password.length < 8)
        errs.password = 'At least 8 characters required'

      if (!form.password_confirm)
        errs.password_confirm = 'Please confirm your password'
      else if (form.password !== form.password_confirm)
        errs.password_confirm = 'Passwords do not match'
    }

    return errs
  }, [form, step, usernameStatus])

  const errors = validate()

  const canProceed = () => {
    if (step === 0) return !errors.display_name && !errors.username && usernameStatus !== 'checking' && usernameStatus !== 'taken'
    if (step === 1) return !errors.email
    if (step === 2) return !errors.password && !errors.password_confirm && passwordStrength.score >= 2
    return false
  }

  const touch = (field) => setTouched(t => ({ ...t, [field]: true }))

  const visibleError = (field) =>
    (touched[field] || serverErrors[field]) ? (errors[field] || serverErrors[field]) : null

  /* ── Navigation ──────────────────────────────── */
  const nextStep = (e) => {
    e.preventDefault()
    // Touch all fields in current step
    const stepFields = [
      ['display_name', 'username'],
      ['email'],
      ['password', 'password_confirm'],
    ][step]
    stepFields.forEach(f => touch(f))
    if (!canProceed()) return
    if (step < 2) setStep(s => s + 1)
  }

  /* ── Submit ───────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ display_name: true, username: true, email: true, password: true, password_confirm: true })
    if (!canProceed()) return

    setServerErrors({})
    const result = await register({
      display_name:     form.display_name,
      username:         form.username,
      email:            form.email,
      password:         form.password,
      password_confirm: form.password_confirm,
    })

    if (result.success) {
      toast.success('🎉 Account created! Welcome to NexusFlow!')
      navigate('/feed')
    } else {
      const errs = result.error || {}
      if (typeof errs === 'object') {
        setServerErrors(errs)
        // Jump to step with first error
        if (errs.username || errs.display_name) setStep(0)
        else if (errs.email) setStep(1)
        Object.values(errs).flat().forEach(msg => toast.error(msg))
      } else {
        toast.error(errs || 'Registration failed. Please try again.')
      }
    }
  }

  /* ── Username status icon ──────────────────────── */
  const UsernameStatusIcon = () => {
    if (!form.username || form.username.length < 3) return null
    if (usernameStatus === 'checking') return <Loader size={14} className="animate-spin" style={{ color: 'var(--text-secondary)' }} />
    if (usernameStatus === 'available') return <CheckCircle size={14} style={{ color: 'var(--neon)' }} />
    if (usernameStatus === 'taken')     return <XCircle    size={14} style={{ color: 'var(--ember)' }} />
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'var(--void)' }}>
      <div className="mesh-bg" />

      {/* Background orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--neon) 0%, transparent 70%)' }} />

      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--plasma))', boxShadow: '0 0 40px rgba(124,92,252,0.5)' }}>
            <Zap size={24} className="text-white" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Join NexusFlow
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Build your digital presence
          </p>
        </div>

        {/* Card */}
        <div className="glass-strong rounded-3xl p-8 neon-border">
          <StepIndicator current={step} steps={STEPS} />

          <form onSubmit={step === 2 ? handleSubmit : nextStep}>
            <AnimatePresence mode="wait">

              {/* ── Step 0: Identity ─────────────────── */}
              {step === 0 && (
                <motion.div key="step0"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
                  className="space-y-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Who are you?
                    </h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                      Set up your public identity
                    </p>
                  </div>

                  <Field icon={User} label="Display Name" error={visibleError('display_name')}>
                    <input
                      type="text"
                      value={form.display_name}
                      onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))}
                      onBlur={() => touch('display_name')}
                      placeholder="Your full name"
                      className="input-field pl-11 w-full"
                      maxLength={60}
                      style={{ borderColor: visibleError('display_name') ? 'var(--ember)' : '' }}
                    />
                  </Field>

                  <Field icon={null} label="Username" error={visibleError('username')}
                    hint={usernameStatus === 'available' ? '✓ Username available!' : 'Only letters, numbers, underscores'}>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium pointer-events-none"
                        style={{ color: 'var(--text-secondary)' }}>@</span>
                      <input
                        type="text"
                        value={form.username}
                        onChange={e => setForm(f => ({ ...f, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') }))}
                        onBlur={() => touch('username')}
                        placeholder="your_username"
                        className="input-field pl-8 pr-10 w-full"
                        maxLength={30}
                        style={{ borderColor: usernameStatus === 'taken' ? 'var(--ember)' : usernameStatus === 'available' ? 'var(--neon)' : '' }}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <UsernameStatusIcon />
                      </div>
                    </div>
                  </Field>

                  <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="btn-primary w-full py-3.5 text-white font-semibold flex items-center justify-center gap-2"
                    disabled={!canProceed()}>
                    Continue <ArrowRight size={16} />
                  </motion.button>
                </motion.div>
              )}

              {/* ── Step 1: Contact ───────────────────── */}
              {step === 1 && (
                <motion.div key="step1"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
                  className="space-y-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Your contact
                    </h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                      We'll never share your email
                    </p>
                  </div>

                  <Field icon={Mail} label="Email Address" error={visibleError('email')}>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      onBlur={() => touch('email')}
                      placeholder="you@example.com"
                      className="input-field pl-11 w-full"
                      autoComplete="email"
                      style={{ borderColor: visibleError('email') ? 'var(--ember)' : '' }}
                    />
                  </Field>

                  {/* Email preview */}
                  {form.email && !errors.email && (
                    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: 'rgba(57,255,106,0.05)', border: '1px solid rgba(57,255,106,0.2)' }}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                        style={{ background: 'var(--neon)', color: 'var(--void)' }}>
                        {form.email[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {form.display_name || 'Your Name'}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{form.email}</p>
                      </div>
                      <CheckCircle size={14} className="ml-auto" style={{ color: 'var(--neon)' }} />
                    </motion.div>
                  )}

                  <div className="flex gap-3">
                    <motion.button type="button" onClick={() => setStep(0)}
                      whileTap={{ scale: 0.97 }}
                      className="flex-1 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                      style={{ border: '1.5px solid var(--border)', color: 'var(--text-secondary)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <ArrowLeft size={14} /> Back
                    </motion.button>
                    <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className="btn-primary flex-[2] py-3.5 text-white font-semibold flex items-center justify-center gap-2"
                      disabled={!canProceed()}>
                      Continue <ArrowRight size={16} />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* ── Step 2: Security ──────────────────── */}
              {step === 2 && (
                <motion.div key="step2"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
                  className="space-y-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Secure your account
                    </h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                      Choose a strong password
                    </p>
                  </div>

                  {/* Password field */}
                  <Field icon={Lock} label="Password" error={visibleError('password')}>
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      onBlur={() => touch('password')}
                      placeholder="Min. 8 characters"
                      className="input-field pl-11 pr-12 w-full"
                      autoComplete="new-password"
                      style={{ borderColor: visibleError('password') ? 'var(--ember)' : '' }}
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors"
                      style={{ color: 'var(--text-secondary)' }}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </Field>

                  {/* Password strength meter */}
                  {form.password.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                      className="space-y-2 p-3 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          Password strength
                        </span>
                        <span className="text-xs font-bold"
                          style={{ color: passwordStrength.level?.color || 'var(--text-secondary)' }}>
                          {passwordStrength.level?.label}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(i => (
                          <motion.div key={i}
                            animate={{
                              background: i <= passwordStrength.score
                                ? passwordStrength.level?.color
                                : 'var(--border)'
                            }}
                            className="flex-1 h-1.5 rounded-full" />
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {passwordStrength.checks.map((c, i) => (
                          <div key={i} className="flex items-center gap-1">
                            {c.pass
                              ? <CheckCircle size={10} style={{ color: 'var(--neon)' }} />
                              : <XCircle    size={10} style={{ color: 'var(--border)' }} />}
                            <span className="text-[10px]"
                              style={{ color: c.pass ? 'var(--text-secondary)' : 'var(--border)' }}>
                              {c.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Confirm password */}
                  <Field icon={Lock} label="Confirm Password" error={visibleError('password_confirm')}>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={form.password_confirm}
                      onChange={e => setForm(f => ({ ...f, password_confirm: e.target.value }))}
                      onBlur={() => touch('password_confirm')}
                      placeholder="Repeat your password"
                      className="input-field pl-11 pr-12 w-full"
                      autoComplete="new-password"
                      style={{
                        borderColor: visibleError('password_confirm')
                          ? 'var(--ember)'
                          : form.password_confirm && form.password === form.password_confirm
                            ? 'var(--neon)' : ''
                      }}
                    />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors"
                      style={{ color: 'var(--text-secondary)' }}>
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </Field>

                  {/* Terms */}
                  <p className="text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
                    By registering you agree to our{' '}
                    <span className="cursor-pointer" style={{ color: 'var(--accent-glow)' }}>Terms of Service</span>
                    {' '}and{' '}
                    <span className="cursor-pointer" style={{ color: 'var(--accent-glow)' }}>Privacy Policy</span>
                  </p>

                  <div className="flex gap-3">
                    <motion.button type="button" onClick={() => setStep(1)}
                      whileTap={{ scale: 0.97 }}
                      className="flex-1 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                      style={{ border: '1.5px solid var(--border)', color: 'var(--text-secondary)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <ArrowLeft size={14} /> Back
                    </motion.button>
                    <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      disabled={isLoading || !canProceed()}
                      className="btn-primary flex-[2] py-3.5 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
                      {isLoading
                        ? <><Loader size={16} className="animate-spin" /> Creating…</>
                        : <><Zap size={16} /> Create Account</>}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold transition-colors"
              style={{ color: 'var(--accent-glow)' }}
              onMouseEnter={e => e.target.style.color = 'var(--accent)'}
              onMouseLeave={e => e.target.style.color = 'var(--accent-glow)'}>
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}