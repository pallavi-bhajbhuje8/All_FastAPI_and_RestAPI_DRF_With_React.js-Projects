import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion } from 'framer-motion';
import { Plus, Filter, Search, MoreVertical } from 'lucide-react';
import { fetchBoards, fetchTasks, updateTask } from '@store/taskSlice';
import { taskAPI } from '@api/tasks';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import BoardColumn from '@components/kanban/BoardColumn';
import TaskCard from '@components/kanban/TaskCard';
import CreateTaskModal from '@components/tasks/CreateTaskModal';
import toast from 'react-hot-toast';

const Board = () => {
  const dispatch = useDispatch();
  const { boards, tasks } = useSelector((state) => state.task);
  const { currentProject } = useSelector((state) => state.project);
  const [activeId, setActiveId] = useState(null);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    if (currentProject) {
      dispatch(fetchBoards(currentProject.id));
      dispatch(fetchTasks({ project: currentProject.id }));
    }
  }, [currentProject, dispatch]);

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }

    const activeTask = tasks.find(t => t.id === active.id);
    const overBoard = boards.find(b => b.id === over.id);

    if (activeTask && overBoard && activeTask.board?.id !== overBoard.id) {
      try {
        await taskAPI.reorder(activeTask.id, 0, overBoard.id);
        dispatch(updateTask({
          id: activeTask.id,
          data: { board: overBoard.id }
        }));
        toast.success('Task moved successfully');
      } catch (error) {
        toast.error('Failed to move task');
      }
    }

    setActiveId(null);
  };

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeTask = tasks.find(t => t.id === activeId);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-dark-800 bg-dark-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-display text-dark-100">
              {currentProject?.name || 'Project'} Board
            </h1>
            <p className="text-dark-400 text-sm mt-1 font-mono">
              {currentProject?.key} • Kanban View
            </p>
          </div>
          <Button icon={Plus} onClick={() => setShowCreateTask(true)}>
            Add Task
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 max-w-md">
            <Input
              icon={Search}
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="secondary" icon={Filter}>
            Filter
          </Button>
          <Button variant="ghost" icon={MoreVertical} />
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto scrollbar-thin p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 min-w-max">
            {boards.map((board, index) => (
              <BoardColumn
                key={board.id}
                board={board}
                tasks={filteredTasks.filter(t => t.board?.id === board.id)}
                index={index}
              />
            ))}

            {/* Add Column Button */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: boards.length * 0.1 }}
              className="w-80 flex-shrink-0"
            >
              <button className="w-full p-4 border-2 border-dashed border-dark-700 rounded-xl hover:border-dark-600 hover:bg-dark-800/50 transition-all group">
                <div className="flex items-center justify-center gap-2 text-dark-400 group-hover:text-dark-300">
                  <Plus className="w-5 h-5" />
                  <span className="font-medium">Add Column</span>
                </div>
              </button>
            </motion.div>
          </div>

          <DragOverlay>
            {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Create Task Modal */}
      {showCreateTask && (
        <CreateTaskModal
          isOpen={showCreateTask}
          onClose={() => setShowCreateTask(false)}
          projectId={currentProject?.id}
        />
      )}
    </div>
  );
};

export default Board;