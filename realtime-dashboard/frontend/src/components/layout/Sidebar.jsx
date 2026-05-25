import { NavLink }          from 'react-router-dom';
import {
  LayoutDashboard, MessageSquare, Bell,
  BarChart2, TrendingUp, Settings, LogOut, Zap, Command,
} from 'lucide-react';
import { useAuth }          from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import clsx                 from 'clsx';

const NAV = [
  { to: '/',              icon: LayoutDashboard, label: 'Dashboard'  },
  { to: '/trading',       icon: TrendingUp,      label: 'Trading'    },
  { to: '/chat',          icon: MessageSquare,   label: 'Chat'       },
  { to: '/notifications', icon: Bell,            label: 'Alerts'     },
  { to: '/analytics',     icon: BarChart2,       label: 'Analytics'  },
  { to: '/settings',      icon: Settings,        label: 'Settings'   },
];

export default function Sidebar({ onOpenPalette }) {
  const { user, logout }  = useAuth();
  const { unreadCount }   = useNotifications();

  return (
    <aside className="w-60 shrink-0 flex flex-col border-r border-white/[0.06]
                      bg-surface-950/80 backdrop-blur-xl overflow-hidden z-10">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center
                        shadow-lg shadow-brand-500/30 animate-glow shrink-0">
          <Zap className="w-4 h-4 text-white" fill="currentColor" />
        </div>
        <div>
          <span className="font-display font-bold text-white text-lg tracking-tight">Nexus</span>
          <span className="block text-[10px] text-brand-500 font-mono uppercase tracking-widest -mt-0.5">
            v3.0 · Live
          </span>
        </div>
      </div>

      {/* Command palette shortcut */}
      <div className="px-3 pt-3">
        <button
          onClick={onOpenPalette}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl
                     glass glass-hover text-slate-500 text-xs font-body
                     hover:text-slate-300 transition-all"
        >
          <Command className="w-3.5 h-3.5" />
          <span>Quick actions</span>
          <kbd className="ml-auto font-mono text-slate-700 text-[10px]">⌘K</kbd>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto mt-2">
        <p className="text-xs text-slate-700 font-display font-semibold
                      uppercase tracking-widest px-3 py-2">
          Menu
        </p>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => clsx('nav-item', isActive && 'active')}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1">{label}</span>
            {label === 'Alerts' && unreadCount > 0 && (
              <span className="text-xs bg-brand-500 text-white rounded-full
                               px-2 py-0.5 font-mono min-w-[20px] text-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 p-3 rounded-xl glass mb-2">
          <div className="relative shrink-0">
            <img
              src={user?.avatar || `https://i.pravatar.cc/40?img=1`}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover border border-brand-500/30"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5
                             bg-brand-500 rounded-full border-2 border-surface-950" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-display font-semibold text-xs truncate">{user?.name}</p>
            <p className="text-slate-600 text-xs font-body truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full nav-item text-red-500 hover:text-red-400 hover:bg-red-500/10"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}