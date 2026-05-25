import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LogOut, ChevronLeft, Zap, TrendingUp } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTasks } from '../../context/TaskContext'
import DynamicIcon from '../ui/DynamicIcon'
import ProgressRing from '../ui/ProgressRing'
import clsx from 'clsx'

// Navigation items with dynamic icons
const NAV_ITEMS = [
  { path: '/dashboard', icon: 'LayoutDashboard', label: 'Dashboard', color: '#8B5CF6' },
  { path: '/board', icon: 'Kanban', label: 'Board', color: '#22D3EE' },
  { path: '/tasks', icon: 'ListTodo', label: 'All Tasks', color: '#34D399' },
  { path: '/calendar', icon: 'Calendar', label: 'Calendar', color: '#FBBF24' },
  { path: '/analytics', icon: 'BarChart3', label: 'Analytics', color: '#FB7185' },
  { path: '/profile', icon: 'User', label: 'Profile', color: '#A78BFA' },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout, stats } = useAuth()
  const { categories, tasks } = useTasks()
  const navigate = useNavigate()
  const [hoveredItem, setHoveredItem] = useState(null)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const initials = user
    ? (user.first_name?.[0] || user.email?.[0] || 'U').toUpperCase()
    : 'U'

  const completionRate = stats?.completion_rate || 0

  return (
    <aside
      className={clsx(
        'relative flex flex-col h-screen transition-all duration-300 ease-out flex-shrink-0',
        'border-r border-white/[0.04]',
        collapsed ? 'w-[72px]' : 'w-[260px]'
      )}
      style={{ background: 'linear-gradient(180deg, #0D0D1A 0%, #0A0A12 100%)' }}
    >
      {/* Logo */}
      <div className={clsx(
        'flex items-center h-16 px-4 border-b border-white/[0.04] flex-shrink-0',
        collapsed ? 'justify-center' : 'gap-3'
      )}>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #7C3AED, #22D3EE)' }}
        >
          <DynamicIcon name="Zap" size={17} className="text-white" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white leading-none"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              TaskFlow
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[9px] text-violet-400/70 font-mono tracking-widest uppercase">Pro</span>
              <div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[9px] text-emerald-400/60 font-mono">Live</span>
            </div>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-[68px] w-6 h-6 rounded-full flex items-center justify-center z-10
          border border-white/[0.08] hover:border-violet-500/40 transition-all duration-200 group"
        style={{ background: '#1A1A2E' }}
      >
        <ChevronLeft className={clsx(
          'w-3 h-3 text-white/40 group-hover:text-violet-400 transition-all duration-300',
          collapsed && 'rotate-180'
        )} />
      </button>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {!collapsed && (
          <p className="text-[9px] uppercase tracking-widest text-white/15 px-3 pb-2 font-mono">
            Navigation
          </p>
        )}

        {NAV_ITEMS.map(({ path, icon, label, color }) => (
          <NavLink
            key={path}
            to={path}
            onMouseEnter={() => setHoveredItem(path)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            {({ isActive }) => (
              <div className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer',
                'relative overflow-hidden',
                isActive
                  ? 'text-white'
                  : 'text-white/45 hover:text-white/80',
                collapsed && 'justify-center px-0',
              )}>
                {/* Active / hover background */}
                <div className={clsx(
                  'absolute inset-0 rounded-xl transition-all duration-200',
                  isActive
                    ? 'opacity-100'
                    : hoveredItem === path ? 'opacity-100' : 'opacity-0'
                )}
                  style={{
                    background: isActive
                      ? `linear-gradient(135deg, ${color}18, ${color}08)`
                      : 'rgba(255,255,255,0.04)',
                    border: isActive ? `1px solid ${color}25` : '1px solid transparent',
                  }}
                />

                {/* Active indicator bar */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-r-full"
                    style={{ background: color }} />
                )}

                {/* Icon */}
                <div className="relative flex-shrink-0">
                  <DynamicIcon
                    name={icon}
                    size={18}
                    style={{ color: isActive ? color : undefined }}
                    strokeWidth={isActive ? 2 : 1.7}
                  />
                  {/* Task count badge */}
                  {path === '/tasks' && tasks.length > 0 && !collapsed && isActive && (
                    <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center"
                      style={{ background: color, fontSize: '8px', color: 'white', fontWeight: 700 }}>
                      {tasks.length > 9 ? '9+' : tasks.length}
                    </div>
                  )}
                </div>

                {/* Label */}
                {!collapsed && (
                  <span className="text-sm font-medium relative"
                    style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {label}
                  </span>
                )}

                {/* Collapsed tooltip */}
                {collapsed && hoveredItem === path && (
                  <div className="absolute left-full ml-2 px-3 py-1.5 rounded-xl text-xs font-medium
                    text-white whitespace-nowrap z-50 pointer-events-none"
                    style={{
                      background: '#1A1A2E',
                      border: '1px solid rgba(255,255,255,0.08)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    }}>
                    {label}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1
                      border-4 border-transparent border-r-white/10" />
                  </div>
                )}
              </div>
            )}
          </NavLink>
        ))}

        {/* Categories section */}
        {!collapsed && categories.length > 0 && (
          <div className="pt-4">
            <p className="text-[9px] uppercase tracking-widest text-white/15 px-3 pb-2 font-mono">
              Categories
            </p>
            <div className="space-y-0.5">
              {categories.slice(0, 6).map(cat => (
                <div key={cat.id}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs
                    text-white/40 hover:text-white/70 hover:bg-white/[0.03] transition-all cursor-pointer group">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-all"
                    style={{ background: `${cat.color}15` }}>
                    <DynamicIcon
                      name={cat.icon || 'FolderOpen'}
                      size={12}
                      style={{ color: cat.color }}
                    />
                  </div>
                  <span className="flex-1 truncate"
                    style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {cat.name}
                  </span>
                  <span className="text-[10px] text-white/20 font-mono group-hover:text-white/40 transition-colors">
                    {cat.task_count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Progress section */}
      {!collapsed && (
        <div className="px-4 pb-3">
          <div className="rounded-2xl p-4 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(34,211,238,0.06) 100%)',
              border: '1px solid rgba(139,92,246,0.15)',
            }}>
            <div className="flex items-center gap-3">
              <ProgressRing
                value={completionRate}
                size={52}
                strokeWidth={4}
                color="#8B5CF6"
              />
              <div>
                <p className="text-xs font-bold text-white/80"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Progress
                </p>
                <p className="text-[11px] text-white/35 mt-0.5">
                  {stats?.completed || 0} of {stats?.total || 0} done
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User + Logout */}
      <div className={clsx(
        'border-t border-white/[0.04] p-3 flex-shrink-0',
        collapsed ? 'items-center' : ''
      )}>
        <div className={clsx(
          'flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-all hover:bg-white/[0.04]',
          collapsed && 'justify-center'
        )}>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #22D3EE)' }}
          >
            {initials}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white/90 truncate leading-none mb-0.5"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {user?.first_name || user?.username || 'User'}
              </p>
              <p className="text-[11px] text-white/30 truncate">{user?.email}</p>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          onMouseEnter={() => setHoveredItem('logout')}
          onMouseLeave={() => setHoveredItem(null)}
          className={clsx(
            'relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 mt-1',
            'text-white/35 hover:text-rose-400 hover:bg-rose-500/[0.08]',
            collapsed && 'justify-center px-0'
          )}
        >
          <DynamicIcon name="LogOut" size={16} strokeWidth={1.8} />
          {!collapsed && (
            <span className="text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Logout
            </span>
          )}
          {collapsed && hoveredItem === 'logout' && (
            <div className="absolute left-full ml-2 px-3 py-1.5 rounded-xl text-xs text-white whitespace-nowrap z-50"
              style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)' }}>
              Logout
            </div>
          )}
        </button>
      </div>
    </aside>
  )
}