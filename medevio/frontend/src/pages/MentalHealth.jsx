import React, { useState, useEffect } from 'react';
import {
  Brain, Heart, Zap, Moon, Plus, TrendingUp,
  TrendingDown, Minus, SmilePlus, Frown, Smile,
  Meh, AlertCircle, Sparkles
} from 'lucide-react';
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, RadarChart,
  Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import api from '../api';
import { PageLoader } from '../components/LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const MOOD_EMOJIS = [
  { score: 1, emoji: '😭', label: 'Terrible' },
  { score: 3, emoji: '😢', label: 'Bad' },
  { score: 5, emoji: '😐', label: 'Okay' },
  { score: 7, emoji: '😊', label: 'Good' },
  { score: 9, emoji: '😄', label: 'Great' },
  { score: 10, emoji: '🤩', label: 'Amazing' },
];

const TRIGGER_OPTIONS = [
  'Work stress', 'Family', 'Sleep issues', 'Physical pain',
  'Social anxiety', 'Financial worry', 'Health concerns',
  'Relationship', 'Positive news', 'Exercise', 'Good food', 'Achievement'
];

function MoodSlider({ label, icon: Icon, color, value, onChange }) {
  const colors = {
    brand: { track: 'bg-brand-500', text: 'text-brand-400' },
    teal:  { track: 'bg-teal-500',  text: 'text-teal-400' },
    red:   { track: 'bg-red-500',   text: 'text-red-400' },
    purple:{ track: 'bg-purple-500',text: 'text-purple-400' },
  };
  const c = colors[color] || colors.brand;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${c.text}`} />
          <span className="text-sm font-medium text-secondary">{label}</span>
        </div>
        <span className={`font-display font-bold text-lg text-white`}>{value}<span className="text-secondary text-sm">/10</span></span>
      </div>
      <div className="relative">
        <div className="h-2 bg-surface-elevated rounded-full overflow-hidden">
          <div className={`h-full ${c.track} rounded-full transition-all`} style={{ width: `${value * 10}%` }} />
        </div>
        <input
          type="range" min="1" max="10" value={value}
          onChange={e => onChange(parseInt(e.target.value))}
          className="absolute inset-0 opacity-0 cursor-pointer w-full"
        />
      </div>
    </div>
  );
}

function LogMoodPanel({ onSaved }) {
  const [mood, setMood] = useState(7);
  const [energy, setEnergy] = useState(6);
  const [anxiety, setAnxiety] = useState(3);
  const [sleep, setSleep] = useState(7);
  const [notes, setNotes] = useState('');
  const [triggers, setTriggers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);

  const toggleTrigger = t => setTriggers(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);
  const wellness = ((mood + energy + sleep + (10 - anxiety)) / 4).toFixed(1);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/ultra/mood-entry', { mood_score: mood, energy_level: energy, anxiety_level: anxiety, sleep_quality: sleep, notes, triggers });
      toast.success(`Mood logged! Wellness: ${wellness}/10`);
      onSaved();
      setStep(1);
    } catch { toast.error('Failed to log mood'); }
    finally { setSaving(false); }
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display font-bold text-white text-lg">How are you feeling?</h3>
        <div className="flex gap-1">
          {[1, 2, 3].map(s => (
            <div key={s} className={`w-2 h-2 rounded-full transition-all ${step >= s ? 'bg-brand-500' : 'bg-surface-border'}`} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {/* Mood emoji selector */}
            <div className="grid grid-cols-6 gap-2 mb-6">
              {MOOD_EMOJIS.map(({ score, emoji, label }) => (
                <button
                  key={score}
                  onClick={() => setMood(score)}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1 border transition-all ${
                    mood === score
                      ? 'bg-brand-500/15 border-brand-500/40 scale-110'
                      : 'bg-surface-elevated border-surface-border hover:border-brand-500/30'
                  }`}
                >
                  <span className="text-2xl">{emoji}</span>
                  <span className="text-xs text-secondary">{label}</span>
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <MoodSlider label="Energy" icon={Zap} color="brand" value={energy} onChange={setEnergy} />
              <MoodSlider label="Anxiety" icon={Brain} color="red" value={anxiety} onChange={setAnxiety} />
              <MoodSlider label="Sleep Quality" icon={Moon} color="purple" value={sleep} onChange={setSleep} />
            </div>

            <button onClick={() => setStep(2)} className="btn-primary w-full mt-5">Next →</button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <p className="text-secondary text-sm mb-3">What's affecting your mood today?</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {TRIGGER_OPTIONS.map(t => (
                <button
                  key={t}
                  onClick={() => toggleTrigger(t)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                    triggers.includes(t)
                      ? 'bg-brand-500/15 border-brand-500/40 text-brand-400'
                      : 'bg-surface-elevated border-surface-border text-secondary hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any additional notes... (optional)"
              rows={3}
              className="input-field text-sm resize-none mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-ghost flex-1">← Back</button>
              <button onClick={() => setStep(3)} className="btn-primary flex-1">Next →</button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="text-center py-4 mb-4">
              <div className="text-6xl mb-2">{MOOD_EMOJIS.find(m => m.score <= mood)?.emoji || '😊'}</div>
              <div className="font-display font-bold text-3xl text-white">{wellness}<span className="text-secondary text-xl">/10</span></div>
              <p className="text-secondary text-sm mt-1">Your wellness score</p>
            </div>

            {/* Radar preview */}
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={[
                  { subject: 'Mood', value: mood },
                  { subject: 'Energy', value: energy },
                  { subject: 'Sleep', value: sleep },
                  { subject: 'Calm', value: 10 - anxiety },
                ]}>
                  <PolarGrid stroke="#252D3E" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                  <Radar dataKey="value" stroke="#2D6BE4" fill="#2D6BE4" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(2)} className="btn-ghost flex-1">← Back</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : '✓ Save Entry'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MentalHealth() {
  const [history, setHistory] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [days, setDays] = useState(30);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/ultra/mood-history?days=${days}`);
      setHistory(res.data);
    } catch { console.error('Failed to fetch mood history'); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchData(); }, [days]);

  const trendIcon = history?.trend === 'improving'
    ? <TrendingUp className="w-4 h-4 text-emerald-400" />
    : history?.trend === 'declining'
    ? <TrendingDown className="w-4 h-4 text-red-400" />
    : <Minus className="w-4 h-4 text-yellow-400" />;

  const trendColor = history?.trend === 'improving' ? 'text-emerald-400' : history?.trend === 'declining' ? 'text-red-400' : 'text-yellow-400';
  const wellnessColor = (history?.average_wellness || 0) >= 7 ? '#10b981' : (history?.average_wellness || 0) >= 5 ? '#f59e0b' : '#ef4444';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Mental Health Tracker</h2>
          <p className="text-secondary text-sm mt-0.5">Monitor your emotional wellbeing over time</p>
        </div>
        <div className="flex gap-1 bg-surface-card border border-surface-border rounded-xl p-1">
          {[7, 30, 90].map(d => (
            <button key={d} onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${days === d ? 'bg-brand-500 text-white' : 'text-secondary hover:text-white'}`}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Log Panel */}
        <div className="lg:col-span-1">
          <LogMoodPanel onSaved={fetchData} />
        </div>

        {/* Stats + Charts */}
        <div className="lg:col-span-2 space-y-4">
          {/* Summary Cards */}
          {history && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Avg Wellness', value: history.average_wellness, icon: Heart, color: 'text-brand-400 bg-brand-500/15' },
                { label: 'Entries', value: history.total_entries, icon: Brain, color: 'text-teal-400 bg-teal-500/15' },
                { label: 'Trend', value: history.trend, icon: TrendingUp, color: `${trendColor} bg-surface-elevated` },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-white text-lg capitalize">{value}</div>
                    <div className="text-secondary text-xs">{label}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Wellness Chart */}
          <div className="card p-5">
            <h4 className="font-display font-bold text-white mb-4">Wellness Over Time</h4>
            {isLoading ? (
              <div className="h-48 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : history?.entries?.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={history.entries}>
                  <defs>
                    <linearGradient id="wellnessGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={wellnessColor} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={wellnessColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252D3E" />
                  <XAxis dataKey="date" stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                  <YAxis domain={[0, 10]} stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#161B27', border: '1px solid #252D3E', borderRadius: '12px' }} />
                  <Area type="monotone" dataKey="wellness" name="Wellness" stroke={wellnessColor} fill="url(#wellnessGrad)" strokeWidth={2.5} dot={{ fill: wellnessColor, r: 3 }} />
                  <Line type="monotone" dataKey="mood" name="Mood" stroke="#2D6BE4" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
                  <Line type="monotone" dataKey="energy" name="Energy" stroke="#14b8a6" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-secondary">
                <Brain className="w-10 h-10 text-muted mb-3" />
                <p className="text-sm">Log your first mood entry to see trends</p>
              </div>
            )}
          </div>

          {/* Recent Entries */}
          {history?.entries?.length > 0 && (
            <div className="card p-5">
              <h4 className="font-display font-bold text-white mb-3">Recent Entries</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {[...history.entries].reverse().slice(0, 8).map((e, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-surface-elevated rounded-xl">
                    <div className="text-xl">{MOOD_EMOJIS.find(m => m.score <= e.mood)?.emoji || '😊'}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">{e.date}</span>
                        <span className="text-xs text-secondary">Wellness: {e.wellness}/10</span>
                      </div>
                      {e.triggers?.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {e.triggers.slice(0, 3).map(t => (
                            <span key={t} className="text-xs bg-surface-card border border-surface-border text-muted px-1.5 py-0.5 rounded">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-secondary">Mood {e.mood}/10</div>
                      <div className="text-xs text-muted">Energy {e.energy}/10</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MentalHealth;