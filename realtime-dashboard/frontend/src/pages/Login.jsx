import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Zap, Eye, EyeOff, ArrowRight } from 'lucide-react';
import axios from 'axios';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  // ── Validate before sending ───────────────────────────
  const validate = () => {
    if (mode === 'register' && !form.name.trim()) {
      return 'Please enter your full name';
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      return 'Please enter a valid email address';
    }
    if (!form.password || form.password.length < 6) {
      return 'Password must be at least 6 characters';
    }
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation first
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email.trim(), form.password);
      } else {
        await register(form.name.trim(), form.email.trim(), form.password);
      }
      navigate('/');
    } catch (err) {
      console.error('Auth error:', err);

      // ── Extract meaningful error message ─────────────
      let msg = 'Something went wrong. Please try again.';

      if (!err.response) {
        // Network error — backend not running
        msg = '❌ Cannot connect to server. Is the backend running on port 8000?';
      } else {
        const status = err.response?.status;
        const detail = err.response?.data?.detail;

        if (typeof detail === 'string') {
          msg = detail;
        } else if (Array.isArray(detail)) {
          // Pydantic validation errors
          msg = detail.map(d => d.msg || d.message || JSON.stringify(d)).join(', ');
        } else if (status === 400) {
          msg = 'Email already registered. Try logging in.';
        } else if (status === 401) {
          msg = 'Invalid email or password.';
        } else if (status === 422) {
          msg = 'Please check your input and try again.';
          console.error('Validation error:', err.response?.data);
        } else if (status === 500) {
          msg = `Server error: ${detail || 'Check backend logs'}`;
        }
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="noise-overlay" />

      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '3s' }} />
      </div>

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-500 flex items-center justify-center
                          shadow-2xl shadow-brand-500/40 mx-auto mb-4 animate-glow">
            <Zap className="w-7 h-7 text-white" fill="currentColor" />
          </div>
          <h1 className="font-display font-bold text-white text-3xl">Nexus</h1>
          <p className="text-slate-500 font-body text-sm mt-1">
            Real-time market intelligence platform
          </p>
        </div>

        {/* Card */}
        <div className="card border border-white/[0.08]">
          {/* Tabs */}
          <div className="flex mb-6 glass rounded-xl p-1">
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-display font-semibold
                            transition-all duration-200 capitalize
                            ${mode === m
                              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                              : 'text-slate-500 hover:text-slate-300'}`}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {/* Name field — only for register */}
            {mode === 'register' && (
              <div>
                <label className="text-xs text-slate-400 font-body mb-1.5 block">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={set('name')}
                  placeholder="John Doe"
                  className="input-field"
                  autoComplete="name"
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label className="text-xs text-slate-400 font-body mb-1.5 block">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                value={form.email}
                onChange={set('email')}
                type="email"
                placeholder="you@example.com"
                className="input-field"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs text-slate-400 font-body mb-1.5 block">
                Password <span className="text-red-400">*</span>
                <span className="text-slate-600 ml-1">(min. 6 characters)</span>
              </label>
              <div className="relative">
                <input
                  value={form.password}
                  onChange={set('password')}
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-field pr-10"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2
                             text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3
                              text-red-400 text-sm font-body flex items-start gap-2">
                <span className="text-red-400 shrink-0 mt-0.5">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white
                                  rounded-full animate-spin" />
                  <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Switch mode */}
          <p className="text-center text-slate-600 text-xs font-body mt-4">
            {mode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="text-brand-400 hover:text-brand-300 underline transition-colors"
            >
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[
            { label: 'Live Assets', value: '8+' },
            { label: 'Real-time', value: 'WS' },
            { label: 'Uptime', value: '99.9%' },
          ].map(s => (
            <div key={s.label} className="card text-center py-3">
              <p className="font-display font-bold text-brand-400 text-lg">{s.value}</p>
              <p className="text-slate-600 text-xs font-body">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}