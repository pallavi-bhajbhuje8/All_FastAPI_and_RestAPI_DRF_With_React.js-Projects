import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  BarChart3,
  Settings,
  MessageSquare,
  Box,
  ChevronLeft,
  Briefcase,
} from 'lucide-react';
import { cn } from '@utils/helpers';
import { toggleSidebar } from '@store/uiSlice';
import Avatar from '@components/common/Avatar';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Workspaces', href: '/workspaces', icon: Briefcase },
  { name: 'Projects', href: '/projects', icon: FolderKanban },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare },
  { name: 'Board', href: '/board', icon: Box },
  { name: 'Team', href: '/team', icon: Users },
  { name: 'Chat', href: '/chat', icon: MessageSquare },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Settings', href: '/settings', icon: Settings },
];

const Sidebar = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { sidebarOpen } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: sidebarOpen ? 0 : '-100%',
          width: sidebarOpen ? 256 : 0,
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={cn(
          'fixed left-0 top-0 h-full bg-dark-900 border-r border-dark-800 z-50',
          'lg:translate-x-0 lg:static'
        )}
      >
        <div className="flex flex-col h-full w-64">
          {/* Logo */}
          <div className="p-6 border-b border-dark-800">
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-600/20">
                <span className="font-display text-xl text-white">N</span>
              </div>
              <div>
                <h1 className="text-xl font-display text-white tracking-tight">
                  NEXUS
                </h1>
                <p className="text-xs text-dark-400 font-mono">PROJECT.MGMT</p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
            {navigation.map((item, index) => {
              const isActive = location.pathname === item.href;
              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    to={item.href}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                      'hover:bg-dark-800 group relative',
                      isActive && 'bg-primary-600/10 text-primary-400'
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute left-0 w-1 h-8 bg-primary-500 rounded-r-full"
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                      />
                    )}
                    <item.icon
                      className={cn(
                        'w-5 h-5 transition-colors',
                        isActive
                          ? 'text-primary-400'
                          : 'text-dark-400 group-hover:text-dark-200'
                      )}
                    />
                    <span
                      className={cn(
                        'font-medium transition-colors',
                        isActive
                          ? 'text-primary-400'
                          : 'text-dark-300 group-hover:text-dark-100'
                      )}
                    >
                      {item.name}
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-dark-800">
            <Link
              to="/settings/profile"
              className="flex items-center gap-3 p-3 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors"
            >
              <Avatar user={user} size="md" showStatus status="online" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark-100 truncate">
                  {user?.full_name || user?.username}
                </p>
                <p className="text-xs text-dark-400 truncate">{user?.email}</p>
              </div>
            </Link>
          </div>

          {/* Collapse button (desktop) */}
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="hidden lg:flex items-center justify-center p-2 border-t border-dark-800 hover:bg-dark-800 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-dark-400" />
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;