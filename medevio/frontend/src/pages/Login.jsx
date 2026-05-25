import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Mail, Lock, Eye, EyeOff, Loader, Activity } from 'lucide-react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) {
      toast.success('Welcome back!');
      navigate('/dashboard');
    } else {
      toast.error(result.error);
    }
  };

  const fillDemo = (role) => {
    const credentials = {
      admin: { email: 'admin@medevio.com', password: 'admin123' },
      provider: { email: 'dr.smith@medevio.com', password: 'doctor123' },
      patient: { email: 'patient@medevio.com', password: 'patient123' },
    };
    setForm(credentials[role]);
  };

  return (
    <div className="min-h-screen bg-surface mesh-bg flex">
      {/* Left Panel */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-brand-600 to-brand-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full border border-white/30"
              style={{
                width: `${150 + i * 80}px`,
                height: `${150 + i * 80}px`,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                animationDelay: `${i * 0.5}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" fill="white" />
            </div>
            <span className="font-display font-bold text-white text-2xl">MEDEVIO</span>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="font-display font-bold text-white text-4xl leading-tight">
              Healthcare at<br />your fingertips
            </h2>
            <p className="text-blue-200 mt-4 text-base leading-relaxed">
              Book appointments, consult with specialists, and manage your health journey — all in one place.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { val: '500+', label: 'Providers' },
              { val: '50k+', label: 'Patients' },
              { val: '99%', label: 'Satisfaction' },
            ].map(({ val, label }) => (
              <div key={label} className="bg-white/10 rounded-2xl p-4 text-center backdrop-blur-sm">
                <div className="font-display font-bold text-white text-2xl">{val}</div>
                <div className="text-blue-200 text-xs mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <Activity className="w-5 h-5 text-blue-300 animate-pulse-slow" />
          <span className="text-blue-200 text-sm">Real-time health monitoring active</span>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-teal-500 rounded-xl flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="font-display font-bold text-white text-xl">MEDEVIO</span>
          </div>

          <h1 className="font-display font-bold text-3xl text-white mb-2">Sign in</h1>
          <p className="text-secondary mb-8">Access your healthcare dashboard</p>

          {/* Demo credentials */}
          <div className="card p-4 mb-6">
            <p className="text-xs text-secondary mb-3 font-semibold uppercase tracking-wider">Quick Demo Access</p>
            <div className="grid grid-cols-3 gap-2">
              {['admin', 'provider', 'patient'].map(role => (
                <button
                  key={role}
                  onClick={() => fillDemo(role)}
                  className="py-2 px-3 text-xs font-semibold capitalize rounded-lg bg-surface-elevated border border-surface-border hover:border-brand-500/50 text-secondary hover:text-white transition-all"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="your@email.com"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="input-field pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              {isLoading && <Loader className="w-4 h-4 animate-spin" />}
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-secondary text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-400 hover:text-brand-300 font-semibold transition-colors">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;