import React, { useEffect, useState } from 'react'
import { Pencil, Trash2, Plus, LayoutGrid, List } from 'lucide-react'
import TaskCard from '../components/tasks/TaskCard'
import TaskForm from '../components/tasks/TaskForm'
import TaskFilters from '../components/tasks/TaskFilters'
import { useTasks } from '../context/TaskContext'
import { PageLoader, SkeletonCard } from '../components/ui/Loader'
import { StatusBadge, PriorityBadge } from '../components/ui/Badge'
import { format, parseISO, isValid } from 'date-fns'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function Tasks() {
  const { tasks, loading, filters, setFilters, fetchTasks, deleteTask, categories } = useTasks()
  const [view, setView] = useState('grid') // 'grid' | 'list'
  const [editTask, setEditTask] = useState(null)
  const [showNew, setShowNew] = useState(false)

  useEffect(() => {
    fetchTasks()
  }, [filters])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return
    try {
      await deleteTask(id)
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleFormSuccess = () => {
    setEditTask(null)
    setShowNew(false)
    fetchTasks()
  }

  return (
    <div className="p-6 space-y-5 animate-fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            All Tasks
          </h2>
          <p className="text-xs text-white/30 font-mono mt-0.5">
            {tasks.length} task{tasks.length !== 1 ? 's' : ''} found
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex rounded-xl border border-white/[0.06] overflow-hidden">
            {[['grid', LayoutGrid], ['list', List]].map(([v, Icon]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={clsx(
                  'px-3 py-2 transition-all duration-200',
                  view === v
                    ? 'bg-violet-500/15 text-violet-400'
                    : 'text-white/30 hover:text-white/60'
                )}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowNew(true)}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            New Task
          </button>
        </div>
      </div>

      {/* Filters */}
      <TaskFilters
        filters={filters}
        onChange={setFilters}
        categories={categories}
      />

      {/* Task grid / list */}
      {loading ? (
        <div className={view === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
          : 'space-y-3'}>
          {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-6xl mb-4 opacity-20">📭</div>
          <h3 className="text-lg font-bold text-white/40 mb-2"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            No tasks found
          </h3>
          <p className="text-sm text-white/20 mb-6">
            {filters.search || filters.status || filters.priority
              ? 'Try adjusting your filters'
              : 'Create your first task to get started!'}
          </p>
          <button onClick={() => setShowNew(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create Task
          </button>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={setEditTask}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <div key={task.id}
              className="glass-card-hover p-4 flex items-center gap-4">
              <div className="w-1.5 h-10 rounded-full flex-shrink-0"
                style={{ background: task.color }} />
              
              <div className="flex-1 min-w-0">
                <p className={clsx('text-sm font-semibold text-white/90',
                  task.status === 'completed' && 'line-through text-white/40')}>
                  {task.title}
                </p>
                {task.category_detail && (
                  <p className="text-xs text-white/30">{task.category_detail.name}</p>
                )}
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />
                {task.due_date && (
                  <span className={clsx('text-xs font-mono',
                    task.is_overdue ? 'text-rose-400' : 'text-white/30')}>
                    {format(parseISO(task.due_date), 'MMM d')}
                  </span>
                )}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditTask(task)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center
                      text-white/25 hover:text-violet-400 hover:bg-violet-500/[0.08] transition-all"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center
                      text-white/25 hover:text-rose-400 hover:bg-rose-500/[0.08] transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {(showNew || editTask) && (
        <TaskForm
          task={editTask}
          onClose={() => { setEditTask(null); setShowNew(false) }}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  )
}