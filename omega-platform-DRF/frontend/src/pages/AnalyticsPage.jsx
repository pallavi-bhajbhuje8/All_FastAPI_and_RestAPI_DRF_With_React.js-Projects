import { motion } from 'framer-motion'

export default function AnalyticsPage() {
  const metrics = [
    { label: 'Completion Rate', value: '87%', change: '+12%', trend: 'up', color: 'from-green-500 to-emerald-500' },
    { label: 'Avg. Task Time', value: '4.2h', change: '-8%', trend: 'down', color: 'from-blue-500 to-cyan-500' },
    { label: 'Team Velocity', value: '45', change: '+23%', trend: 'up', color: 'from-purple-500 to-pink-500' },
    { label: 'Active Projects', value: '12', change: '+3', trend: 'up', color: 'from-orange-500 to-red-500' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-5xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
          Analytics
        </h1>
        <p className="text-gray-400 text-lg">Track your team's performance and productivity</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((metric, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all"
          >
            <div className={`w-12 h-12 bg-gradient-to-br ${metric.color} rounded-xl flex items-center justify-center mb-4`}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <p className="text-gray-400 text-sm mb-2">{metric.label}</p>
            <div className="flex items-end justify-between">
              <p className="text-4xl font-bold text-white">{metric.value}</p>
              <span className={`text-sm font-semibold ${metric.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                {metric.change}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Task Completion Chart */}
        <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Task Completion Trend</h2>
          <div className="h-64 flex items-end justify-between gap-2">
            {[65, 45, 78, 82, 60, 88, 92].map((height, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-gray-800 rounded-t-lg relative overflow-hidden group cursor-pointer" style={{ height: `${height}%` }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-600 to-purple-600 group-hover:from-blue-500 group-hover:to-purple-500 transition-all"></div>
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                    {height}%
                  </div>
                </div>
                <span className="text-xs text-gray-500">Day {idx + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Team Performance */}
        <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Team Performance</h2>
          <div className="space-y-4">
            {[
              { name: 'John Doe', tasks: 45, progress: 85, color: 'from-blue-500 to-cyan-500' },
              { name: 'Jane Smith', tasks: 38, progress: 72, color: 'from-purple-500 to-pink-500' },
              { name: 'Mike Wilson', tasks: 32, progress: 68, color: 'from-green-500 to-emerald-500' },
              { name: 'Sarah Lee', tasks: 28, progress: 58, color: 'from-orange-500 to-red-500' },
            ].map((member, idx) => (
              <div key={idx} className="bg-gray-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-semibold">{member.name}</span>
                  <span className="text-sm text-gray-400">{member.tasks} tasks</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${member.color} transition-all duration-500`} style={{ width: `${member.progress}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Project Status */}
      <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-6">Project Status Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { status: 'On Track', count: 8, percentage: 67, color: 'bg-green-500' },
            { status: 'At Risk', count: 3, percentage: 25, color: 'bg-yellow-500' },
            { status: 'Delayed', count: 1, percentage: 8, color: 'bg-red-500' },
          ].map((stat, idx) => (
            <div key={idx} className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="none" className="text-gray-700" />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    strokeDashoffset={`${2 * Math.PI * 56 * (1 - stat.percentage / 100)}`}
                    className={stat.color.replace('bg-', 'text-')}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">{stat.count}</span>
                </div>
              </div>
              <h3 className="text-white font-semibold mb-1">{stat.status}</h3>
              <p className="text-gray-400 text-sm">{stat.percentage}% of projects</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}