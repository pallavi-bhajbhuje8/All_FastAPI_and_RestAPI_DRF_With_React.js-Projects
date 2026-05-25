import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  Activity,
  Users,
  Calendar,
  ArrowUpRight,
  Plus,
  Target,
  Zap,
  BarChart3,
} from 'lucide-react';
import { fetchTasks } from '@store/taskSlice';
import { fetchProjects } from '@store/projectSlice';
import { analyticsAPI } from '@api/index';
import Button from '@components/common/Button';
import Avatar from '@components/common/Avatar';
import Badge from '@components/common/Badge';
import { formatRelativeTime, getPriorityBadge } from '@utils/helpers';

const metrics = [
  {
    name: 'Active Tasks',
    icon: Activity,
    color: 'var(--color-primary-600)',
    bgColor: 'var(--color-primary-100)',
  },
  {
    name: 'Completed',
    icon: CheckCircle2,
    color: 'var(--color-success-500)',
    bgColor: 'var(--color-success-100)',
  },
  {
    name: 'In Progress',
    icon: Clock,
    color: 'var(--color-warning-500)',
    bgColor: 'var(--color-warning-100)',
  },
  {
    name: 'Overdue',
    icon: AlertCircle,
    color: 'var(--color-danger-500)',
    bgColor: 'var(--color-danger-100)',
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { tasks, loading: tasksLoading } = useSelector((state) => state.task);
  const { projects, loading: projectsLoading } = useSelector((state) => state.project);
  const { currentWorkspace } = useSelector((state) => state.workspace);
  const { user } = useSelector((state) => state.auth);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      dispatch(fetchTasks({ workspace: currentWorkspace.id }));
      dispatch(fetchProjects(currentWorkspace.id));
      
      // Fetch analytics
      const loadAnalytics = async () => {
        setAnalyticsLoading(true);
        try {
          const data = await analyticsAPI.getDashboard();
          setAnalytics(data);
        } catch (error) {
          console.error('Failed to fetch analytics:', error);
        } finally {
          setAnalyticsLoading(false);
        }
      };
      loadAnalytics();
    }
  }, [currentWorkspace, dispatch]);

  const recentTasks = tasks.slice(0, 5);
  const recentProjects = projects.slice(0, 4);

  const getMetricValue = (name) => {
    if (!analytics) return '0';
    const metricMap = {
      'Active Tasks': analytics.active_tasks || 0,
      'Completed': analytics.completed_tasks || 0,
      'In Progress': analytics.in_progress_tasks || 0,
      'Overdue': analytics.overdue_tasks || 0,
    };
    return metricMap[name] || 0;
  };

  return (
    <div className="p-6 space-y-6" style={{ backgroundColor: 'var(--color-gray-50)' }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-display text-gradient from-primary-400 to-pink-400">
            Command Center
          </h1>
          <p className="text-dark-400 font-mono text-sm mt-2">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/tasks/new')}>
          New Task
        </Button>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -4 }}
            className="card-glow group cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-dark-400 mb-1">{metric.name}</p>
                <p className="text-3xl font-display text-dark-100">
                  {metric.value}
                </p>
                <div className="flex items-center gap-1 mt-2">
                  <TrendingUp
                    className={`w-4 h-4 ${
                      metric.trend === 'up'
                        ? 'text-green-400'
                        : 'text-red-400 rotate-180'
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      metric.trend === 'up' ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {metric.change}
                  </span>
                  <span className="text-xs text-dark-500 ml-1">vs last week</span>
                </div>
              </div>
              <div
                className={`p-3 rounded-xl bg-gradient-to-br ${metric.color} shadow-lg group-hover:shadow-xl transition-shadow`}
              >
                <metric.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Tasks */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display text-dark-100">Recent Tasks</h2>
            <button
              onClick={() => navigate('/tasks')}
              className="text-sm text-primary-400 hover:text-primary-300 font-medium flex items-center gap-1"
            >
              View All
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {recentTasks.length === 0 ? (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-dark-600 mx-auto mb-3" />
                <p className="text-dark-400">No tasks yet</p>
                <Button
                  size="sm"
                  onClick={() => navigate('/tasks/new')}
                  className="mt-4"
                >
                  Create First Task
                </Button>
              </div>
            ) : (
              recentTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  onClick={() => navigate(`/tasks/${task.id}`)}
                  className="p-4 bg-dark-800/50 rounded-lg hover:bg-dark-800 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-mono text-xs text-primary-400">
                          {task.task_key}
                        </p>
                        <Badge variant={task.priority} className={getPriorityBadge(task.priority)}>
                          {task.priority}
                        </Badge>
                      </div>
                      <p className="text-dark-100 group-hover:text-white transition-colors">
                        {task.title}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-dark-400">{task.board?.name || 'No Status'}</span>
                    {task.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar user={task.assignee} size="sm" />
                        <span className="text-dark-400">
                          {task.assignee.full_name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-dark-500">Unassigned</span>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>

        {/* Team Activity */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display text-dark-100">Team Activity</h2>
            <Users className="w-5 h-5 text-dark-400" />
          </div>

          <div className="space-y-4">
            {[
              {
                user: 'Sarah Wilson',
                action: 'completed',
                task: 'PROJ-123',
                time: '5 minutes ago',
              },
              {
                user: 'Mike Johnson',
                action: 'created',
                task: 'PROJ-124',
                time: '15 minutes ago',
              },
              {
                user: 'Emma Davis',
                action: 'commented on',
                task: 'PROJ-125',
                time: '1 hour ago',
              },
              {
                user: 'John Smith',
                action: 'assigned',
                task: 'PROJ-126',
                time: '2 hours ago',
              },
            ].map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="flex items-start gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-pink-600 flex-shrink-0 flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {activity.user.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-dark-100">
                    <span className="font-medium">{activity.user}</span>{' '}
                    {activity.action}{' '}
                    <span className="text-primary-400">{activity.task}</span>
                  </p>
                  <p className="text-xs text-dark-500 mt-1">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Projects Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display text-dark-100">Active Projects</h2>
          <button
            onClick={() => navigate('/projects')}
            className="text-sm text-primary-400 hover:text-primary-300 font-medium flex items-center gap-1"
          >
            View All
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentProjects.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Calendar className="w-12 h-12 text-dark-600 mx-auto mb-3" />
              <p className="text-dark-400 mb-4">No projects yet</p>
              <Button onClick={() => navigate('/projects/new')}>
                Create First Project
              </Button>
            </div>
          ) : (
            recentProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="card-glow cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-pink-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-display text-lg">
                      {project.key}
                    </span>
                  </div>
                  <Badge variant={project.status === 'active' ? 'success' : 'warning'}>
                    {project.status}
                  </Badge>
                </div>
                <h3 className="text-lg font-semibold text-dark-100 mb-2">
                  {project.name}
                </h3>
                <p className="text-sm text-dark-400 mb-4 line-clamp-2">
                  {project.description || 'No description'}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-dark-500">
                    {project.task_count || 0} tasks
                  </span>
                  <div className="flex -space-x-2">
                    {project.members_detail?.slice(0, 3).map((member) => (
                      <Avatar
                        key={member.id}
                        user={member.user}
                        size="sm"
                        className="ring-2 ring-dark-900"
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Calendar Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-display text-dark-100">Upcoming Deadlines</h2>
          <Calendar className="w-5 h-5 text-dark-400" />
        </div>

        <div className="space-y-3">
          {[
            { task: 'Design System Update', date: 'Today', project: 'DESIGN' },
            { task: 'API Integration', date: 'Tomorrow', project: 'BACKEND' },
            { task: 'User Testing', date: 'Dec 28', project: 'RESEARCH' },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              className="flex items-center justify-between p-4 bg-dark-800/50 rounded-lg hover:bg-dark-800 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                <div>
                  <p className="text-dark-100 font-medium">{item.task}</p>
                  <p className="text-sm text-dark-400 mt-0.5">{item.project}</p>
                </div>
              </div>
              <Badge variant={item.date === 'Today' ? 'danger' : 'warning'}>
                {item.date}
              </Badge>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;