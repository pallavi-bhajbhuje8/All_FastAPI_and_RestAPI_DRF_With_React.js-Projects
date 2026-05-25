import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  Bell,
  Search,
  Plus,
  Command,
  Settings,
  LogOut,
  User,
} from 'lucide-react';
import { toggleSidebar } from '@store/uiSlice';
import { logout } from '@store/authSlice';
import { markAsRead } from '@store/notificationSlice';
import Button from '@components/common/Button';
import Avatar from '@components/common/Avatar';
import Dropdown, { DropdownItem } from '@components/common/Dropdown';
import { formatRelativeTime } from '@utils/helpers';

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { notifications, unreadCount } = useSelector((state) => state.notification);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleNotificationClick = (notification) => {
    dispatch(markAsRead(notification.id));
    setShowNotifications(false);
    // Navigate based on notification type
    if (notification.data?.task_id) {
      navigate(`/tasks/${notification.data.task_id}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 glass border-b border-dark-800">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left section */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="lg:hidden p-2 hover:bg-dark-800 rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5 text-dark-300" />
          </button>

          {/* Search */}
          <button
            onClick={() => setShowSearch(true)}
            className="hidden md:flex items-center gap-2 px-4 py-2 bg-dark-800 rounded-lg hover:bg-dark-700 transition-colors group min-w-[300px]"
          >
            <Search className="w-4 h-4 text-dark-400 group-hover:text-dark-200" />
            <span className="text-sm text-dark-400 group-hover:text-dark-200">
              Search tasks, projects...
            </span>
            <kbd className="ml-auto hidden lg:inline-flex items-center gap-1 px-2 py-0.5 bg-dark-900 rounded text-xs text-dark-500 font-mono">
              <Command className="w-3 h-3" />K
            </kbd>
          </button>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => navigate('/tasks/new')}
          >
            <span className="hidden sm:inline">New Task</span>
          </Button>

          {/* Notifications */}
          <Dropdown
            align="right"
            trigger={
              <button className="relative p-2 hover:bg-dark-800 rounded-lg transition-colors">
                <Bell className="w-5 h-5 text-dark-300" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            }
          >
            <div className="w-96">
              <div className="p-4 border-b border-dark-800">
                <h3 className="font-semibold text-dark-100">Notifications</h3>
                <p className="text-xs text-dark-400 mt-1">
                  You have {unreadCount} unread notifications
                </p>
              </div>
              <div className="max-h-96 overflow-y-auto scrollbar-thin">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell className="w-12 h-12 text-dark-600 mx-auto mb-3" />
                    <p className="text-dark-400">No notifications yet</p>
                  </div>
                ) : (
                  notifications.slice(0, 10).map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`p-4 hover:bg-dark-800/50 transition-colors cursor-pointer border-b border-dark-800/50 ${
                        !notification.is_read ? 'bg-primary-600/5' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {!notification.is_read && (
                          <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-dark-100 font-medium">
                            {notification.title}
                          </p>
                          <p className="text-xs text-dark-400 mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-dark-500 mt-2">
                            {formatRelativeTime(notification.created_at)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {notifications.length > 0 && (
                <div className="p-3 border-t border-dark-800">
                  <button className="text-sm text-primary-400 hover:text-primary-300 w-full text-center">
                    View all notifications
                  </button>
                </div>
              )}
            </div>
          </Dropdown>

          {/* User menu */}
          <Dropdown
            align="right"
            trigger={
              <button className="flex items-center gap-2 p-1 hover:bg-dark-800 rounded-lg transition-colors">
                <Avatar user={user} size="sm" />
              </button>
            }
          >
            <div className="py-2">
              <div className="px-4 py-3 border-b border-dark-800">
                <p className="text-sm font-medium text-dark-100">
                  {user?.full_name || user?.username}
                </p>
                <p className="text-xs text-dark-400 mt-0.5">{user?.email}</p>
              </div>
              <DropdownItem
                icon={User}
                onClick={() => navigate('/settings/profile')}
              >
                Profile
              </DropdownItem>
              <DropdownItem
                icon={Settings}
                onClick={() => navigate('/settings')}
              >
                Settings
              </DropdownItem>
              <div className="border-t border-dark-800 my-2" />
              <DropdownItem
                icon={LogOut}
                onClick={handleLogout}
                className="text-red-400 hover:bg-red-600/10"
              >
                Logout
              </DropdownItem>
            </div>
          </Dropdown>
        </div>
      </div>
    </header>
  );
};

export default Header;