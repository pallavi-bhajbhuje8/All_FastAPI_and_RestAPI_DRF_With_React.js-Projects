import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { organizationService } from '../services/organizationService'
import { projectService } from '../services/projectService'
import toast from 'react-hot-toast'

export default function WorkspacePage() {
  const { workspaceId } = useParams()
  const [workspace, setWorkspace] = useState(null)
  const [projects, setProjects] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (workspaceId) {
      fetchWorkspaceData()
    }
  }, [workspaceId])

  const fetchWorkspaceData = async () => {
    try {
      setLoading(true)
      
      // Fetch workspace details
      const workspaceData = await organizationService.getOrganization(workspaceId)
      setWorkspace(workspaceData)

      // Fetch workspace projects
      const projectsData = await projectService.getProjects(workspaceId)
      setProjects(projectsData.results || [])

      // Fetch workspace members
      const membersData = await organizationService.getMembers(workspaceId)
      setMembers(membersData.results || [])

      setLoading(false)
    } catch (error) {
      console.error('Error fetching workspace:', error)
      toast.error('Failed to load workspace')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading workspace...</p>
        </div>
      </div>
    )
  }

  if (!workspace) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-white mb-2">Workspace not found</h2>
          <Link to="/dashboard" className="text-blue-400 hover:text-blue-300">
            Return to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-8">
      {/* Workspace Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-5xl font-bold text-white mb-2">{workspace.name}</h1>
            <p className="text-gray-400 text-lg">{workspace.description}</p>
          </div>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Workspace Settings
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Projects', value: projects.length, icon: '📁', color: 'from-blue-500 to-cyan-500' },
          { label: 'Members', value: members.length, icon: '👥', color: 'from-purple-500 to-pink-500' },
          { label: 'Active Tasks', value: projects.reduce((acc, p) => acc + (p.task_count || 0), 0), icon: '✅', color: 'from-green-500 to-emerald-500' },
          { label: 'Completed', value: projects.reduce((acc, p) => acc + (p.completed_tasks || 0), 0), icon: '🎯', color: 'from-orange-500 to-red-500' },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6"
          >
            <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-2xl mb-4`}>
              {stat.icon}
            </div>
            <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
            <p className="text-4xl font-bold text-white">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Projects</h2>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            + New Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-12 text-center">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
            <p className="text-gray-400">Create your first project to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link
                  to={`/project/${project.id}`}
                  className="block bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all hover:scale-105"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl" style={{ backgroundColor: project.color }}>
                      {project.icon || '📁'}
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">{project.name}</h3>
                      <p className="text-xs text-gray-500">{project.key}</p>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">{project.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">{project.task_count || 0} tasks</span>
                    <span className={`text-xs px-3 py-1 rounded-full ${
                      project.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Team Members */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6">Team Members</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {members.map((member, idx) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  {member.user?.first_name?.[0]}{member.user?.last_name?.[0]}
                </div>
                <div>
                  <h3 className="text-white font-semibold">{member.user?.first_name} {member.user?.last_name}</h3>
                  <p className="text-xs text-gray-500">{member.role}</p>
                </div>
              </div>
              <p className="text-sm text-gray-400">{member.user?.email}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}