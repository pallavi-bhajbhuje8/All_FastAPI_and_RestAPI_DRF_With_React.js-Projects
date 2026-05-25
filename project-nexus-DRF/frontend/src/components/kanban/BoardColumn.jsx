import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion } from 'framer-motion';
import { MoreVertical, Plus } from 'lucide-react';
import TaskCard from './TaskCard';
import { cn } from '@utils/helpers';

const BoardColumn = ({ board, tasks, index }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: board.id,
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="w-80 flex-shrink-0"
    >
      <div
        ref={setNodeRef}
        className={cn(
          'bg-dark-900 rounded-xl border border-dark-800 transition-all',
          isOver && 'ring-2 ring-primary-500 border-primary-500'
        )}
      >
        {/* Column Header */}
        <div className="p-4 border-b border-dark-800">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: board.color }}
              />
              <h3 className="font-semibold text-dark-100">{board.name}</h3>
              <span className="text-xs text-dark-500 bg-dark-800 px-2 py-0.5 rounded-full">
                {tasks.length}
              </span>
            </div>
            <button className="p-1 hover:bg-dark-800 rounded transition-colors">
              <MoreVertical className="w-4 h-4 text-dark-400" />
            </button>
          </div>
        </div>

        {/* Tasks */}
        <div className="p-3 space-y-3 min-h-[200px] max-h-[calc(100vh-300px)] overflow-y-auto scrollbar-thin">
          <SortableContext
            items={tasks.map(t => t.id)}
            strategy={verticalListSortingStrategy}
          >
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </SortableContext>

          {tasks.length === 0 && (
            <div className="text-center py-8 text-dark-500 text-sm">
              Drop tasks here
            </div>
          )}
        </div>

        {/* Add Task Button */}
        <div className="p-3 border-t border-dark-800">
          <button className="w-full flex items-center gap-2 px-3 py-2 text-dark-400 hover:text-dark-200 hover:bg-dark-800 rounded-lg transition-colors">
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">Add Task</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default BoardColumn;