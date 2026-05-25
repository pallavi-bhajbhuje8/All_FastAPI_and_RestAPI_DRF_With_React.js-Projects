import React, { useState, useEffect } from 'react';
import {
  Target, Plus, TrendingUp, Award, Flame,
  Footprints, Scale, Droplets, Moon, Heart,
  Edit3, CheckCircle, X
} from 'lucide-react';
import api from '../api';
import { PageLoader } from '../components/LoadingSpinner';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { format, parseISO, differenceInDays } from 'date-fns';

const GOAL_TYPES = [
  { id: 'steps',       label: 'Daily Steps',     icon: Footprints, unit: 'steps',  default: 10000, color: 'brand' },
  { id: 'weight',      label: 'Weight Loss',      icon: Scale,      unit: 'kg',     default: 70,    color: 'teal' },
  { id: 'water',       label: 'Water Intake',     icon: Droplets,   unit: 'glasses',default: 8,     color: 'blue' },
  { id: 'sleep',       label: 'Sleep Hours',      icon: Moon,       unit: 'hours',  default: 8,     color: 'purple' },
  { id: 'heart_rate',  label: 'Resting HR',       icon: Heart,      unit: 'bpm',    default: 60,    color: 'red' },
  { id: 'calories',    label: 'Burn Calories',    icon: Flame,      unit: 'kcal',   default: 500,   color: 'orange' },
];

const COLOR_MAP = {
  brand:  { bg: 'bg-brand-500/15',  text: 'text-brand-400',  bar: 'bg-brand-500',  ring: 'ring-brand-500' },
  teal:   { bg: 'bg-teal-500/15',   text: 'text-teal-400',   bar: 'bg-teal-500',   ring: 'ring-teal-500' },
  blue:   { bg: 'bg-blue-500/15',   text: 'text-blue-400',   bar: 'bg-blue-500',   ring: 'ring-blue-500' },
  purple: { bg: 'bg-purple-500/15', text: 'text-purple-400', bar: 'bg-purple-500', ring: 'ring-purple-500' },
  red:    { bg: 'bg-red-500/15',    text: 'text-red-400',    bar: 'bg-red-500',    ring: 'ring-red-500' },
  orange: { bg: 'bg-orange-500/15', text: 'text-orange-400', bar: 'bg-orange-500', ring: 'ring-orange-500' },
};

function GoalCard({ goal, onUpdate, onComplete }) {
  const [editing, setEditing] = useState(false);
  const [newValue, setNewValue] = useState(goal.current_value);
  const typeInfo = GOAL_TYPES.find(t => t.id === goal.goal_type) || GOAL_TYPES[0];
  const Icon = typeInfo.icon;
  const colors = COLOR_MAP[typeInfo.color] || COLOR_MAP.brand;
  const pct = Math.min(100, goal.progress_pct);
  const daysLeft = goal.deadline ? differenceInDays(parseISO(goal.deadline), new Date()) : null;

  const handleUpdate = async () => {
    await onUpdate(goal.id, parseFloat(newValue));
    setEditing(false);
  };

  return (
    <div className={`card p-5 hover:border-brand-500/30 transition-all ${goal.is_completed ? 'opacity-80' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 ${colors.bg} rounded-2xl flex items-center justify-center`}>
            <Icon className={`w-5 h-5 ${colors.text}`} />
          </div>
          <div>
            <h3 className="font-display font-bold text-white">{typeInfo.label}</h3>
            <p className="text-secondary text-xs">{goal.unit} goal</p>
          </div>
        </div>
        {goal.is_completed && (
          <div className="bg-emerald-500/15 border border-emerald-500/30 rounded-xl p-1.5">
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
        )}
      </div>

      {/* Progress Ring */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative w-16 h-16 flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="26" fill="none" stroke="#252D3E" strokeWidth="6" />
            <motion.circle
              cx="32" cy="32" r="26" fill="none"
              stroke={typeInfo.color === 'brand' ? '#2D6BE4' : typeInfo.color === 'teal' ? '#14b8a6' : '#8b5cf6'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 26}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 26 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 26 * (1 - pct / 100) }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display font-bold text-white text-sm">{pct}%</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-baseline gap-1">
            <span className="font-display font-bold text-2xl text-white">{goal.current_value}</span>
            <span className="text-secondary text-sm">/ {goal.target_value} {goal.unit}</span>
          </div>
          {daysLeft !== null && (
            <p className={`text-xs mt-1 ${daysLeft < 3 ? 'text-red-400' : 'text-muted'}`}>
              {daysLeft > 0 ? `${daysLeft} days left` : daysLeft === 0 ? 'Due today!' : 'Overdue'}
            </p>
          )}
        </div>
      </div>

      {/* Update Progress */}
      {!goal.is_completed && (
        <div className="space-y-2">
          {editing ? (
            <div className="flex gap-2">
              <input
                type="number"
                value={newValue}
                onChange={e => setNewValue(e.target.value)}
                className="input-field text-sm flex-1"
                autoFocus
              />
              <button onClick={handleUpdate} className="px-3 py-2 bg-brand-500 text-white rounded-xl text-sm font-semibold hover:bg-brand-600 transition-all">
                ✓
              </button>
              <button onClick={() => setEditing(false)} className="px-3 py-2 bg-surface-elevated border border-surface-border text-secondary rounded-xl text-sm hover:text-white transition-all">
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="w-full flex items-center justify-center gap-2 py-2 bg-surface-elevated border border-surface-border rounded-xl text-sm text-secondary hover:text-white hover:border-brand-500/50 transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" /> Update Progress
            </button>
          )}
        </div>
      )}

      {goal.is_completed && (
        <div className="flex items-center gap-2 p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span className="text-sm text-emerald-400 font-semibold">Goal Achieved! 🎉</span>
        </div>
      )}

      {goal.notes && <p className="text-xs text-muted mt-3 border-t border-surface-border pt-3">{goal.notes}</p>}
    </div>
  );
}

