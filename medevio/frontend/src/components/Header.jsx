import React, { useState, useEffect, useRef } from 'react';
import { Bell, Search, Wifi, WifiOff, Sun, Moon, Command } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import useNotificationStore from '../store/notificationStore';
import { wsClient } from '../websocket/wsClient';
import GlobalSearch from './GlobalSearch';
import { format } from 'date-fns';

const pageNames = {
  '/dashboard':       'Dashboard',
  '/appointments':    'Appointments',
  '/doctors':         'Find a Doctor',
  '/health':          'Health Records',
  '/prescriptions':   'Prescriptions',
  '/billing':         'Billing',
  '/chat':            'Messages',
  '/analytics':       'Analytics',
  '/settings':        'Settings',
  '/symptom-checker': 'Symptom Checker',
  '/calendar':        'Calendar',
  '/reminders':       'Reminders',
  '/goals':           'Health Goals',
  '/queue':           'Patient Queue',
  '/lab-results':     'Lab Results',
};

function Header() {
  const location = useLocation();
  const { notifications, unreadCount, fetchNotifications, markRead } = useNotificationStore();
  const [showNotif, setShowNotif] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const notifRef = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => setIsConnected(wsClient.isConnected()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = e => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
      if (e.key === 'Escape') setShowSearch(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  const toggleTheme = () => {
    setIsDark(d => {
      const next = !d;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  const notifIcons = {
    booking_confirmed: '📅',
    booking_cancelled: '❌',
    reminder: '⏰',
  };

  return (
    <>
      <header className="bg-surface-card/80 backdrop-blur-xl border-b border-surface-border px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-40">
        <div>
          <h2 className="font-display font-bold text-white text-xl">
            {pageNames[location.pathname] || 'Dashboard'}
          </h2>
          <p className="text-muted text-xs mt-0.5">{format(new Date(), 'EEEE, MMMM d yyyy')}</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Search Button */}
          <button
            onClick={() => setShowSearch(true)}
            className="hidden md:flex items-center gap-2 bg-surface-elevated border border-surface-border rounded-xl px-3 py-2 text-sm text-muted hover:text-white hover:border-brand-500/50 transition-all group"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="text-xs">Search...</span>
            <div className="flex items-center gap-0.5 ml-2 opacity-60 group-hover:opacity-100">
              <kbd className="text-xs bg-surface-card border border-surface-border rounded px-1 font-mono">⌘</kbd>
              <kbd className="text-xs bg-surface-card border border-surface-border rounded px-1 font-mono">K</kbd>
            </div>
          </button>

          {/* Connection Status */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${isConnected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
            {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span className="hidden sm:block">{isConnected ? 'Live' : 'Offline'}</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center bg-surface-elevated rounded-xl border border-surface-border hover:border-brand-500/50 text-secondary hover:text-white transition-all"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="relative w-9 h-9 flex items-center justify-center bg-surface-elevated rounded-xl border border-surface-border hover:border-brand-500/50 transition-all"
            >
              <Bell className="w-4 h-4 text-secondary" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotif && (
              <div className="absolute right-0 top-12 w-80 card shadow-card z-50 animate-slide-up overflow-hidden">
                <div className="p-4 border-b border-surface-border flex items-center justify-between">
                  <h3 className="font-semibold text-white text-sm">Notifications</h3>
                  {unreadCount > 0 && <span className="badge bg-brand-500/20 text-brand-400">{unreadCount} new</span>}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-muted text-sm">No notifications</div>
                  ) : (
                    notifications.slice(0, 10).map(n => (
                      <div
                        key={n.id}
                        onClick={() => markRead(n.id)}
                        className={`p-4 border-b border-surface-border hover:bg-surface-elevated cursor-pointer transition-all ${!n.is_read ? 'bg-brand-500/5' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-base flex-shrink-0">{notifIcons[n.notification_type] || '🔔'}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{n.title}</p>
                            <p className="text-xs text-secondary mt-0.5 truncate">{n.message}</p>
                            <p className="text-xs text-muted mt-1">{format(new Date(n.created_at), 'MMM d, HH:mm')}</p>
                          </div>
                          {!n.is_read && <div className="w-2 h-2 bg-brand-500 rounded-full mt-1 flex-shrink-0" />}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <AnimatePresence>
        {showSearch && <GlobalSearch onClose={() => setShowSearch(false)} />}
      </AnimatePresence>
    </>
  );
}

export default Header;