import React, { useState } from 'react';
import { User, Bell, Shield, Palette, Upload, Check, Loader } from 'lucide-react';
import useAuthStore from '../store/authStore';
import api from '../api';
import toast from 'react-hot-toast';

function Settings() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [uploading, setUploading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      await api.post('/users/upload-avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Avatar updated!');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const notifSettings = [
    { id: 'booking_confirmed', label: 'Booking Confirmed', desc: 'When an appointment is confirmed', checked: true },
    { id: 'booking_cancelled', label: 'Booking Cancelled', desc: 'When an appointment is cancelled', checked: true },
    { id: 'reminders', label: 'Appointment Reminders', desc: '24 hours before appointment', checked: false },
    { id: 'messages', label: 'New Messages', desc: 'When you receive a new message', checked: true },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Tabs */}
      <div className="flex gap-1 bg-surface-card border border-surface-border rounded-xl p-1 w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-brand-500 text-white shadow-glow'
                : 'text-secondary hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card p-6 space-y-6 animate-fade-in">
          <div>
            <h3 className="font-display font-bold text-white text-lg mb-1">Profile Information</h3>
            <p className="text-secondary text-sm">Update your personal details</p>
          </div>

          {/* Avatar */}
          <div className="flex items-center gap-5">
            <div className="relative group">
              <div className="w-20 h-20 bg-gradient-to-br from-brand-500 to-teal-500 rounded-2xl flex items-center justify-center text-2xl font-bold text-white">
                {user?.full_name?.charAt(0)}
              </div>
              <label className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all">
                {uploading ? <Loader className="w-5 h-5 text-white animate-spin" /> : <Upload className="w-5 h-5 text-white" />}
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>
            <div>
              <p className="font-semibold text-white">{user?.full_name}</p>
              <p className="text-secondary text-sm">{user?.email}</p>
              <span className="badge bg-brand-500/15 text-brand-400 mt-1">{user?.role}</span>
            </div>
          </div>

          {/* Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Full Name</label>
              <input
                type="text"
                value={profileForm.full_name}
                onChange={e => setProfileForm(f => ({ ...f, full_name: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Email</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Username</label>
              <input type="text" value={user?.username || ''} readOnly className="input-field opacity-50 cursor-not-allowed" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Role</label>
              <input type="text" value={user?.role || ''} readOnly className="input-field opacity-50 cursor-not-allowed capitalize" />
            </div>
          </div>
          <button className="btn-primary">Save Changes</button>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="card p-6 space-y-4 animate-fade-in">
          <div>
            <h3 className="font-display font-bold text-white text-lg mb-1">Notification Preferences</h3>
            <p className="text-secondary text-sm">Choose what notifications to receive</p>
          </div>
          {notifSettings.map(({ id, label, desc, checked }) => (
            <div key={id} className="flex items-center justify-between p-4 bg-surface-elevated rounded-xl border border-surface-border">
              <div>
                <p className="text-sm font-semibold text-white">{label}</p>
                <p className="text-xs text-muted mt-0.5">{desc}</p>
              </div>
              <button className={`w-12 h-6 rounded-full relative transition-all ${checked ? 'bg-brand-500' : 'bg-surface-border'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${checked ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="card p-6 space-y-5 animate-fade-in">
          <div>
            <h3 className="font-display font-bold text-white text-lg mb-1">Security Settings</h3>
            <p className="text-secondary text-sm">Manage your account security</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Current Password</label>
              <input type="password" placeholder="••••••••" className="input-field" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">New Password</label>
              <input type="password" placeholder="Min 8 characters" className="input-field" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Confirm Password</label>
              <input type="password" placeholder="Repeat new password" className="input-field" />
            </div>
          </div>
          <button className="btn-primary">Update Password</button>

          <div className="mt-6 p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
            <h4 className="text-sm font-semibold text-red-400 mb-1">Danger Zone</h4>
            <p className="text-xs text-muted mb-3">Once deleted, this action cannot be undone</p>
            <button className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-semibold rounded-xl hover:bg-red-500/20 transition-all">
              Delete Account
            </button>
          </div>
        </div>
      )}

      {/* Appearance Tab */}
      {activeTab === 'appearance' && (
        <div className="card p-6 space-y-5 animate-fade-in">
          <div>
            <h3 className="font-display font-bold text-white text-lg mb-1">Appearance</h3>
            <p className="text-secondary text-sm">Customize your interface</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['Dark', 'Light', 'Auto'].map(theme => (
              <button
                key={theme}
                className={`p-4 rounded-xl border text-sm font-semibold transition-all ${
                  theme === 'Dark'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                    : 'border-surface-border text-secondary hover:border-brand-500/40'
                }`}
              >
                {theme === 'Dark' && <Check className="w-3 h-3 inline mr-1.5" />}
                {theme} Mode
              </button>
            ))}
          </div>
          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-3">Accent Color</label>
            <div className="flex gap-3">
              {['#2D6BE4', '#14b8a6', '#f59e0b', '#8b5cf6', '#ef4444'].map(color => (
                <button
                  key={color}
                  className="w-8 h-8 rounded-full border-2 border-surface-border hover:border-white transition-all"
                  style={{ background: color }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;