import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, MessageSquare, BarChart3,
  Settings, LogOut, Heart, Stethoscope, FileText,
  Pill, DollarSign, Activity, Brain, CalendarDays,
  Bell, Target, Users, FlaskConical
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';
import useNotificationStore from '../store/notificationStore';
import { wsClient } from '../websocket/wsClient';
import clsx from 'clsx';

const NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { path: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/appointments', icon: Calendar,        label: 'Appointments' },
      { path: '/calendar',     icon: CalendarDays,    label: 'Calendar' },
      { path: '/doctors',      icon: Stethoscope,     label: 'Doctors' },
      { path: '/queue',        icon: Users,           label: 'Queue' },
    ]
  },
  {
    label: 'Health',
    items: [
      { path: '/health',          icon: Activity,    label: 'Health Records' },
      { path: '/symptom-checker', icon: Brain,       label: 'Symptom Checker' },
      { path: '/prescriptions',   icon: Pill,        label: 'Prescriptions' },
      { path: '/reminders',       icon: Bell,        label: 'Reminders' },
      { path: '/goals',           icon: Target,      label: 'Health Goals' },
    ]
  },
  {
    label: 'Finance & Comms',
    items: [
      { path: '/billing',   icon: DollarSign,    label: 'Billing' },
      { path: '/chat',      icon: MessageSquare, label: 'Messages' },
      { path: '/analytics', icon: BarChart3,     label: 'Analytics' },
    ]
  },
  {
    label: 'Account',
    items: [
      { path: '/settings', icon: Settings, label: 'Settings' },
    ]
  },
];

function Sidebar() {
  const { user, logout } = useAuthStore();
  const { conversations } = useChatStore();
  const { unreadCount } = useNotificationStore();
  const navigate = useNavigate();

  const totalUnreadMessages = conversations.reduce((s, c) => s + (c.unread_count || 0), 0);
  const getBadge = (label) => {
    if (label === 'Messages')  return totalUnreadMessages;
    if (label === 'Dashboard') return unreadCount;
    return 0;
  };

  const handleLogout = () => {
    wsClient.disconnect();
    logout();
    navigate('/login');
  };

  const roleColors = {
    admin:    'text-yellow-400 bg-yellow-500/15',
    provider: 'text-teal-400 bg-teal-500/15',
    user:     'text-brand-400 bg-brand-500/15',
  };

  return (
    <div className="w-64 bg-surface-card border-r border-surface-border flex flex-col h-full flex-shrink-0">
      {/* Logo */}
      <div className="p-5 border-b border-surface-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-teal-500 rounded-xl flex items-center justify-center shadow-glow">
            <Heart className="w-4 h-4 text-white" fill="white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-white text-lg leading-none">MEDEVIO</h1>
            <p className="text-muted text-xs mt-0.5">Healthcare Platform</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3">
        {NAV_SECTIONS.map(section => (
          <div key={section.label} className="px-3 mb-4">
            <p className="text-xs font-bold text-muted uppercase tracking-widest px-1 mb-1.5">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map(({ path, icon: Icon, label }) => {
                const badge = getBadge(label);
                return (
                  <NavLink key={path} to={path}>
                    {({ isActive }) => (
                      <div className={clsx('sidebar-item', isActive && 'active')}>
                        <div className="relative">
                          <Icon className="w-4 h-4" />
                          {badge > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold leading-none">
                              {badge > 9 ? '9+' : badge}
                            </span>
                          )}
                        </div>
                        <span className="text-sm">{label}</span>
                      </div>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-surface-border">
        <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-elevated transition-all cursor-pointer mb-1">
          <div className="relative">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-teal-500 rounded-full flex items-center justify-center text-sm font-bold text-white">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-surface-card" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.full_name}</p>
            <span className={clsx('text-xs px-1.5 py-0.5 rounded-md font-medium', roleColors[user?.role])}>
              {user?.role}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;