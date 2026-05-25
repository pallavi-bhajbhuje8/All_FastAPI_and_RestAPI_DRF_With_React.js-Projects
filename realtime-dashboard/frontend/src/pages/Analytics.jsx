import { useState, useEffect } from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, BarChart, Bar, Cell, LineChart, Line } from 'recharts';
import Header from '../components/layout/Header';
import { assetsAPI, usersAPI } from '../services/api';
import { formatPrice, formatVolume, formatChange, getAssetColor } from '../utils/formatters';
import { BarChart2, Users, Activity, Globe } from 'lucide-react';

export default function Analytics() {
  const [assets, setAssets] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    assetsAPI.list().then(r => setAssets(r.data)).catch(() => {});
    usersAPI.list().then(r => setUsers(r.data)).catch(() => {});
  }, []);

  const radarData = assets.slice(0, 6).map(a => ({
    subject: a.symbol,
    volume: Math.min(100, (a.volume / 30_000_000_000) * 100),
    change: Math.abs(a.change_pct ?? 0) * 10,
    price: Math.min(100, (a.price / 100000) * 100),
  }));

  const scatterData = assets.map(a => ({
    x: Math.abs(a.change_pct ?? 0),
    y: a.price,
    z: a.volume / 1e9,
    name: a.symbol,
  }));

  const perfData = assets.map(a => ({
    name: a.symbol,
    change: parseFloat((a.change_pct ?? 0).toFixed(2)),
  })).sort((a, b) => b.change - a.change);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Analytics" subtitle="Advanced market intelligence" wsStatus={true} />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Total Volume', value: formatVolume(assets.reduce((s, a) => s + a.volume, 0)), icon: Activity },
            { label: 'Total Market Cap', value: formatVolume(assets.reduce((s, a) => s + a.market_cap, 0)), icon: Globe },
            { label: 'Registered Users', value: users.length, icon: Users },
            { label: 'Assets Tracked', value: assets.length, icon: BarChart2 },
          ].map(s => (
            <div key={s.label} className="card flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-brand-500/10">
                <s.icon className="w-5 h-5 text-brand-400" />
              </div>
              <div>
                <p className="font-display font-bold text-white text-lg">{s.value}</p>
                <p className="text-slate-500 text-xs font-body">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Performance bar */}
          <div className="card">
            <h3 className="font-display font-bold text-white mb-4 text-sm">Performance Ranking</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={perfData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={v => `${v}%`} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} width={40} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  content={({ active, payload }) => active && payload?.length ? (
                    <div className="glass rounded-lg px-3 py-2 text-xs border border-white/10">
                      <span className={payload[0].value >= 0 ? 'text-brand-400' : 'text-red-400'} style={{ fontFamily: 'JetBrains Mono' }}>
                        {formatChange(payload[0].value)}
                      </span>
                    </div>
                  ) : null}
                />
                <Bar dataKey="change" radius={[0, 4, 4, 0]} maxBarSize={18}>
                  {perfData.map((e, i) => (
                    <Cell key={i} fill={e.change >= 0 ? '#22c55e' : '#ef4444'} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar */}
          <div className="card">
            <h3 className="font-display font-bold text-white mb-4 text-sm">Multi-Factor Analysis</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Radar name="Volume" dataKey="volume" stroke="#22c55e" fill="#22c55e" fillOpacity={0.1} />
                <Radar name="Volatility" dataKey="change" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Asset table */}
        <div className="card">
          <h3 className="font-display font-bold text-white mb-4 text-sm">Asset Intelligence Table</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-white/[0.06]">
                  {['Asset', 'Price', '24h Change', 'Volume', 'Market Cap', 'Type'].map(h => (
                    <th key={h} className="pb-3 pr-6 text-xs text-slate-500 font-display font-semibold uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {assets.map(a => (
                  <tr key={a.symbol} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 pr-6">
                      <div className="flex items-center gap-2.5">
                        <span className="text-base">{a.icon}</span>
                        <div>
                          <p className="font-mono font-semibold text-white">{a.symbol}</p>
                          <p className="text-xs text-slate-500 font-body">{a.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-6 font-mono text-white">{formatPrice(a.price)}</td>
                    <td className="py-3 pr-6">
                      <span className={(a.change_pct ?? 0) >= 0 ? 'badge-up' : 'badge-down'}>
                        {formatChange(a.change_pct)}
                      </span>
                    </td>
                    <td className="py-3 pr-6 font-mono text-slate-300">{formatVolume(a.volume)}</td>
                    <td className="py-3 pr-6 font-mono text-slate-300">{formatVolume(a.market_cap)}</td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-1 rounded-md font-mono font-semibold border ${
                        a.asset_type === 'crypto'
                          ? 'text-purple-400 bg-purple-400/10 border-purple-400/20'
                          : 'text-blue-400 bg-blue-400/10 border-blue-400/20'
                      }`}>{a.asset_type.toUpperCase()}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}