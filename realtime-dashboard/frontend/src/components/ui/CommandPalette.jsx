import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, LayoutDashboard, MessageSquare, Bell,
  BarChart2, TrendingUp, Settings, LogOut,
  Zap, Hash, Star, Moon, Sun,
} from 'lucide-react';
import { useAuth }  from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import clsx         from 'clsx';

const COMMANDS = [
  { id: 'dashboard',     label: 'Go to Dashboard',     icon: LayoutDashboard, action: 'nav', path: '/',              group: 'Navigation' },
  { id: 'chat',          label: 'Go to Chat',           icon: MessageSquare,   action: 'nav', path: '/chat',          group: 'Navigation' },
  { id: 'notifications', label: 'Go to Notifications',  icon: Bell,            action: 'nav', path: '/notifications', group: 'Navigation' },
  { id: 'analytics',     label: 'Go to Analytics',      icon: BarChart2,       action: 'nav', path: '/analytics',     group: 'Navigation' },
  { id: 'trading',       label: 'Go to Trading',        icon: TrendingUp,      action: 'nav', path: '/trading',       group: 'Navigation' },
  { id: 'screener',      label: 'Open Market Screener', icon: Search,          action: 'nav', path: '/screener',      group: 'Tools'      },
  { id: 'settings',      label: 'Open Settings',        icon: Settings,        action: 'nav', path: '/settings',      group: 'Tools'      },
  { id: 'theme',         label: 'Toggle Dark/Light',    icon: Moon,            action: 'theme',                       group: 'Preferences' },
  { id: 'logout',        label: 'Sign Out',             icon: LogOut,          action: 'logout',                      group: 'Account'    },
];

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery]   = useState('');
  const [cursor, setCursor] = useState(0);
  const navigate  = useNavigate();
  const { logout } = useAuth();
  const { toggle } = useTheme();
  const inputRef  = useRef(null);

  const filtered = COMMANDS.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const execute = useCallback((cmd) => {
    onClose();
    if (cmd.action === 'nav')    navigate(cmd.path);
    if (cmd.action === 'theme')  toggle();
    if (cmd.action === 'logout') logout();
  }, [navigate, toggle, logout, onClose]);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setCursor(p => Math.min(p + 1, filtered.length - 1)); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setCursor(p => Math.max(p - 1, 0)); }
      if (e.key === 'Enter')     { e.preventDefault(); if (filtered[cursor]) execute(filtered[cursor]); }
      if (e.key === 'Escape')    onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, filtered, cursor, execute, onClose]);

  if (!open) return null;

  const groups = [...new Set(filtered.map(c => c.group))];

  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Palette */}
      <div className="relative w-full max-w-lg mx-4 animate-slide-up">
        <div
          className="rounded-2xl border border-white/10 overflow-hidden shadow-2xl shadow-black/60"
          style={{ background: 'rgba(13,17,23,0.98)', backdropFilter: 'blur(40px)' }}
        >
          {/* Search input */}
          <div className="flex items-center gap-3 px-4 py-4 border-b border-white/[0.06]">
            <Search className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={e => { setQuery(e.target.value); setCursor(0); }}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent text-white placeholder-slate-500 text-sm
                         font-body focus:outline-none"
            />
            <kbd className="text-slate-600 text-xs font-mono px-1.5 py-0.5 rounded border
                            border-white/[0.06] bg-white/[0.04]">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div className="max-h-80 overflow-y-auto py-2">
            {filtered.length === 0 ? (
              <div className="px-4 py-6 text-center text-slate-600 text-sm font-body">
                No commands found for "{query}"
              </div>
            ) : (
              groups.map(group => (
                <div key={group}>
                  <p className="px-4 py-1.5 text-xs text-slate-600 font-display
                                font-semibold uppercase tracking-widest">
                    {group}
                  </p>
                  {filtered.filter(c => c.group === group).map((cmd, i) => {
                    const globalIdx = filtered.indexOf(cmd);
                    const Icon = cmd.icon;
                    return (
                      <button
                        key={cmd.id}
                        onClick={() => execute(cmd)}
                        onMouseEnter={() => setCursor(globalIdx)}
                        className={clsx(
                          'w-full flex items-center gap-3 px-4 py-2.5 text-sm',
                          'transition-colors text-left',
                          globalIdx === cursor
                            ? 'bg-brand-500/10 text-white'
                            : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                        )}
                      >
                        <div className={clsx(
                          'p-1.5 rounded-lg',
                          globalIdx === cursor ? 'bg-brand-500/20' : 'bg-white/[0.04]'
                        )}>
                          <Icon className={clsx(
                            'w-3.5 h-3.5',
                            globalIdx === cursor ? 'text-brand-400' : 'text-slate-500'
                          )} />
                        </div>
                        <span className="font-body">{cmd.label}</span>
                        {globalIdx === cursor && (
                          <kbd className="ml-auto text-xs text-slate-600 font-mono px-1.5 py-0.5
                                          rounded border border-white/[0.06] bg-white/[0.04]">
                            ↵
                          </kbd>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-white/[0.06] flex items-center gap-4">
            {[
              ['↑↓', 'Navigate'],
              ['↵',  'Execute'],
              ['ESC','Close'],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center gap-1.5">
                <kbd className="text-xs text-slate-600 font-mono px-1.5 py-0.5 rounded
                                border border-white/[0.06] bg-white/[0.04]">{key}</kbd>
                <span className="text-xs text-slate-600 font-body">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}