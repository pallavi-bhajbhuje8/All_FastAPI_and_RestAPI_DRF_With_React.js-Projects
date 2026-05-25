import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  Download,
  MoreVertical,
  CheckSquare,
} from 'lucide-react';
import { fetchTasks } from '@store/taskSlice';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import Avatar from '@components/common/Avatar';
import Badge from '@components/common/Badge';
import EmptyState from '@components/common/EmptyState';
import { formatDate, getPriorityBadge } from '@utils/helpers';
import { useDebounce } from '@hooks/useDebounce';

const TaskList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { tasks, loading } = useSelector((state) => state.task);
  const { currentProject } = useSelector((state) => state.project);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);

  useEffect(() => {
    const params = {};
    if (currentProject) params.project = currentProject.id;
    if (debouncedSearch) params.search = debouncedSearch;
    dispatch(fetchTasks(params));
  }, [currentProject, debouncedSearch, dispatch]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display text-dark-100">All Tasks</h1>
          <p className="text-dark-400 text-sm mt-1">
            {tasks.length} tasks found
          </p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/tasks/new')}>
          New Task
        </Button>
      </div>

      {/* Filters */}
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
        <Button variant="ghost" icon={Download}>
          Export
        </Button>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse h-24" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description="Create your first task to get started with project management"
          action={() => navigate('/tasks/new')}
          actionLabel="Create Task"
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => navigate(`/tasks/${task.id}`)}
              className="card-interactive"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded border-dark-700 bg-dark-800 text-primary-600"
                    onClick={(e) => e.stopPropagation()}
                  />
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-mono text-primary-400">
                        {task.task_key}
                      </span>
                      <Badge className={getPriorityBadge(task.priority)}>
                        {task.priority}
                      </Badge>
                      <Badge>{task.task_type}</Badge>
                    </div>
                    
                    <h3 className="text-dark-100 font-medium mb-1">
                      {task.title}
                    </h3>
                    
                    <div className="flex items-center gap-4 text-sm text-dark-400">
                      <span>{task.board?.name || 'No Status'}</span>
                      <span>•</span>
                      <span>{task.project?.name}</span>
                      {task.due_date && (
                        <>
                          <span>•</span>
                          <span>Due {formatDate(task.due_date)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {task.assignee ? (
                    <Avatar user={task.assignee} size="md" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-dark-800 flex items-center justify-center">
                      <span className="text-xs text-dark-500">?</span>
                    </div>
                  )}
                  
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 hover:bg-dark-800 rounded-lg transition-colors"
                  >
                    <MoreVertical className="w-5 h-5 text-dark-400" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;