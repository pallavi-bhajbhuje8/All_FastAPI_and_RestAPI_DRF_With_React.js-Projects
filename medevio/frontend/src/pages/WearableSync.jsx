import React, { useState, useEffect } from 'react';
import {
  Watch, Footprints, Flame, Heart, Moon, Wind,
  Trophy, RefreshCw, TrendingUp, Zap, Activity
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../api';
import { motion } from 'framer-motion';

const DEVICES = [
  { id: 'fitbit', name: 'Fitbit', icon: '⌚', color: 'text-teal-400 bg-teal-500/15' },
  { id: 'apple_watch', name: 'Apple Watch', icon: '🍎', color: 'text-gray-400 bg-gray-500/15' },
  { id: 'garmin', name: 'Garmin', icon: '🏃', color: 'text-blue-400 bg-blue-500/15' },
  { id: 'samsung', name: 'Galaxy Watch', icon: '💠', color: 'text-brand-400 bg-brand-500/15' },
];

function RingProgress({ value, max, color, size = 80, strokeWidth = 8, children }) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, value / max);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#252D3E" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ * (1 - pct) }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center rotate-90">
        {children}
      </div>
    </div>
  );
}

function WearableSync() {
  const [data, setData] = useState(null);
  const [device, setDevice] = useState('fitbit');
  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  const sync = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/ultra/wearable-sync?device_type=${device}`);
      setData(res.data);
      setLastSync(new Date());
    } catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { sync(); }, [device]);

  const metrics = data ? [
    { label: 'Steps',      value: data.today.steps,           max: data.today.goal_steps, unit: 'steps', icon: Footprints, color: '#2D6BE4', pct: data.today.steps_pct },
    { label: 'Calories',   value: data.today.calories_burned,  max: 600,                  unit: 'kcal',  icon: Flame,      color: '#f97316', pct: Math.round(data.today.calories_burned/6) },
    { label: 'Heart Rate', value: data.today.avg_heart_rate,   max: 100,                  unit: 'bpm',   icon: Heart,      color: '#ef4444', pct: data.today.avg_heart_rate },
    { label: 'Active Min', value: data.today.active_minutes,   max: 60,                   unit: 'min',   icon: Zap,        color: '#10b981', pct: Math.round(data.today.active_minutes/0.6) },
  ] : [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Wearable Device Sync</h2>
          <p className="text-secondary text-sm mt-0.5">
            {lastSync ? `Last synced: ${lastSync.toLocaleTimeString()}` : 'Not synced yet'}
          </p>
        </div>
        <button onClick={sync} disabled={isLoading} className="btn-primary flex items-center gap-2 text-sm">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      {/* Device Selector */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {DEVICES.map(d => (
          <button
            key={d.id}
            onClick={() => setDevice(d.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold whitespace-nowrap transition-all flex-shrink-0 ${
              device === d.id
                ? 'bg-brand-500/15 border-brand-500/40 text-brand-400'
                : 'bg-surface-elevated border-surface-border text-secondary hover:text-white'
            }`}
          >
            <span>{d.icon}</span>
            {d.name}
          </button>
        ))}
      </div>

      {isLoading && !data && (
        <div className="card h-64 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-secondary text-sm">Syncing from {DEVICES.find(d => d.id === device)?.name}...</p>
        </div>
      )}

      {data && (
        <>
          {/* Activity Rings */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-white mb-5">Today's Activity</h3>
            <div className="flex items-center justify-around flex-wrap gap-6">
              {metrics.map(({ label, value, max, unit, icon: Icon, color, pct }) => (
                <div key={label} className="flex flex-col items-center gap-2">
                  <RingProgress value={value} max={max} color={color} size={90} strokeWidth={9}>
                    <Icon className="w-5 h-5" style={{ color }} />
                  </RingProgress>
                  <div className="text-center">
                    <div className="font-display font-bold text-white text-lg">
                      {value.toLocaleString()}
                    </div>
                    <div className="text-xs text-secondary">{unit}</div>
                    <div className="text-xs text-muted">{label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Distance', value: `${data.today.distance_km} km`, icon: '🗺️' },
              { label: 'Sleep', value: `${data.today.sleep_hours}h`, icon: '😴' },
              { label: 'Floors', value: data.today.floors_climbed, icon: '🏢' },
              { label: 'SpO2', value: `${data.today.oxygen_saturation}%`, icon: '💨' },
            ].map(({ label, value, icon }) => (
              <div key={label} className="card p-4 flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <div>
                  <div className="font-display font-bold text-white text-lg">{value}</div>
                  <div className="text-secondary text-xs">{label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Hourly Steps Chart */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-white mb-4">Hourly Activity</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={data.hourly_data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252D3E" />
                <XAxis dataKey="hour" stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 10 }} interval={3} />
                <YAxis stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: '#161B27', border: '1px solid #252D3E', borderRadius: '12px' }} />
                <Bar dataKey="steps" name="Steps" fill="#2D6BE4" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Weekly Steps */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="card p-5">
              <h3 className="font-display font-bold text-white mb-4">Weekly Steps</h3>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={data.weekly_steps}>
                  <defs>
                    <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2D6BE4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2D6BE4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252D3E" />
                  <XAxis dataKey="day" stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                  <YAxis stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#161B27', border: '1px solid #252D3E', borderRadius: '12px' }} />
                  <Area type="monotone" dataKey="steps" stroke="#2D6BE4" fill="url(#stepsGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Achievements */}
            <div className="card p-5">
              <h3 className="font-display font-bold text-white mb-4">Today's Achievements</h3>
              {data.achievements.length > 0 ? (
                <div className="space-y-2">
                  {data.achievements.map((a, i) => (
                    <motion.div
                      key={a.name}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-3 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl"
                    >
                      <span className="text-2xl">{a.icon}</span>
                      <div>
                        <p className="text-sm font-bold text-white">{a.name}</p>
                        <p className="text-xs text-yellow-400">Achievement unlocked!</p>
                      </div>
                      <Trophy className="w-4 h-4 text-yellow-400 ml-auto" />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="h-32 flex items-center justify-center text-secondary text-sm">
                  Keep going to earn achievements! 💪
                </div>
              )}
              <div className="mt-4 pt-4 border-t border-surface-border">
                <div className="flex justify-between text-sm">
                  <span className="text-secondary">Weekly avg steps</span>
                  <span className="font-bold text-white">{data.weekly_avg_steps.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default WearableSync;