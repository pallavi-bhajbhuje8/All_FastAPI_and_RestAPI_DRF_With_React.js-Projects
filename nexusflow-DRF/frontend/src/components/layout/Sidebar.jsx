import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Zap,
  Home,
  Search,
  MessageCircle,
  Bell,
  User,
  BarChart3,
  LogOut,
  Bookmark,
  Sparkles,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useNotificationStore } from '../../store/notificationStore'
import NotificationPanel from '../notifications/NotificationPanel'
import toast from 'react-hot-toast'

const navItems = [
  { icon: Home,          label: 'Feed',        path: '/feed' },
  { icon: Search,        label: 'Explore',     path: '/explore' },
  { icon: MessageCircle, label: 'Messages',    path: '/chat' },
  { icon: Bookmark,      label: 'Bookmarks',   path: '/bookmarks' },
  { icon: BarChart3,     label: 'Dashboard',   path: '/dashboard' },
  { icon: Sparkles,      label: 'Feature Lab', path: '/features' },
]

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const { unreadCount, toggleOpen, isOpen } = useNotificationStore()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  const handleLogout = async () => {
    await logout()
    toast.success('Signed out successfully')
    navigate('/login')
  }

  return (
    <div
      className="h-full flex flex-col py-6 glass-strong border-r transition-all duration-300"
      style={{
        borderColor: 'var(--border)',
        width: collapsed ? '72px' : '260px',
        paddingLeft: collapsed ? '12px' : '16px',
        paddingRight: collapsed ? '12px' : '16px',
      }}
    >
      {/* Logo */}
      <div className={`flex items-center mb-10 ${collapsed ? 'justify-center' : 'gap-3 px-1'}`}>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, var(--accent), var(--plasma))',
            boxShadow: '0 0 20px rgba(124,92,252,0.4)',
          }}
        >
          <Zap size={18} className="text-white" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="font-display font-bold text-xl"
            style={{ color: 'var(--text-primary)' }}
          >
            NexusFlow
          </motion.span>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item, i) => (
          <motion.div
            key={item.path}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <NavLink
              to={item.path}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`
              }
            >
              <item.icon size={20} />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </NavLink>
          </motion.div>
        ))}

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.36 }}
        >
          <button
            onClick={toggleOpen}
            title={collapsed ? 'Notifications' : undefined}
            className={`sidebar-item w-full relative ${isOpen ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
          >
            <div className="relative">
              <Bell size={20} />
              {unreadCount > 0 && (
                <span
                  className="notification-badge text-white"
                  style={{ fontSize: '9px' }}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </div>
            {!collapsed && <span>Notifications</span>}
          </button>
        </motion.div>

        {/* Profile */}
        {user && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.42 }}
          >
            <NavLink
              to={`/profile/${user.username}`}
              title={collapsed ? 'Profile' : undefined}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`
              }
            >
              <User size={20} />
              {!collapsed && <span>Profile</span>}
            </NavLink>
          </motion.div>
        )}
      </nav>

      {/* Notification Panel */}
      {isOpen && <NotificationPanel />}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center w-8 h-8 rounded-lg mb-4 mx-auto transition-all"
        style={{
          color: 'var(--text-secondary)',
          border: '1px solid var(--border)',
          background: 'transparent',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = 'rgba(124,92,252,0.1)'
          e.currentTarget.style.color = 'var(--accent)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = 'var(--text-secondary)'
        }}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* User card */}
      {user && (
        <div className="mt-2">
          <div
            className={`flex items-center p-3 rounded-xl cursor-pointer hover:bg-white/5 transition-colors group ${collapsed ? 'justify-center' : 'gap-3'}`}
          >
            <div className="avatar-ring flex-shrink-0">
              <img
                src={
                  user.avatar_url ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
                }
                alt={user.username}
                className="w-8 h-8 rounded-full object-cover"
              />
            </div>
            {!collapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {user.display_name || user.username}
                  </p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                    @{user.username}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-white/5 transition-all"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--ember)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
                >
                  <LogOut size={14} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}