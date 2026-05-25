import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { formatChange } from '../../utils/formatters';

export default function MarketOverview({ assets }) {
  const data = assets.slice(0, 8).map(a => ({
    name: a.symbol,
    change: parseFloat((a.change_pct ?? 0).toFixed(2)),
  }));

  return (
    <div className="card h-full">
      <h3 className="font-display font-bold text-white mb-4 text-sm">Market Overview — 24h Change</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
          <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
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
          <Bar dataKey="change" radius={[4, 4, 0, 0]} maxBarSize={32}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.change >= 0 ? '#22c55e' : '#ef4444'} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}