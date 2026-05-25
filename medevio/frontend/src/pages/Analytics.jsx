import React, { useEffect, useState, useCallback } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, Calendar, DollarSign, Users, RefreshCw } from 'lucide-react';
import api from '../api';
import { PageLoader } from '../components/LoadingSpinner';

const COLORS = ['#2D6BE4', '#14b8a6', '#f59e0b', '#ef4444'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="card p-3 shadow-card text-sm">
        <p className="text-secondary mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }} className="font-semibold">
            {entry.name}: {typeof entry.value === 'number' && entry.name.toLowerCase().includes('revenue')
              ? `$${entry.value.toLocaleString()}`
              : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function Analytics() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await api.get('/analytics');
      setData(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Analytics fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 30000);
    return () => clearInterval(interval);
  }, [fetchAnalytics]);

  if (isLoading) return <PageLoader />;
  if (!data) return null;

  const pieData = [
    { name: 'Pending', value: data.pending_bookings },
    { name: 'Confirmed', value: data.confirmed_bookings },
    { name: 'Completed', value: data.completed_bookings },
    { name: 'Cancelled', value: data.cancelled_bookings },
  ].filter(d => d.value > 0);

  const statCards = [
    { title: 'Total Bookings', value: data.total_bookings, icon: Calendar, color: 'brand' },
    { title: 'Total Revenue', value: `$${data.total_revenue.toLocaleString()}`, icon: DollarSign, color: 'teal' },
    { title: 'Active Users', value: data.active_users, icon: Users, color: 'yellow' },
    { title: 'Messages', value: data.total_messages, icon: TrendingUp, color: 'emerald' },
  ];

  const colorMap = {
    brand: 'bg-brand-500/15 text-brand-400',
    teal: 'bg-teal-500/15 text-teal-400',
    yellow: 'bg-yellow-500/15 text-yellow-400',
    emerald: 'bg-emerald-500/15 text-emerald-400',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Analytics Overview</h2>
          {lastUpdated && <p className="text-muted text-xs mt-1">Updated {lastUpdated.toLocaleTimeString()}</p>}
        </div>
        <button onClick={fetchAnalytics} className="btn-ghost flex items-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ title, value, icon: Icon, color }, i) => (
          <div key={title} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${colorMap[color]}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-2xl text-white mb-1">{value}</div>
            <div className="text-secondary text-sm">{title}</div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bookings by Day */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="font-display font-bold text-white text-base mb-5">Bookings — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.bookings_by_day}>
              <defs>
                <linearGradient id="bookGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2D6BE4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2D6BE4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#252D3E" />
              <XAxis dataKey="date" stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 12 }} />
              <YAxis stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="bookings" name="Bookings" stroke="#2D6BE4" fill="url(#bookGradient)" strokeWidth={2} dot={{ fill: '#2D6BE4', r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-white text-base mb-5">Booking Status</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={4} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                      <span className="text-secondary">{d.name}</span>
                    </div>
                    <span className="font-semibold text-white">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-white text-base mb-5">Revenue — Last 6 Months</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.revenue_by_month}>
              <CartesianGrid strokeDasharray="3 3" stroke="#252D3E" />
              <XAxis dataKey="month" stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 12 }} />
              <YAxis stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Providers */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-white text-base mb-5">Top Providers</h3>
          {data.top_providers.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-muted text-sm">No provider data yet</div>
          ) : (
            <div className="space-y-3">
              {data.top_providers.map((p, i) => {
                const maxCount = data.top_providers[0]?.count || 1;
                const pct = Math.round((p.count / maxCount) * 100);
                return (
                  <div key={i} className="animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-brand-500/20 rounded-full flex items-center justify-center text-xs font-bold text-brand-400">
                          {i + 1}
                        </div>
                        <span className="text-sm text-white truncate">{p.name}</span>
                      </div>
                      <span className="text-sm font-semibold text-secondary">{p.count} bookings</span>
                    </div>
                    <div className="h-2 bg-surface-elevated rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-brand-500 to-teal-500 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Analytics;