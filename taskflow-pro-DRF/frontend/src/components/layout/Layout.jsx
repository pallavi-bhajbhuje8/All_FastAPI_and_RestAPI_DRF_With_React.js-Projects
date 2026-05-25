import React, { useState, useCallback } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import TaskForm from '../tasks/TaskForm'
import CommandPalette from '../ui/CommandPalette'

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [showNewTask, setShowNewTask] = useState(false)
  const [showPalette, setShowPalette] = useState(false)

  const handleNewTask = useCallback(() => setShowNewTask(true), [])
  const handleOpenPalette = useCallback(() => setShowPalette(true), [])

  return (
    <div className="flex h-screen overflow-hidden bg-dark-950">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(p => !p)}
      />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header
          onNewTask={handleNewTask}
          onCommandPalette={handleOpenPalette}
        />
        <main className="flex-1 overflow-y-auto grid-bg">
          <Outlet />
        </main>
      </div>

      {/* Command Palette */}
      <CommandPalette
        isOpen={showPalette}
        onClose={() => setShowPalette(false)}
        onNewTask={handleNewTask}
      />

      {/* New Task Modal */}
      {showNewTask && (
        <TaskForm
          onClose={() => setShowNewTask(false)}
          onSuccess={() => setShowNewTask(false)}
        />
      )}
    </div>
  )
}