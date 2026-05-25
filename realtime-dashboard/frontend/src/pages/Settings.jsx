import { useState } from 'react';
import { useAuth }  from '../hooks/useAuth';
import { usersAPI } from '../services/api';
import { useNotifications } from '../hooks/useNotifications';
import Header from '../components/layout/Header';
import { User, Bell, Palette, Shield, Save, Camera } from 'lucide-react';
import clsx from 'clsx';

const TABS = [
  { id: 'profile',  label: 'Profile',       icon: User    },
  { id: 'notifs',   label: 'Notifications',  icon: Bell    },
  { id: 'appearance',label:'Appearance',    icon: Palette  },
  { id: 'security', label: 'Security',       icon: Shield  },
];

const CURRENCIES = ['USD','EUR','GBP','JPY','BTC','ETH'];
const AVATARS    = Array.from({ length: 12 }, (_, i) => `https://i.pravatar.cc/150?img=${i + 1}`);

export default function Settings() {
  const { user }     = useAuth();
  const { addToast } = useNotifications();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name:          user?.name || '',
    bio:           user?.bio  || '',
    currency:      user?.currency || 'USD',
    sound_enabled: user?.sound_enabled !== false,
    avatar:        user?.avatar || '',
    theme:         user?.theme || 'dark',
  });

  const set = (k) => (e) => setForm(p => ({
    ...p, [k]: e.target?.type === 'checkbox' ? e.target.checked : e.target.value
  }));

  const save = async () => {
    setSaving(true);
    try {
      await usersAPI.updateProfile(form);
      addToast({ title: 'Settings saved', message: 'Your profile has been updated', notif_type: 'success' });
    } catch {
      addToast({ title: 'Save failed', message: 'Please try again', notif_type: 'error' });
    }
    setSaving(false);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Settings" subtitle="Manage your account and preferences" wsStatus={true} />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Sidebar tabs */}
            <div className="col-span-3">
              <div className="card py-3">
                {TABS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={clsx(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm',
                      'font-body transition-all mb-1',
                      tab === t.id
                        ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                        : 'text-slate-500 hover:text-white hover:bg-white/[0.04]'
                    )}
                  >
                    <t.icon className="w-4 h-4" />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="col-span-9">
              {tab === 'profile' && (
                <div className="card space-y-6">
                  <h2 className="font-display font-bold text-white text-lg">Profile</h2>

                  {/* Avatar picker */}
                  <div>
                    <p className="text-sm text-slate-400 font-body mb-3">Avatar</p>
                    <div className="flex items-center gap-4 mb-3">
                      <img src={form.avatar || user?.avatar} alt="Current"
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-500/30" />
                      <div>
                        <p className="text-white text-sm font-display font-semibold">{form.name}</p>
                        <p className="text-slate-500 text-xs font-body">{user?.email}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-6 gap-2">
                      {AVATARS.map(url => (
                        <button
                          key={url}
                          onClick={() => setForm(p => ({...p, avatar: url}))}
                          className={clsx(
                            'rounded-xl overflow-hidden border-2 transition-all',
                            form.avatar === url ? 'border-brand-500 scale-105' : 'border-transparent hover:border-white/20'
                          )}
                        >
                          <img src={url} alt="avatar" className="w-full aspect-square object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-body mb-1.5 block">Full Name</label>
                    <input value={form.name} onChange={set('name')} className="input-field" />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-body mb-1.5 block">Bio</label>
                    <textarea value={form.bio} onChange={set('bio')}
                      rows={3} placeholder="Tell us about yourself..."
                      className="input-field resize-none" />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-body mb-1.5 block">Default Currency</label>
                    <select value={form.currency} onChange={set('currency')} className="input-field">
                      {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <button onClick={save} disabled={saving} className="btn-primary">
                    {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                  </button>
                </div>
              )}

              {tab === 'notifs' && (
                <div className="card space-y-4">
                  <h2 className="font-display font-bold text-white text-lg">Notifications</h2>
                  {[
                    { key: 'sound_enabled', label: 'Sound Notifications', desc: 'Play audio when alerts trigger' },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-4 glass-md rounded-xl">
                      <div>
                        <p className="text-white text-sm font-display font-semibold">{item.label}</p>
                        <p className="text-slate-500 text-xs font-body mt-0.5">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => setForm(p => ({...p, [item.key]: !p[item.key]}))}
                        className={clsx(
                          'w-12 h-6 rounded-full border transition-all relative',
                          form[item.key] ? 'bg-brand-500 border-brand-500' : 'bg-white/[0.06] border-white/10'
                        )}
                      >
                        <div className={clsx(
                          'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all',
                          form[item.key] ? 'left-6' : 'left-0.5'
                        )} />
                      </button>
                    </div>
                  ))}
                  <button onClick={save} disabled={saving} className="btn-primary">
                    <Save className="w-4 h-4" /> Save
                  </button>
                </div>
              )}

              {tab === 'appearance' && (
                <div className="card space-y-6">
                  <h2 className="font-display font-bold text-white text-lg">Appearance</h2>
                  <div>
                    <p className="text-sm text-slate-400 font-body mb-3">Theme</p>
                    <div className="grid grid-cols-2 gap-3">
                      {['dark', 'light'].map(t => (
                        <button
                          key={t}
                          onClick={() => setForm(p => ({...p, theme: t}))}
                          className={clsx(
                            'p-4 rounded-xl border text-sm font-display font-semibold capitalize',
                            'transition-all',
                            form.theme === t
                              ? 'border-brand-500/50 bg-brand-500/10 text-brand-400'
                              : 'border-white/[0.06] text-slate-400 hover:border-white/10'
                          )}
                        >
                          {t === 'dark' ? '🌙' : '☀️'} {t} Mode
                        </button>
                      ))}
                    </div>
                  </div>
                  <button onClick={save} disabled={saving} className="btn-primary">
                    <Save className="w-4 h-4" /> Save
                  </button>
                </div>
              )}

              {tab === 'security' && (
                <div className="card space-y-6">
                  <h2 className="font-display font-bold text-white text-lg">Security</h2>
                  <div className="glass-md rounded-xl p-4 border border-brand-500/20">
                    <div className="flex items-center gap-3">
                      <Shield className="w-5 h-5 text-brand-400" />
                      <div>
                        <p className="text-white font-display font-semibold text-sm">Account Protected</p>
                        <p className="text-slate-500 text-xs font-body">JWT authentication active · Token expires in 24h</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-body">
                      Your session is secured with bcrypt password hashing and JWT tokens.
                      Log out and back in to refresh your session.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}