import React from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  Activity,
  Users,
} from 'lucide-react';

const metrics = [
  {
    name: 'Active Tasks',
    value: '24',
    change: '+12%',
    trend: 'up',
    icon: Activity,
    color: 'from-primary-600 to-primary-400',
  },
  {
    name: 'Completed',
    value: '156',
    change: '+8%',
    trend: 'up',
    icon: CheckCircle2,
    color: 'from-green-600 to-green-400',
  },
  {
    name: 'In Progress',
    value: '12',
    change: '-3%',
    trend: 'down',
    icon: Clock,
    color: 'from-amber-600 to-amber-400',
  },
  {
    name: 'Overdue',
    value: '3',
    change: '-25%',
    trend: 'down',
    icon: AlertCircle,
    color: 'from-red-600 to-red-400',
  },
];

const recentTasks = [
  {
    id: 'PROJ-123',
    title: 'Implement user authentication',
    status: 'In Progress',
    priority: 'High',
    assignee: 'John Doe',
  },
  {
    id: 'PROJ-124',
    title: 'Design landing page',
    status: 'Review',
    priority: 'Medium',
    assignee: 'Jane Smith',
  },
  {
    id: 'PROJ-125',
    title: 'Fix bug in payment module',
    status: 'Done',
    priority: 'Critical',
    assignee: 'Mike Johnson',
  },
];

const Dashboard = () => {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-4xl font-display text-gradient from-primary-400 to-pink-400">
          Command Center
        </h1>
        <p className="text-dark-400 font-mono text-sm">
          Welcome back, John. Here's what's happening with your projects.
        </p>
      </motion.div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.name}
            whileHover={{ scale: 1.02, y: -4 }}
            className="card-glow group cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-dark-400 mb-1">{metric.name}</p>
                <p className="text-3xl font-display text-dark-100">{metric.value}</p>
                <div className="flex items-center gap-1 mt-2">
                  <TrendingUp
                    className={`w-4 h-4 ${
                      metric.trend === 'up' ? 'text-green-400' : 'text-red-400 rotate-180'
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      metric.trend === 'up' ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {metric.change}
                  </span>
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
      
      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display text-dark-100">Recent Tasks</h2>
            <button className="text-sm text-primary-400 hover:text-primary-300 font-medium">
              View All
            </button>
          </div>
          
          <div className="space-y-3">
            {recentTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="p-4 bg-dark-800/50 rounded-lg hover:bg-dark-800 transition-colors cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-mono text-xs text-primary-400 mb-1">{task.id}</p>
                    <p className="text-dark-100 group-hover:text-white transition-colors">
                      {task.title}
                    </p>
                  </div>
                  <span
                    className={`badge ${
                      task.priority === 'Critical'
                        ? 'badge-danger'
                        : task.priority === 'High'
                        ? 'badge-warning'
                        : 'badge-primary'
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-dark-400">{task.status}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-600 to-pink-600" />
                    <span className="text-dark-400">{task.assignee}</span>
                  </div>
                </div>
              </motion.div>
            ))}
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
            {[1, 2, 3, 4].map((item, index) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="flex items-start gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-pink-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-dark-100">
                    <span className="font-medium">Sarah Wilson</span> completed{' '}
                    <span className="text-primary-400">PROJ-{120 + item}</span>
                  </p>
                  <p className="text-xs text-dark-500 mt-1">
                    {item * 5} minutes ago
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;