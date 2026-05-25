import React, { useState, useEffect, useMemo } from 'react'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isToday, isSameDay, startOfWeek, endOfWeek, addMonths, subMonths
} from 'date-fns'
import { useTasks } from '../context/TaskContext'
import DynamicIcon from '../components/ui/DynamicIcon'
import { StatusBadge } from '../components/ui/Badge'
import TaskForm from '../components/tasks/TaskForm'
import clsx from 'clsx'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Calendar() {
  const { tasks, fetchTasks } = useTasks()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(null)
  const [showNewTask, setShowNewTask] = useState(false)

  useEffect(() => { fetchTasks() }, [])

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate))
    const end = endOfWeek(endOfMonth(currentDate))
    return eachDayOfInterval({ start, end })
  }, [currentDate])

  const getTasksForDay = (day) =>
    tasks.filter(t => t.due_date && isSameDay(new Date(t.due_date), day))

  const selectedDayTasks = selectedDay ? getTasksForDay(selectedDay) : []

  return (
    <div className="flex h-full">
      {/* Calendar area */}
      <div className="flex-1 p-6 flex flex-col min-h-0">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <p className="text-xs text-white/30 font-mono mt-0.5">
              {tasks.filter(t => t.due_date && isSameMonth(new Date(t.due_date), currentDate)).length} tasks this month
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentDate(d => subMonths(d, 1))}
              className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/[0.06]
                bg-white/[0.02] hover:bg-white/[0.06] transition-all text-white/60"
            >
              <DynamicIcon name="ChevronLeft" size={16} />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-4 py-2 rounded-xl text-sm border border-white/[0.06] bg-white/[0.02]
                hover:bg-white/[0.06] transition-all text-white/60 font-mono"
            >
              Today
            </button>
            <button
              onClick={() => setCurrentDate(d => addMonths(d, 1))}
              className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/[0.06]
                bg-white/[0.02] hover:bg-white/[0.06] transition-all text-white/60"
            >
              <DynamicIcon name="ChevronRight" size={16} />
            </button>
          </div>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS.map(day => (
            <div key={day} className="text-center text-[11px] text-white/25 font-mono py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1 flex-1">
          {calendarDays.map(day => {
            const dayTasks = getTasksForDay(day)
            const isCurrentMonth = isSameMonth(day, currentDate)
            const isSelected = selectedDay && isSameDay(day, selectedDay)
            const _isToday = isToday(day)
            const hasOverdue = dayTasks.some(t => t.is_overdue)

            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDay(isSameDay(day, selectedDay || new Date(0)) ? null : day)}
                className={clsx(
                  'relative p-2 rounded-xl transition-all duration-200 text-left flex flex-col',
                  'border min-h-[80px]',
                  isSelected
                    ? 'bg-violet-500/15 border-violet-500/35'
                    : _isToday
                    ? 'bg-violet-500/[0.06] border-violet-500/20'
                    : 'border-transparent hover:border-white/[0.06] hover:bg-white/[0.02]',
                  !isCurrentMonth && 'opacity-30'
                )}
              >
                {/* Day number */}
                <div className={clsx(
                  'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold mb-1 flex-shrink-0',
                  _isToday
                    ? 'bg-violet-500 text-white'
                    : isSelected
                    ? 'bg-violet-500/30 text-violet-300'
                    : 'text-white/50'
                )}>
                  {format(day, 'd')}
                </div>

                {/* Task dots */}
                <div className="flex flex-wrap gap-0.5 overflow-hidden">
                  {dayTasks.slice(0, 3).map(task => (
                    <div key={task.id}
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ background: task.color || '#8B5CF6' }}
                    />
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="text-[9px] text-white/30 font-mono">+{dayTasks.length - 3}</span>
                  )}
                </div>

                {/* Task labels for larger cells */}
                {dayTasks.length > 0 && (
                  <div className="mt-1 space-y-0.5 overflow-hidden">
                    {dayTasks.slice(0, 2).map(task => (
                      <div key={task.id}
                        className="text-[10px] truncate px-1 py-0.5 rounded"
                        style={{
                          background: `${task.color || '#8B5CF6'}18`,
                          color: task.color || '#8B5CF6',
                          fontFamily: 'Plus Jakarta Sans, sans-serif',
                        }}>
                        {task.title}
                      </div>
                    ))}
                  </div>
                )}

                {/* Overdue indicator */}
                {hasOverdue && (
                  <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected day panel */}
      {selectedDay && (
        <div className="w-72 border-l border-white/[0.04] p-5 overflow-y-auto flex-shrink-0"
          style={{ background: 'rgba(15,15,26,0.9)' }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-white/30 font-mono">{format(selectedDay, 'EEEE')}</p>
              <p className="text-lg font-bold text-white"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {format(selectedDay, 'MMMM d')}
              </p>
            </div>
            <button
              onClick={() => setShowNewTask(true)}
              className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-500/25
                flex items-center justify-center hover:bg-violet-500/25 transition-all"
            >
              <DynamicIcon name="Plus" size={16} className="text-violet-400" strokeWidth={2.5} />
            </button>
          </div>

          {selectedDayTasks.length === 0 ? (
            <div className="text-center py-8">
              <DynamicIcon name="Calendar" size={28} className="text-white/10 mx-auto mb-2" />
              <p className="text-xs text-white/25">No tasks due</p>
            </div>
          ) : (
            <div className="space-y-2">
              {selectedDayTasks.map(task => (
                <div key={task.id}
                  className="p-3 rounded-xl border border-white/[0.06] hover:border-white/[0.10] transition-all">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${task.color}18` }}>
                      <DynamicIcon name={task.icon || 'ListTodo'} size={13} style={{ color: task.color }} />
                    </div>
                    <p className="text-xs font-semibold text-white/80 truncate flex-1"
                      style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {task.title}
                    </p>
                  </div>
                  <StatusBadge status={task.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showNewTask && (
        <TaskForm
          task={selectedDay ? { due_date: format(selectedDay, 'yyyy-MM-dd') } : null}
          onClose={() => setShowNewTask(false)}
          onSuccess={() => { setShowNewTask(false); fetchTasks() }}
        />
      )}
    </div>
  )
}