import React, { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar, Plus,
  Video, Phone, MapPin, Clock
} from 'lucide-react';
import { format, getDaysInMonth, startOfMonth, getDay, isToday, addMonths, subMonths } from 'date-fns';
import api from '../api';
import BookingModal from '../components/BookingModal';
import clsx from 'clsx';

const TYPE_ICONS = { 'video': Video, 'phone': Phone, 'in-person': MapPin };
const STATUS_DOTS = {
  pending:   'bg-yellow-400',
  confirmed: 'bg-brand-500',
  completed: 'bg-emerald-400',
  cancelled: 'bg-red-400',
};

function EventPill({ event }) {
  const Icon = TYPE_ICONS[event.type] || Clock;
  return (
    <div className={clsx(
      'flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium truncate cursor-pointer hover:opacity-80 transition-opacity',
      event.status === 'pending'   ? 'bg-yellow-500/20 text-yellow-400' :
      event.status === 'confirmed' ? 'bg-brand-500/20 text-brand-400' :
      event.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                                     'bg-red-500/20 text-red-400'
    )}>
      <Icon className="w-2.5 h-2.5 flex-shrink-0" />
      <span className="truncate">{event.time} {event.title}</span>
    </div>
  );
}

function DayDetailPanel({ day, events, onClose }) {
  if (!day) return null;
  return (
    <div className="card p-5 animate-slide-right">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-white">
          {format(day, 'MMMM d, yyyy')}
        </h3>
        <button onClick={onClose} className="text-muted hover:text-white transition-colors">✕</button>
      </div>
      {events.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="w-8 h-8 text-muted mx-auto mb-2" />
          <p className="text-secondary text-sm">No appointments</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map(ev => {
            const Icon = TYPE_ICONS[ev.type] || Clock;
            return (
              <div key={ev.id} className="p-3 bg-surface-elevated rounded-xl border border-surface-border">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${STATUS_DOTS[ev.status]}`} />
                    <div>
                      <p className="text-sm font-semibold text-white">{ev.title}</p>
                      <p className="text-xs text-secondary">{ev.provider}</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-lg">{ev.time}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <Icon className="w-3 h-3 text-muted" />
                  <span className="text-xs text-muted capitalize">{ev.type}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [showBooking, setShowBooking] = useState(false);

  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/advanced/calendar?year=${currentDate.getFullYear()}&month=${currentDate.getMonth() + 1}`);
      setEvents(res.data.events || {});
    } catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  }, [currentDate]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const daysInMonth = getDaysInMonth(currentDate);
  const startDay = getDay(startOfMonth(currentDate));
  const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;
  const selectedEvents = selectedDay ? (events[selectedDay] || []) : [];

  const prevMonth = () => { setCurrentDate(d => subMonths(d, 1)); setSelectedDay(null); };
  const nextMonth = () => { setCurrentDate(d => addMonths(d, 1)); setSelectedDay(null); };

  const today = new Date();
  const isCurrentMonth = currentDate.getFullYear() === today.getFullYear() && currentDate.getMonth() === today.getMonth();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Calendar</h2>
          <p className="text-secondary text-sm mt-0.5">Your appointment schedule</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-surface-card border border-surface-border rounded-xl p-1">
            <button onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-elevated text-secondary hover:text-white transition-all">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-display font-bold text-white px-3 text-sm min-w-32 text-center">
              {format(currentDate, 'MMMM yyyy')}
            </span>
            <button onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-elevated text-secondary hover:text-white transition-all">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button onClick={() => setShowBooking(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Book
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-3 card overflow-hidden">
          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-surface-border">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div key={d} className="p-3 text-center text-xs font-bold text-muted uppercase tracking-wider">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar cells */}
          {isLoading ? (
            <div className="h-96 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-7">
              {Array.from({ length: totalCells }, (_, i) => {
                const dayNumber = i - startDay + 1;
                const isValid = dayNumber >= 1 && dayNumber <= daysInMonth;
                const dayEvents = isValid ? (events[dayNumber] || []) : [];
                const isTodayCell = isValid && isCurrentMonth && dayNumber === today.getDate();
                const isSelected = selectedDay === dayNumber;

                return (
                  <div
                    key={i}
                    onClick={() => isValid && setSelectedDay(isSelected ? null : dayNumber)}
                    className={clsx(
                      'min-h-24 p-2 border-b border-r border-surface-border/50 transition-all',
                      isValid ? 'cursor-pointer hover:bg-surface-elevated/50' : 'bg-surface-elevated/20',
                      isSelected && 'bg-brand-500/5 ring-2 ring-inset ring-brand-500/30',
                    )}
                  >
                    {isValid && (
                      <>
                        <div className={clsx(
                          'w-7 h-7 rounded-lg flex items-center justify-center text-sm font-semibold mb-1.5 transition-all',
                          isTodayCell ? 'bg-brand-500 text-white shadow-glow' : 'text-secondary hover:text-white',
                          isSelected && !isTodayCell && 'bg-brand-500/20 text-brand-400'
                        )}>
                          {dayNumber}
                        </div>
                        <div className="space-y-0.5">
                          {dayEvents.slice(0, 2).map(ev => (
                            <EventPill key={ev.id} event={ev} />
                          ))}
                          {dayEvents.length > 2 && (
                            <p className="text-xs text-muted pl-1.5">+{dayEvents.length - 2} more</p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {selectedDay ? (
            <DayDetailPanel
              day={new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDay)}
              events={selectedEvents}
              onClose={() => setSelectedDay(null)}
            />
          ) : (
            <div className="card p-5">
              <h3 className="font-display font-bold text-white mb-4">Legend</h3>
              <div className="space-y-2.5">
                {Object.entries(STATUS_DOTS).map(([status, color]) => (
                  <div key={status} className="flex items-center gap-2.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                    <span className="text-sm text-secondary capitalize">{status}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 pt-4 border-t border-surface-border">
                <h4 className="text-xs text-secondary font-semibold uppercase tracking-wider mb-3">This Month</h4>
                <div className="space-y-2">
                  {[
                    { label: 'Total', count: Object.values(events).flat().length },
                    { label: 'Upcoming', count: Object.values(events).flat().filter(e => e.status === 'confirmed').length },
                    { label: 'Pending', count: Object.values(events).flat().filter(e => e.status === 'pending').length },
                  ].map(({ label, count }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-sm text-secondary">{label}</span>
                      <span className="font-display font-bold text-white text-sm">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showBooking && <BookingModal onClose={() => setShowBooking(false)} onSuccess={fetchEvents} />}
    </div>
  );
}

export default CalendarView;