function CreateGoalModal({ onClose, onSaved }) {
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ target_value: '', deadline: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!selected || !form.target_value) { toast.error('Select a goal type and set target'); return; }
    setSaving(true);
    try {
      await api.post('/advanced/health-goals', {
        goal_type: selected.id,
        target_value: parseFloat(form.target_value),
        unit: selected.unit,
        deadline: form.deadline || null,
        notes: form.notes || null
      });
      toast.success('Goal created!');
      onSaved();
      onClose();
    } catch { toast.error('Failed to create goal'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-surface-border">
          <h3 className="font-display font-bold text-white text-lg">Set a Health Goal</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-muted hover:text-white" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-2">Goal Type</label>
            <div className="grid grid-cols-3 gap-2">
              {GOAL_TYPES.map(g => {
                const Icon = g.icon;
                const colors = COLOR_MAP[g.color];
                return (
                  <button
                    key={g.id}
                    onClick={() => { setSelected(g); setForm(p => ({ ...p, target_value: String(g.default) })); }}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      selected?.id === g.id
                        ? `${colors.bg} border-current ${colors.text}`
                        : 'bg-surface-elevated border-surface-border text-secondary hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5 mx-auto mb-1" />
                    <p className="text-xs font-medium truncate">{g.label}</p>
                  </button>
                );
              })}
            </div>
          </div>
          {selected && (
            <>
              <div>
                <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1">
                  Target ({selected.unit})
                </label>
                <input type="number" value={form.target_value} onChange={e => setForm(p => ({ ...p, target_value: e.target.value }))} className="input-field text-sm" />
              </div>
              <div>
                <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1">Deadline (optional)</label>
                <input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} className="input-field text-sm" />
              </div>
              <div>
                <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1">Notes</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2} className="input-field text-sm resize-none" placeholder="Why is this goal important to you?" />
              </div>
            </>
          )}
        </div>
        <div className="flex gap-3 p-5 border-t border-surface-border">
          <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving || !selected} className="btn-primary flex-1 disabled:opacity-40">
            {saving ? 'Creating...' : 'Create Goal'}
          </button>
        </div>
      </div>
    </div>
  );
}

function HealthGoals() {
  const [goals, setGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchData = () => {
    api.get('/advanced/health-goals').then(r => setGoals(r.data)).finally(() => setIsLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleUpdate = async (id, value) => {
    try {
      const res = await api.put(`/advanced/health-goals/${id}/progress?current_value=${value}`);
      toast.success(res.data.completed ? '🏆 Goal completed!' : 'Progress updated!');
      fetchData();
    } catch { toast.error('Update failed'); }
  };

  const completed = goals.filter(g => g.is_completed).length;
  const avgProgress = goals.length ? Math.round(goals.reduce((s, g) => s + g.progress_pct, 0) / goals.length) : 0;

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Health Goals</h2>
          <p className="text-secondary text-sm mt-0.5">Track your wellness journey</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> New Goal
        </button>
      </div>

      {/* Overview Banner */}
      {goals.length > 0 && (
        <div className="card p-5 bg-gradient-to-r from-brand-600/15 to-teal-500/10 border-brand-500/20">
          <div className="grid grid-cols-3 gap-6">
            {[
              { label: 'Active Goals', value: goals.length - completed, icon: Target, color: 'text-brand-400' },
              { label: 'Completed', value: completed, icon: Award, color: 'text-emerald-400' },
              { label: 'Avg Progress', value: `${avgProgress}%`, icon: TrendingUp, color: 'text-teal-400' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="text-center">
                <Icon className={`w-5 h-5 mx-auto mb-1 ${color}`} />
                <div className="font-display font-bold text-white text-2xl">{value}</div>
                <p className="text-secondary text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {goals.length === 0 ? (
        <div className="card py-20 text-center">
          <Target className="w-12 h-12 text-muted mx-auto mb-4" />
          <h3 className="font-semibold text-white mb-2">No goals set yet</h3>
          <p className="text-secondary text-sm mb-4">Start your wellness journey by setting your first health goal</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">Set First Goal</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((goal, i) => (
            <div key={goal.id} className="animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
              <GoalCard goal={goal} onUpdate={handleUpdate} />
            </div>
          ))}
        </div>
      )}

      {showModal && <CreateGoalModal onClose={() => setShowModal(false)} onSaved={fetchData} />}
    </div>
  );
}

export default HealthGoals;