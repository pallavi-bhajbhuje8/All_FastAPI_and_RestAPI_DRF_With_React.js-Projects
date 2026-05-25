import React, { useEffect, useState } from 'react'
import { Plus, Search, RefreshCw } from 'lucide-react'
import TaskBoard from '../components/tasks/TaskBoard'
import TaskForm from '../components/tasks/TaskForm'
import { useTasks } from '../context/TaskContext'
import { useWebSocket } from '../hooks/useWebSocket'

export default function Board() {
  const { fetchBoardData, loading } = useTasks()
  const [editTask, setEditTask] = useState(null)
  const [showNewTask, setShowNewTask] = useState(false)
  const [search, setSearch] = useState('')

  useWebSocket((data) => {
    if (['task_created', 'task_updated', 'task_deleted', 'status_updated'].includes(data.event)) {
      fetchBoardData(search)
    }
  })

  useEffect(() => {
    fetchBoardData(search)
  }, [search])

  const handleFormSuccess = () => {
    setEditTask(null)
    setShowNewTask(false)
    fetchBoardData(search)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Board header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04]">
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl
            border border-white/[0.06] bg-white/[0.02] focus-within:border-violet-500/30 w-64">
            <Search className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
            <input
              type="text"
              placeholder="Filter board..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent outline-none text-sm text-white/80 placeholder:text-white/25 w-full"
            />
          </div>

          <button
            onClick={() => fetchBoardData(search)}
            className="btn-ghost flex items-center gap-2 text-sm py-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <button
          onClick={() => setShowNewTask(true)}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-hidden p-6">
        <TaskBoard
          onEditTask={setEditTask}
          loading={loading}
        />
      </div>

      {/* Modals */}
      {(showNewTask || editTask) && (
        <TaskForm
          task={editTask}
          onClose={() => { setEditTask(null); setShowNewTask(false) }}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  )
}