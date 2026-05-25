import { useEffect, useState } from 'react';
import { Calendar, AlertCircle, Minus, AlertTriangle } from 'lucide-react';
import { tradingAPI } from '../../services/api';
import clsx from 'clsx';

const IMPACT = {
  high:   { icon: AlertCircle,   color: 'text-red-400',   bg: 'bg-red-400/10',   dot: 'bg-red-400'   },
  medium: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/10', dot: 'bg-amber-400' },
  low:    { icon: Minus,         color: 'text-slate-400', bg: 'bg-slate-400/10', dot: 'bg-slate-500' },
};

export default function EconomicCalendar() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    tradingAPI.calendar().then(r => setEvents(r.data)).catch(() => {});
  }, []);

  const formatEventTime = (iso) => {
    const d = new Date(iso);
    const now = new Date();
    const isPast = d < now;
    return {
      time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      isPast,
      isToday: d.toDateString() === now.toDateString(),
    };
  };

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4 shrink-0">
        <Calendar className="w-4 h-4 text-blue-400" />
        <h3 className="font-display font-bold text-white text-sm">Economic Calendar</h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {events.map((event, i) => {
          const cfg    = IMPACT[event.impact] || IMPACT.low;
          const Icon   = cfg.icon;
          const timing = formatEventTime(event.event_time);
          return (
            <div
              key={event.id || i}
              className={clsx(
                'p-3 rounded-xl border transition-colors',
                timing.isPast
                  ? 'border-white/[0.04] bg-white/[0.01] opacity-60'
                  : 'border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.05]'
              )}
            >
              <div className="flex items-start gap-2.5">
                {/* Impact dot */}
                <div className="mt-1 shrink-0">
                  <div className={clsx('w-2 h-2 rounded-full', cfg.dot)} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-white text-xs font-display font-semibold leading-snug">
                      {event.title}
                    </p>
                    <div className={clsx(
                      'flex items-center gap-1 px-2 py-0.5 rounded-md shrink-0',
                      'text-xs font-mono border',
                      cfg.bg, cfg.color,
                      event.impact === 'high'   ? 'border-red-400/20'   :
                      event.impact === 'medium' ? 'border-amber-400/20' :
                      'border-slate-400/20'
                    )}>
                      {event.country}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-slate-600 font-mono">{timing.date}</span>
                    <span className={clsx(
                      'text-xs font-mono',
                      timing.isToday ? 'text-brand-400 font-semibold' : 'text-slate-500'
                    )}>
                      {timing.time}
                    </span>
                  </div>

                  {/* Forecast/Previous/Actual */}
                  {(event.forecast || event.previous || event.actual) && (
                    <div className="flex items-center gap-3 mt-1.5">
                      {event.forecast && (
                        <div className="text-xs">
                          <span className="text-slate-600">F: </span>
                          <span className="text-slate-300 font-mono">{event.forecast}</span>
                        </div>
                      )}
                      {event.previous && (
                        <div className="text-xs">
                          <span className="text-slate-600">P: </span>
                          <span className="text-slate-400 font-mono">{event.previous}</span>
                        </div>
                      )}
                      {event.actual && (
                        <div className="text-xs">
                          <span className="text-slate-600">A: </span>
                          <span className="text-brand-400 font-mono font-semibold">{event.actual}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}