

import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { projectService } from '../services/projectService'
import { taskService } from '../services/taskService'
import { organizationService } from '../services/organizationService'
import { useApi } from '../hooks/useApi'

export default function DashboardPage() {
    // Inside component, add state:
const [showCreateProject, setShowCreateProject] = useState(false)
const [showInviteTeam, setShowInviteTeam] = useState(false)
const [currentOrgId, setCurrentOrgId] = useState(null)
  const { user } = useSelector((state) => state.auth)
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeTasks: 0,
    teamMembers: 0,
    completedTasks: 0
  })
  const [recentProjects, setRecentProjects] = useState([])
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        
        // Fetch projects
        const projectsData = await projectService.getProjects()
        const projects = projectsData.results || []
        setRecentProjects(projects.slice(0, 4))
        
        // Fetch organizations to get team count
        const orgsData = await organizationService.getOrganizations()
        const orgs = orgsData.results || []
        const totalMembers = orgs.reduce((sum, org) => sum + (org.member_count || 0), 0)
        
        // Update stats (would come from API in production)
        setStats({
          totalProjects: projects.length,
          activeTasks: 48, // This would come from tasks API
          teamMembers: totalMembers || 8,
          completedTasks: 234
        })

        // Mock activity data (would come from analytics API)
        setRecentActivity([
          { id: 1, user: 'John Doe', action: 'completed', item: 'Homepage Design', time: '5m ago', avatar: 'JD', color: 'from-blue-500 to-cyan-500' },
          { id: 2, user: 'Jane Smith', action: 'commented on', item: 'API Bug Fix', time: '12m ago', avatar: 'JS', color: 'from-purple-500 to-pink-500' },
          { id: 3, user: 'Mike Wilson', action: 'created', item: 'New Sprint', time: '1h ago', avatar: 'MW', color: 'from-green-500 to-emerald-500' },
        ])

        setLoading(false)
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4 }
  }

  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-73px)]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Welcome Header */}
      <motion.div {...fadeIn} className="mb-8">
        <h1 className="text-5xl font-bold mb-2">
          <span className="bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
            Welcome back, {user?.first_name || 'User'}!
          </span>
        </h1>
        <p className="text-gray-400 text-lg">Here's what's happening with your projects today.</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { title: 'Total Projects', value: stats.totalProjects, change: '+12%', icon: '📁', color: 'from-blue-500 to-cyan-500', bgGlow: 'bg-blue-500/10' },
          { title: 'Active Tasks', value: stats.activeTasks, change: '+23%', icon: '✅', color: 'from-purple-500 to-pink-500', bgGlow: 'bg-purple-500/10' },
          { title: 'Team Members', value: stats.teamMembers, change: '+8%', icon: '👥', color: 'from-green-500 to-emerald-500', bgGlow: 'bg-green-500/10' },
          { title: 'Completed', value: stats.completedTasks, change: '+45%', icon: '🎯', color: 'from-orange-500 to-red-500', bgGlow: 'bg-orange-500/10' },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="relative group"
          >
            <div className={`absolute inset-0 ${stat.bgGlow} blur-xl group-hover:blur-2xl transition-all duration-500`}></div>
            <div className="relative bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">{stat.icon}</span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full bg-gradient-to-r ${stat.color} text-white`}>
                  {stat.change}
                </span>
              </div>
              <h3 className="text-gray-400 text-sm font-medium mb-1">{stat.title}</h3>
              <p className="text-4xl font-bold text-white">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Recent Projects</h2>
            <Link to="/projects" className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-2">
              View all
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          
          <div className="space-y-4">
            {recentProjects.length > 0 ? (
              recentProjects.map((project, idx) => (
                <Link
                  key={project.id}
                  to={`/project/${project.id}`}
                  className="group bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800 transition-all cursor-pointer border border-gray-700 hover:border-gray-600 block"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-semibold group-hover:text-blue-400 transition-colors">{project.name}</h3>
                    <span className="text-xs px-3 py-1 rounded-full bg-gray-700 text-gray-300 capitalize">{project.status}</span>
                  </div>
                  <p className="text-sm text-gray-400 mb-3">{project.description || 'No description'}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">{project.member_count || 0} members</span>
                    <span className="text-sm font-semibold text-green-400">{project.progress || 0}% complete</span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-400 mb-4">No projects yet</p>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Create Your First Project
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Activity Feed */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Activity Feed</h2>
          <div className="space-y-4">
            {recentActivity.map((activity, idx) => (
              <div key={activity.id} className="flex items-start gap-3 pb-4 border-b border-gray-800 last:border-0">
                <div className={`w-10 h-10 bg-gradient-to-br ${activity.color} rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                  {activity.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300">
                    <span className="font-semibold text-white">{activity.user}</span>
                    {' '}{activity.action}{' '}
                    <span className="text-blue-400">{activity.item}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6"
      >
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-4 md:mb-0">
            <h3 className="text-2xl font-bold text-white mb-2">Ready to boost productivity?</h3>
            <p className="text-blue-100">Create a new project or invite team members to get started</p>
          </div>
          <div className="flex gap-3">
            <button className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors">
              New Project
            </button>
            <Link to="/team" className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-400 transition-colors border border-blue-400">
              Invite Team
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}