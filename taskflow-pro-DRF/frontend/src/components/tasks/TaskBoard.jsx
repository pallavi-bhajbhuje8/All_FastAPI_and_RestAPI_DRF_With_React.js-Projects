import React, { useCallback } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import TaskCard from './TaskCard'
import { tasksAPI } from '../../api/tasks'
import { useTasks } from '../../context/TaskContext'
import toast from 'react-hot-toast'
import { SkeletonCard } from '../ui/Loader'
import clsx from 'clsx'

const COLUMNS = [
  {
    id: 'pending',
    label: 'Pending',
    color: '#FBBF24',
    icon: '○',
    bg: 'rgba(251, 191, 36, 0.06)',
    border: 'rgba(251, 191, 36, 0.15)',
  },
  {
    id: 'in_progress',
    label: 'In Progress',
    color: '#22D3EE',
    icon: '◑',
    bg: 'rgba(34, 211, 238, 0.06)',
    border: 'rgba(34, 211, 238, 0.15)',
  },
  {
    id: 'completed',
    label: 'Completed',
    color: '#34D399',
    icon: '●',
    bg: 'rgba(52, 211, 153, 0.06)',
    border: 'rgba(52, 211, 153, 0.15)',
  },
]

export default function TaskBoard({ onEditTask, loading }) {
  const { boardData, setBoardData } = useTasks()

  const onDragEnd = useCallback(async (result) => {
    const { source, destination, draggableId } = result
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return

    const sourceCol = source.droppableId
    const destCol = destination.droppableId

    // Optimistic update
    const newBoard = { ...boardData }
    const sourceTasks = [...newBoard[sourceCol]]
    const destTasks = sourceCol === destCol ? sourceTasks : [...newBoard[destCol]]

    const [movedTask] = sourceTasks.splice(source.index, 1)
    const updatedTask = { ...movedTask, status: destCol }
    destTasks.splice(destination.index, 0, updatedTask)

    newBoard[sourceCol] = sourceTasks
    if (sourceCol !== destCol) newBoard[destCol] = destTasks
    setBoardData(newBoard)

    // Update server
    try {
      const updates = [{ id: parseInt(draggableId), position: destination.index, status: destCol }]
      await tasksAPI.bulkUpdatePositions(updates)
    } catch {
      toast.error('Failed to save position')
      // Revert on failure
      setBoardData(boardData)
    }
  }, [boardData, setBoardData])

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-3 gap-5 h-full">
        {COLUMNS.map(col => {
          const tasks = boardData[col.id] || []
          
          return (
            <div key={col.id} className="flex flex-col min-h-0">
              {/* Column header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg" style={{ color: col.color }}>{col.icon}</span>
                  <h3 className="text-sm font-bold text-white/80"
                    style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {col.label}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold"
                    style={{ background: `${col.color}15`, color: col.color }}>
                    {tasks.length}
                  </span>
                </div>
              </div>

              {/* Droppable column */}
              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="flex-1 rounded-2xl p-3 space-y-3 overflow-y-auto transition-all duration-200 min-h-[200px]"
                    style={{
                      background: snapshot.isDraggingOver ? col.bg : 'rgba(255,255,255,0.015)',
                      border: `1px solid ${snapshot.isDraggingOver ? col.border : 'rgba(255,255,255,0.04)'}`,
                    }}
                  >
                    {loading ? (
                      [1, 2].map(i => <SkeletonCard key={i} />)
                    ) : tasks.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-32 text-center">
                        <p className="text-3xl mb-2 opacity-20">
                          {col.icon}
                        </p>
                        <p className="text-xs text-white/20 font-mono">No tasks here</p>
                      </div>
                    ) : (
                      tasks.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={String(task.id)}
                          index={index}
                        >
                          {(dragProvided, dragSnapshot) => (
                            <div
                              style={{
                                opacity: dragSnapshot.isDragging ? 0.9 : 1,
                                transform: dragSnapshot.isDragging ? 'rotate(2deg)' : 'none',
                                transition: 'opacity 0.2s, transform 0.2s',
                              }}
                            >
                              <TaskCard
                                task={task}
                                onEdit={onEditTask}
                                draggable
                                innerRef={dragProvided.innerRef}
                                draggableProps={dragProvided.draggableProps}
                                dragHandleProps={dragProvided.dragHandleProps}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          )
        })}
      </div>
    </DragDropContext>
  )
}