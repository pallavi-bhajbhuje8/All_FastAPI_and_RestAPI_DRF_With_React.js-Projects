import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Paperclip, Calendar, GripVertical } from 'lucide-react';
import Avatar from '@components/common/Avatar';
import Badge from '@components/common/Badge';
import { cn, getPriorityBadge, formatDate } from '@utils/helpers';

const TaskCard = ({ task, isDragging = false }) => {
  const navigate = useNavigate();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.5 : 1,
  };

  const handleClick = () => {
    if (!isDragging && !isSortableDragging) {
      navigate(`/tasks/${task.id}`);
    }
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={handleClick}
      className={cn(
        'bg-dark-800 rounded-lg p-4 cursor-pointer',
        'hover:shadow-lg hover:shadow-primary-600/10 transition-all',
        'border border-dark-700 hover:border-dark-600',
        isDragging && 'rotate-3 shadow-2xl'
      )}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="flex items-center justify-between mb-3"
      >
        <div className="flex items-center gap-2">
          <GripVertical className="w-4 h-4 text-dark-500 cursor-grab active:cursor-grabbing" />
          <span className="text-xs font-mono text-primary-400">
            {task.task_key}
          </span>
        </div>
        <Badge className={getPriorityBadge(task.priority)}>
          {task.priority}
        </Badge>
      </div>

      {/* Title */}
      <h4 className="text-dark-100 font-medium mb-3 line-clamp-2">
        {task.title}
      </h4>

      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.labels.slice(0, 3).map((label) => (
            <span
              key={label.id}
              className="text-xs px-2 py-0.5 rounded"
              style={{
                backgroundColor: `${label.color}20`,
                color: label.color,
              }}
            >
              {label.name}
            </span>
          ))}
          {task.labels.length > 3 && (
            <span className="text-xs text-dark-500">
              +{task.labels.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-dark-400">
        <div className="flex items-center gap-3">
          {task.comment_count > 0 && (
            <div className="flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{task.comment_count}</span>
            </div>
          )}
          {task.attachments?.length > 0 && (
            <div className="flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5" />
              <span>{task.attachments.length}</span>
            </div>
          )}
          {task.due_date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDate(task.due_date, 'short')}</span>
            </div>
          )}
        </div>

        {task.assignee && (
          <Avatar user={task.assignee} size="sm" />
        )}
      </div>
    </motion.div>
  );
};

export default TaskCard;