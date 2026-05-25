import React, { useEffect, useState } from 'react';
import {
  Users, Server, Database, Wifi, Activity,
  UserCheck, UserX, Shield, TrendingUp, Search,
  ChevronLeft, ChevronRight, ToggleLeft, ToggleRight
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import api from '../api';
import useAuthStore from '../store/authStore';
import { Navigate } from 'react-router-dom';
import { PageLoader } from '../components/LoadingSpinner';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

const STATUS_COLORS = ['#2D6BE4', '#10b981', '#f59e0b', '#ef4444'];

function SystemHealthDot({ status }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2.5 h-2.5 rounded-full ${status === 'healthy' ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
      <span className={`text-xs font-semibold capitalize ${status === 'healthy' ? 'text-emerald-400' : 'text-red-400'}`}>{status}</span>
    </div>
  );
}

function AdminPanel() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  if (user?.role !== 'admin') return <Navigate to="/dashboard" />;

  useEffect(() => {
    api.get('/ultra/admin/system-stats')
      .then(r => setStats(r.data))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ page, limit: 15 });
    if (userSearch) params.set('search', userSearch);
    if (userRole) params.set('role', userRole);
    api.get(`/ultra/admin/users?${params}`)
      .then(r => {
        setUsers(r.data.users);
        setTotalPages(r.data.pages);
      });
  }, [page, userSearch, userRole]);

  const handleToggleUser = async (userId, currentStatus) => {
    try {
      const res = await api.put(`/ultra/admin/users/${userId}/toggle-status`);
      toast.success(res.data.message);
      setUsers(u => u.map(x => x.id === userId ? { ...x, is_active: !currentStatus } : x));
    } catch { toast.error('Failed to update user'); }
  };

  if (isLoading) return <PageLoader />;

  const roleData = stats ? Object.entries(stats.users_by_role).map(([name, value]) => ({ name, value })) : [];
  const statusData = stats ? Object.entries(stats.appointments_by_status).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Admin Panel</h2>
          <p className="text-secondary text-sm mt-0.5">System overview & user management</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
          <Shield className="w-4 h-4 text-yellow-400" />
          <span className="text-xs font-semibold text-yellow-400">Admin Access</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-card border border-surface-border rounded-xl p-1 w-fit">
        {['overview', 'users', 'system'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${activeTab === tab ? 'bg-brand-500 text-white' : 'text-secondary hover:text-white'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && stats && (
        <div className="space-y-5">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Users',     value: stats.overview.total_users,         icon: Users,     color: 'bg-brand-500/15 text-brand-400' },
              { label: 'Total Bookings',  value: stats.overview.total_appointments,  icon: Activity,  color: 'bg-teal-500/15 text-teal-400' },
              { label: 'Online Now',      value: stats.overview.online_users,        icon: Wifi,      color: 'bg-emerald-500/15 text-emerald-400' },
              { label: 'New Today',       value: stats.overview.new_users_today,     icon: TrendingUp, color: 'bg-yellow-500/15 text-yellow-400' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="stat-card">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="font-display font-bold text-2xl text-white">{value}</div>
                <div className="text-secondary text-sm">{label}</div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="card p-5">
              <h4 className="font-display font-bold text-white mb-4">Weekly Registrations</h4>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={stats.weekly_registrations}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252D3E" />
                  <XAxis dataKey="day" stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                  <YAxis stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#161B27', border: '1px solid #252D3E', borderRadius: '12px' }} />
                  <Bar dataKey="users" fill="#2D6BE4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card p-5">
              <h4 className="font-display font-bold text-white mb-4">Users by Role</h4>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="60%" height={160}>
                  <PieChart>
                    <Pie data={roleData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={3}>
                      {roleData.map((_, i) => <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#161B27', border: '1px solid #252D3E', borderRadius: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {roleData.map((r, i) => (
                    <div key={r.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: STATUS_COLORS[i] }} />
                      <span className="text-sm text-secondary capitalize">{r.name}</span>
                      <span className="font-bold text-white ml-auto text-sm">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                value={userSearch} onChange={e => { setUserSearch(e.target.value); setPage(1); }}
                placeholder="Search users..." className="input-field pl-9 text-sm"
              />
            </div>
            <select value={userRole} onChange={e => { setUserRole(e.target.value); setPage(1); }} className="input-field text-sm w-36">
              <option value="">All Roles</option>
              <option value="user">Patient</option>
              <option value="provider">Provider</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-border">
                  {['User', 'Role', 'Appointments', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-secondary uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id} className="border-b border-surface-border/50 hover:bg-surface-elevated/50 transition-all">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-brand-500/20 rounded-full flex items-center justify-center text-xs font-bold text-brand-400">
                          {u.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{u.full_name}</p>
                          <p className="text-xs text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge capitalize ${
                        u.role === 'admin' ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30' :
                        u.role === 'provider' ? 'badge-confirmed' : 'bg-surface-elevated text-secondary border border-surface-border'
                      }`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-secondary">{u.appointment_count}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${u.is_active ? 'bg-emerald-400' : 'bg-red-400'}`} />
                        <span className={`text-xs ${u.is_active ? 'text-emerald-400' : 'text-red-400'}`}>
                          {u.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {u.created_at ? format(parseISO(u.created_at), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleUser(u.id, u.is_active)}
                        className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all ${
                          u.is_active
                            ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        }`}
                      >
                        {u.is_active ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                        {u.is_active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex items-center justify-between p-4 border-t border-surface-border">
              <span className="text-xs text-muted">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-surface-elevated border border-surface-border text-secondary hover:text-white disabled:opacity-40 transition-all">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-surface-elevated border border-surface-border text-secondary hover:text-white disabled:opacity-40 transition-all">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'system' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* System Health */}
          <div className="card p-5">
            <h4 className="font-display font-bold text-white mb-4 flex items-center gap-2">
              <Server className="w-4 h-4 text-brand-400" /> System Health
            </h4>
            <div className="space-y-4">
              {Object.entries(stats.system_health).map(([service, status]) => (
                <div key={service} className="flex items-center justify-between p-3 bg-surface-elevated rounded-xl border border-surface-border">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-muted" />
                    <span className="text-sm font-medium text-white capitalize">{service}</span>
                  </div>
                  <SystemHealthDot status={status} />
                </div>
              ))}
            </div>
          </div>

          {/* API Info */}
          <div className="card p-5">
            <h4 className="font-display font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-400" /> API Information
            </h4>
            <div className="space-y-3">
              {[
                { label: 'API Version', value: stats.overview.api_version },
                { label: 'Uptime', value: stats.overview.uptime },
                { label: 'Today Bookings', value: stats.overview.appointments_today },
                { label: 'Active Connections', value: stats.overview.online_users },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between p-3 bg-surface-elevated rounded-xl border border-surface-border">
                  <span className="text-sm text-secondary">{label}</span>
                  <span className="text-sm font-bold text-white font-mono">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;