import React, { useState, useEffect, useCallback } from 'react';
import { Users, Clock, Video, Phone, MapPin, RefreshCw, ChevronRight, Wifi } from 'lucide-react';
import api from '../api';
import { wsClient } from '../websocket/wsClient';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const TYPE_CONFIG = {
  'in-person': { icon: MapPin, color: 'text-brand-400 bg-brand-500/15' },
  'video':     { icon: Video,  color: 'text-teal-400 bg-teal-500/15' },
  'phone':     { icon: Phone,  color: 'text-yellow-400 bg-yellow-500/15' },
};

function QueueItem({ item, index }) {
  const cfg = TYPE_CONFIG[item.consultation_type] || TYPE_CONFIG['in-person'];
  const Icon = cfg.icon;
  const isNext = index === 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ delay: index * 0.05 }}
      className={clsx(
        'flex items-center gap-4 p-4 rounded-xl border transition-all',
        isNext
          ? 'bg-brand-500/10 border-brand-500/30'
          : 'bg-surface-elevated border-surface-border hover:border-brand-500/20'
      )}
    >
      {/* Position badge */}
      <div className={clsx(
        'w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-lg flex-shrink-0',
        isNext ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-card text-secondary border border-surface-border'
      )}>
        {item.position}
      </div>

      {/* Patient info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-white text-sm">{item.patient_name}</p>
          {isNext && (
            <span className="badge bg-brand-500/20 text-brand-400 text-xs animate-pulse">Next</span>
          )}
        </div>
        <div className="flex items-center gap-3 mt-0.5">
          <div className="flex items-center gap-1 text-xs text-muted">
            <Clock className="w-3 h-3" />
            {item.scheduled_time}
          </div>
          {item.wait_minutes > 0 && (
            <span className="text-xs text-secondary">~{item.wait_minutes}m wait</span>
          )}
        </div>
      </div>

      {/* Type */}
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
        <Icon className="w-3.5 h-3.5" />
      </div>

      {/* Status badge */}
      <span className={clsx(
        'badge text-xs',
        item.status === 'confirmed' ? 'badge-confirmed' : 'badge-pending'
      )}>
        {item.status}
      </span>
    </motion.div>
  );
}

function PatientQueue() {
  const [queue, setQueue] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchQueue = useCallback(async () => {
    try {
      const res = await api.get('/advanced/queue');
      setQueue(res.data.queue || []);
      setTotal(res.data.total || 0);
      setLastUpdated(new Date());
    } catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => {
    fetchQueue();
    if (!autoRefresh) return;
    const interval = setInterval(fetchQueue, 15000);
    return () => clearInterval(interval);
  }, [fetchQueue, autoRefresh]);

  // WebSocket: refresh on booking updates
  useEffect(() => {
    const unsub = wsClient.on('booking_update', () => fetchQueue());
    return unsub;
  }, [fetchQueue]);

  const avgWait = queue.length
    ? Math.round(queue.reduce((s, q) => s + q.wait_minutes, 0) / queue.length)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Patient Queue</h2>
          {lastUpdated && (
            <p className="text-muted text-xs mt-0.5">Updated {lastUpdated.toLocaleTimeString()}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRefresh(r => !r)}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
              autoRefresh
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : 'bg-surface-elevated border-surface-border text-muted'
            )}
          >
            <Wifi className="w-3 h-3" />
            {autoRefresh ? 'Live' : 'Paused'}
          </button>
          <button onClick={fetchQueue} className="btn-ghost flex items-center gap-2 text-sm">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'In Queue', value: total, icon: Users, color: 'bg-brand-500/15 text-brand-400' },
          { label: 'Avg Wait', value: `${avgWait}m`, icon: Clock, color: 'bg-yellow-500/15 text-yellow-400' },
          { label: 'Upcoming', value: queue.filter(q => q.status === 'confirmed').length, icon: ChevronRight, color: 'bg-emerald-500/15 text-emerald-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="font-display font-bold text-xl text-white">{value}</div>
              <div className="text-secondary text-xs">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Queue List */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-white mb-4">Today's Queue</h3>
        {isLoading ? (
          <div className="h-48 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : queue.length === 0 ? (
          <div className="py-12 text-center">
            <Users className="w-10 h-10 text-muted mx-auto mb-3" />
            <p className="text-secondary text-sm">Queue is empty for today</p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {queue.map((item, i) => (
                <QueueItem key={item.appointment_id} item={item} index={i} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientQueue;