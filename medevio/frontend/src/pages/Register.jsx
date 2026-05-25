import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Loader } from 'lucide-react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

function Register() {
  const [form, setForm] = useState({
    email: '', username: '', full_name: '', password: '', role: 'user'
  });
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await register(form);
    if (result.success) {
      toast.success('Account created!');
      navigate('/dashboard');
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-surface mesh-bg flex items-center justify-center p-8">
      <div className="w-full max-w-md animate-fade-in">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-teal-500 rounded-xl flex items-center justify-center">
            <Heart className="w-4 h-4 text-white" fill="white" />
          </div>
          <span className="font-display font-bold text-white text-xl">MEDEVIO</span>
        </div>

        <div className="card p-8">
          <h1 className="font-display font-bold text-2xl text-white mb-1">Create Account</h1>
          <p className="text-secondary text-sm mb-6">Join the MEDEVIO healthcare platform</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Username</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  className="input-field"
                  placeholder="johndoe"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Role</label>
                <select
                  value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                  className="input-field"
                >
                  <option value="user">Patient</option>
                  <option value="provider">Provider</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Full Name</label>
              <input
                type="text"
                value={form.full_name}
                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                className="input-field"
                placeholder="John Doe"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field"
                placeholder="you@email.com"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                className="input-field"
                placeholder="Min 6 characters"
                minLength={6}
                required
              />
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              {isLoading && <Loader className="w-4 h-4 animate-spin" />}
              Create Account
            </button>
          </form>

          <p className="text-center text-secondary text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-semibold transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;