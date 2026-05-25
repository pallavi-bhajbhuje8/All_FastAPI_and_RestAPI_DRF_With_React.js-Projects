import { Search, Wifi, WifiOff } from 'lucide-react';
import ThemeToggle from '../ui/ThemeToggle';
import { useState, useEffect } from 'react';

export default function Header({ title, subtitle, wsStatus }) {
  const [search, setSearch] = useState('');

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/[0.06] bg-surface-950/40 backdrop-blur-xl shrink-0">
      <div>
        <h1 className="font-display font-bold text-white text-lg leading-none">{title}</h1>
        {subtitle && <p className="text-slate-500 text-xs font-body mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* WS Status */}
        <div className={`flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-full border ${
          wsStatus
            ? 'text-brand-400 bg-brand-500/10 border-brand-500/20'
            : 'text-red-400 bg-red-500/10 border-red-500/20'
        }`}>
          {wsStatus ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {wsStatus ? 'Live' : 'Offline'}
        </div>

        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search..."
            className="input-field pl-9 py-2 text-sm w-48"
          />
        </div>

        <ThemeToggle />
      </div>
    </header>
  );
}