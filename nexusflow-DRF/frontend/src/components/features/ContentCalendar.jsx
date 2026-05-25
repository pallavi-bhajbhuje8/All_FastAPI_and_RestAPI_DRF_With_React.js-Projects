import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Plus, Calendar } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from 'date-fns'

const SCHEDULED = [
  { date: new Date(Date.now() + 86400000 * 2), title: 'Product Launch', type: 'post', color: '#5b4fcf' },
  { date: new Date(Date.now() + 86400000 * 5), title: 'Weekly Thread', type: 'thread', color: '#0ea5e9' },
  { date: new Date(Date.now() + 86400000 * 8), title: 'Q&A Session', type: 'live', color: '#e11d48' },
]

export default function ContentCalendar() {
  const [current, setCurrent] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(null)
  const days = eachDayOfInterval({ start: startOfMonth(current), end: endOfMonth(current) })
  const startPad = startOfMonth(current).getDay()
  const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  const getEventsForDay = (day) => SCHEDULED.filter(e => isSameDay(e.date, day))

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <div className="flex items-center gap-2">
          <Calendar size={16} style={{ color: 'var(--accent)' }} />
          <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
            {format(current, 'MMMM yyyy')}
          </h3>
        </div>
        <div className="flex gap-1">
          {[[-1, ChevronLeft], [1, ChevronRight]].map(([dir, Icon]) => (
            <button key={dir} onClick={() => setCurrent(d => { const n = new Date(d); n.setMonth(n.getMonth() + dir); return n })}
              className="p-1.5 rounded-lg transition-all"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--border)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <Icon size={14} />
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-2">
          {WEEKDAYS.map(d => (
            <div key={d} className="text-center text-xs font-semibold py-1" style={{ color: 'var(--text-tertiary)' }}>{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} />)}
          {days.map((day, i) => {
            const events = getEventsForDay(day)
            const isSelected = selectedDay && isSameDay(day, selectedDay)
            const today = isToday(day)
            return (
              <motion.button key={i} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedDay(isSameDay(selectedDay, day) ? null : day)}
                className="relative aspect-square rounded-xl flex flex-col items-center justify-center transition-all"
                style={{
                  background: isSelected ? 'var(--accent)' : today ? 'var(--accent-light)' : 'transparent',
                  border: today && !isSelected ? '1.5px solid rgba(91,79,207,0.3)' : '1.5px solid transparent',
                }}>
                <span className="text-xs font-medium"
                  style={{ color: isSelected ? 'white' : today ? 'var(--accent)' : 'var(--text-secondary)' }}>
                  {format(day, 'd')}
                </span>
                {events.length > 0 && (
                  <div className="flex gap-0.5 mt-0.5">
                    {events.slice(0, 2).map((e, ei) => (
                      <div key={ei} className="w-1.5 h-1.5 rounded-full" style={{ background: isSelected ? 'white' : e.color }} />
                    ))}
                  </div>
                )}
              </motion.button>
            )
          })}
        </div>

        {/* Selected day events */}
        {selectedDay && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 pt-4 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {format(selectedDay, 'EEEE, MMMM d')}
            </p>
            {getEventsForDay(selectedDay).length === 0 ? (
              <button className="w-full flex items-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{ color: 'var(--accent)', border: '1.5px dashed rgba(91,79,207,0.3)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <Plus size={14} /> Schedule content
              </button>
            ) : (
              getEventsForDay(selectedDay).map((e, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: e.color + '12', border: `1px solid ${e.color}25` }}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: e.color }} />
                  <span className="text-sm font-medium flex-1" style={{ color: 'var(--text-primary)' }}>{e.title}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: e.color + '20', color: e.color }}>{e.type}</span>
                </div>
              ))
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}