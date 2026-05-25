import React, { useState } from 'react'
import { 
  Calendar, MessageSquare, Trash2, Pencil, 
  Clock, MoreHorizontal, CheckCircle2 
} from 'lucide-react'
import { format, isValid, parseISO } from 'date-fns'
import { StatusBadge, PriorityBadge } from '../ui/Badge'
import { useTasks } from '../../context/TaskContext'
import clsx from 'clsx'
import toast from 'react-hot-toast'

export default function TaskCard({ task, onEdit, draggable = false, ...provided }) {
  const { deleteTask, updateStatus } = useTasks()
  const [showMenu, setShowMenu] = useState(false)
  const [completing, setCompleting] = useState(false)

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return
    try {
      await deleteTask(task.id)
    } catch {
      toast.error('Failed to delete task')
    }
  }

  const handleComplete = async () => {
    if (task.status === 'completed') return
    setCompleting(true)
    try {
      await updateStatus(task.id, 'completed')
      toast.success('Task completed! 🎉')
    } catch {
      toast.error('Failed to update status')
    } finally {
      setCompleting(false)
    }
  }

  const dueDate = task.due_date && isValid(parseISO(task.due_date))
    ? format(parseISO(task.due_date), 'MMM d')
    : null

  const isOverdue = task.is_overdue

  return (
    <div
      {...(provided?.draggableProps || {})}
      {...(provided?.dragHandleProps || {})}
      ref={provided?.innerRef}
      className={clsx(
        'glass-card-hover p-4 cursor-pointer group relative',
        task.status === 'completed' && 'opacity-70'
      )}
    >
      {/* Priority accent bar */}
      <div
        className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full"
        style={{
          background: {
            low: '#34D399',
            medium: '#FBBF24',
            high: '#FB7185',
            urgent: '#F43F5E',
          }[task.priority] || '#4ECDC4'
        }}
      />

      {/* Header row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className={clsx(
          'text-sm font-semibold text-white/90 leading-snug flex-1 pr-6',
          'font-display',
          task.status === 'completed' && 'line-through text-white/40'
        )}
        style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          {task.title}
        </h3>

        {/* Actions menu */}
        <div className="relative">
          <button
            onClick={(e) => { e.stopPropagation(); setShowMenu(s => !s) }}
            className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 
              flex items-center justify-center rounded-md hover:bg-white/[0.08]"
          >
            <MoreHorizontal className="w-3.5 h-3.5 text-white/40" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-7 z-30 py-1 rounded-xl min-w-[140px]
              border border-white/[0.08] shadow-2xl animate-fade-in"
              style={{ background: '#1A1A2E' }}
            >
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(task); setShowMenu(false) }}
                className="flex items-center gap-2 w-full px-3 py-2 text-xs text-white/70
                  hover:bg-white/[0.06] hover:text-white transition-colors"
              >
                <Pencil className="w-3 h-3" /> Edit
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleComplete(); setShowMenu(false) }}
                className="flex items-center gap-2 w-full px-3 py-2 text-xs text-emerald-400
                  hover:bg-emerald-500/[0.08] transition-colors"
              >
                <CheckCircle2 className="w-3 h-3" /> Complete
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(); setShowMenu(false) }}
                className="flex items-center gap-2 w-full px-3 py-2 text-xs text-rose-400
                  hover:bg-rose-500/[0.08] transition-colors"
              >
                <Trash2 className="w-3 h-3" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Description preview */}
      {task.description && (
        <p className="text-xs text-white/35 mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Category */}
      {task.category_detail && (
        <div className="flex items-center gap-1.5 mb-3">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: task.category_detail.color }} />
          <span className="text-[11px] text-white/40">{task.category_detail.name}</span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
        <div className="flex items-center gap-3">
          <PriorityBadge priority={task.priority} />

          {task.comments_count > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-white/30">
              <MessageSquare className="w-3 h-3" />
              {task.comments_count}
            </span>
          )}
        </div>

        {dueDate && (
          <div className={clsx(
            'flex items-center gap-1 text-[11px] font-mono',
            isOverdue ? 'text-rose-400' : 'text-white/30'
          )}>
            <Clock className="w-3 h-3" />
            {dueDate}
            {isOverdue && <span className="text-rose-400">!</span>}
          </div>
        )}
      </div>
    </div>
  )
}