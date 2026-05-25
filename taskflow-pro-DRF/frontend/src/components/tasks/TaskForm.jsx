import React, { useState, useRef } from 'react'
import { X, ChevronDown } from 'lucide-react'
import Modal from '../ui/Modal'
import DynamicIcon from '../ui/DynamicIcon'
import IconPicker from '../ui/IconPicker'
import ColorPicker from '../ui/ColorPicker'
import { useTasks } from '../../context/TaskContext'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', icon: 'ArrowDown', color: '#34D399' },
  { value: 'medium', label: 'Medium', icon: 'Minus', color: '#FBBF24' },
  { value: 'high', label: 'High', icon: 'ArrowUp', color: '#FB7185' },
  { value: 'urgent', label: 'Urgent', icon: 'Flame', color: '#F43F5E' },
]

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', icon: 'Clock', color: '#FBBF24' },
  { value: 'in_progress', label: 'In Progress', icon: 'Activity', color: '#22D3EE' },
  { value: 'completed', label: 'Completed', icon: 'CheckCircle2', color: '#34D399' },
]

export default function TaskForm({ task = null, onClose, onSuccess }) {
  const { createTask, updateTask, categories } = useTasks()
  const [loading, setLoading] = useState(false)
  const [showIconPicker, setShowIconPicker] = useState(false)
  const iconPickerRef = useRef(null)

  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'pending',
    priority: task?.priority || 'medium',
    category: task?.category || '',
    due_date: task?.due_date || '',
    due_time: task?.due_time || '',
    color: task?.color || '#8B5CF6',
    icon: task?.icon || 'ListTodo',
  })

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error('Title is required')

    setLoading(true)
    try {
      const payload = {
        ...form,
        category: form.category || null,
        due_date: form.due_date || null,
        due_time: form.due_time || null,
      }
      if (task) {
        await updateTask(task.id, payload)
      } else {
        await createTask(payload)
      }
      onSuccess?.()
    } catch (err) {
      const msg = err.response?.data
      if (typeof msg === 'object') {
        const firstErr = Object.values(msg)[0]
        toast.error(Array.isArray(firstErr) ? firstErr[0] : String(firstErr))
      } else {
        toast.error('Something went wrong')
      }
    } finally {
      setLoading(false)
    }
  }

  const selectedPriority = PRIORITY_OPTIONS.find(p => p.value === form.priority)
  const selectedStatus = STATUS_OPTIONS.find(s => s.value === form.status)

  return (
    <Modal
      title={task ? 'Edit Task' : 'Create New Task'}
      onClose={onClose}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Title with icon picker */}
        <div>
          <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">
            Task Title
          </label>
          <div className="flex gap-2">
            {/* Icon button */}
            <div className="relative flex-shrink-0" ref={iconPickerRef}>
              <button
                type="button"
                onClick={() => setShowIconPicker(s => !s)}
                className={clsx(
                  'w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200',
                  'border hover:border-violet-500/40',
                  showIconPicker
                    ? 'bg-violet-500/15 border-violet-500/40'
                    : 'bg-white/[0.04] border-white/[0.08]'
                )}
                style={{ background: showIconPicker ? undefined : `${form.color}15` }}
              >
                <DynamicIcon name={form.icon} size={18} style={{ color: form.color }} />
              </button>

              {showIconPicker && (
                <IconPicker
                  value={form.icon}
                  onChange={v => { set('icon', v); }}
                  onClose={() => setShowIconPicker(false)}
                />
              )}
            </div>

            <input
              type="text"
              className="input-field flex-1"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              autoFocus
            />
          </div>
          {showIconPicker && (
            <button
              type="button"
              className="text-xs text-white/30 mt-1 hover:text-white/50 transition-colors"
              onClick={() => setShowIconPicker(false)}
            >
              Click icon to change • Press anywhere to close
            </button>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">
            Description
          </label>
          <textarea
            className="input-field resize-none"
            placeholder="Add details, context, or notes..."
            rows={3}
            value={form.description}
            onChange={e => set('description', e.target.value)}
          />
        </div>

        {/* Status selector */}
        <div>
          <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">
            Status
          </label>
          <div className="grid grid-cols-3 gap-2">
            {STATUS_OPTIONS.map(s => (
              <button
                key={s.value}
                type="button"
                onClick={() => set('status', s.value)}
                className={clsx(
                  'flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl transition-all duration-200',
                  'border text-xs font-medium',
                  form.status === s.value
                    ? 'text-white'
                    : 'text-white/35 border-white/[0.06] hover:border-white/[0.12]'
                )}
                style={form.status === s.value ? {
                  background: `${s.color}12`,
                  border: `1px solid ${s.color}30`,
                  color: s.color
                } : {}}
              >
                <DynamicIcon
                  name={s.icon}
                  size={16}
                  style={{ color: form.status === s.value ? s.color : undefined }}
                />
                <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Priority selector */}
        <div>
          <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">
            Priority
          </label>
          <div className="grid grid-cols-4 gap-2">
            {PRIORITY_OPTIONS.map(p => (
              <button
                key={p.value}
                type="button"
                onClick={() => set('priority', p.value)}
                className={clsx(
                  'flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-xl transition-all duration-200',
                  'border text-[11px] font-medium',
                  form.priority === p.value
                    ? 'text-white'
                    : 'text-white/35 border-white/[0.06] hover:border-white/[0.12]'
                )}
                style={form.priority === p.value ? {
                  background: `${p.color}12`,
                  border: `1px solid ${p.color}30`,
                  color: p.color
                } : {}}
              >
                <DynamicIcon
                  name={p.icon}
                  size={14}
                  style={{ color: form.priority === p.value ? p.color : undefined }}
                />
                <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category + Due Date */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">
              Category
            </label>
            <div className="relative">
              <select
                className="input-field appearance-none pr-8"
                value={form.category}
                onChange={e => set('category', e.target.value)}
                style={{ colorScheme: 'dark' }}
              >
                <option value="" style={{ background: '#1A1A2E' }}>No Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id} style={{ background: '#1A1A2E' }}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">
              Due Date
            </label>
            <input
              type="date"
              className="input-field"
              value={form.due_date}
              onChange={e => set('due_date', e.target.value)}
              style={{ colorScheme: 'dark' }}
            />
          </div>
        </div>

        {/* Due Time */}
        <div>
          <label className="text-xs text-white/40 mb-2 block font-mono uppercase tracking-wider">
            Due Time (optional)
          </label>
          <input
            type="time"
            className="input-field w-48"
            value={form.due_time}
            onChange={e => set('due_time', e.target.value)}
            style={{ colorScheme: 'dark' }}
          />
        </div>

        {/* Color picker */}
        <div>
          <ColorPicker
            value={form.color}
            onChange={v => set('color', v)}
            showLabel
          />
        </div>

        {/* Preview strip */}
        <div className="flex items-center gap-3 p-3 rounded-xl border border-white/[0.06] bg-white/[0.02]">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${form.color}18` }}>
            <DynamicIcon name={form.icon} size={16} style={{ color: form.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white/80 truncate"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              {form.title || 'Task preview'}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              {selectedStatus && (
                <div className="flex items-center gap-1">
                  <DynamicIcon name={selectedStatus.icon} size={11} style={{ color: selectedStatus.color }} />
                  <span className="text-[10px] font-mono" style={{ color: selectedStatus.color }}>
                    {selectedStatus.label}
                  </span>
                </div>
              )}
              {selectedPriority && (
                <div className="flex items-center gap-1">
                  <DynamicIcon name={selectedPriority.icon} size={11} style={{ color: selectedPriority.color }} />
                  <span className="text-[10px] font-mono" style={{ color: selectedPriority.color }}>
                    {selectedPriority.label}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-ghost flex-1 py-2.5">
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <DynamicIcon name={task ? 'Save' : 'Plus'} size={16} strokeWidth={2.5} />
                {task ? 'Update Task' : 'Create Task'}
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}