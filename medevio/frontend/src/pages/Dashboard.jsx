import React, { useEffect, useState } from 'react';
import { Calendar, Users, DollarSign, MessageSquare, TrendingUp, Clock, CheckCircle, XCircle, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAppointmentStore from '../store/appointmentStore';
import useAuthStore from '../store/authStore';
import useNotificationStore from '../store/notificationStore';
import BookingModal from '../components/BookingModal';
import { PageLoader } from '../components/LoadingSpinner';
import { format, parseISO, isToday, isFuture } from 'date-fns';
import api from '../api';

const statusColors = {
  pending: 'badge-pending',
  confirmed: 'badge-confirmed',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
};

function StatCard({ icon: Icon, title, value, change, color = 'brand', delay = 0 }) {
  const colors = {
    brand: 'bg-brand-500/15 text-brand-400',
    teal: 'bg-teal-500/15 text-teal-400',
    yellow: 'bg-yellow-500/15 text-yellow-400',
    emerald: 'bg-emerald-500/15 text-emerald-400',
  };

  return (
    <div className="stat-card animate-slide-up" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            <TrendingUp className="w-3 h-3" />
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="font-display font-bold text-2xl text-white mb-1">{value}</div>
      <div className="text-secondary text-sm">{title}</div>
    </div>
  );
}

function Dashboard() {
  const { appointments, fetchAppointments, isLoading } = useAppointmentStore();
  const { user } = useAuthStore();
  const { notifications } = useNotificationStore();
  const [analytics, setAnalytics] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
    api.get('/analytics').then(res => setAnalytics(res.data)).catch(console.error);
  }, []);

  const todayAppts = appointments.filter(a => isToday(parseISO(a.appointment_date)));
  const upcoming = appointments.filter(a => isFuture(parseISO(a.appointment_date)) && a.status !== 'cancelled').slice(0, 5);

  if (isLoading && appointments.length === 0) return <PageLoader />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative card p-6 overflow-hidden bg-gradient-to-r from-brand-600 to-brand-700 border-brand-500/30">
        <div className="absolute right-0 top-0 w-48 h-48 opacity-10">
          <div className="w-full h-full border-4 border-white rounded-full transform translate-x-16 -translate-y-16" />
          <div className="absolute inset-4 border-4 border-white rounded-full" />
        </div>
        <div className="relative z-10">
          <p className="text-blue-200 text-sm font-medium">Welcome back</p>
          <h2 className="font-display font-bold text-white text-2xl mt-1">{user?.full_name} 👋</h2>
          <p className="text-blue-200 text-sm mt-2">
            You have <span className="text-white font-bold">{todayAppts.length}</span> appointments today
          </p>
          <button onClick={() => setShowBooking(true)} className="mt-4 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-2 transition-all backdrop-blur-sm border border-white/20 w-fit">
            <Plus className="w-4 h-4" />
            Book Appointment
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Calendar} title="Total Bookings" value={analytics?.total_bookings ?? '...'} change={12} color="brand" delay={0} />
        <StatCard icon={Users} title="Active Users" value={analytics?.active_users ?? '...'} change={8} color="teal" delay={50} />
        <StatCard icon={DollarSign} title="Revenue" value={`$${(analytics?.total_revenue || 0).toLocaleString()}`} change={15} color="emerald" delay={100} />
        <StatCard icon={MessageSquare} title="Messages" value={analytics?.total_messages ?? '...'} change={-3} color="yellow" delay={150} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Appointments */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-white text-lg">Upcoming Appointments</h3>
            <button onClick={() => navigate('/appointments')} className="text-brand-400 hover:text-brand-300 text-sm flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {upcoming.length === 0 ? (
            <div className="text-center py-10">
              <Calendar className="w-10 h-10 text-muted mx-auto mb-3" />
              <p className="text-secondary text-sm">No upcoming appointments</p>
              <button onClick={() => setShowBooking(true)} className="mt-3 text-brand-400 text-sm hover:text-brand-300 transition-colors">
                Book one now →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((appt, i) => (
                <div key={appt.id} className="flex items-center gap-4 p-4 bg-surface-elevated rounded-xl hover:bg-surface-border/50 transition-all animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="w-10 h-10 bg-brand-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock className="w-4.5 h-4.5 text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{appt.title}</p>
                    <p className="text-xs text-secondary mt-0.5">
                      with {appt.provider?.full_name} • {format(parseISO(appt.appointment_date), 'MMM d, h:mm a')}
                    </p>
                  </div>
                  <span className={statusColors[appt.status]}>{appt.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="card p-6">
          <h3 className="font-display font-bold text-white text-lg mb-5">Status Overview</h3>
          <div className="space-y-4">
            {[
              { label: 'Pending', count: analytics?.pending_bookings || 0, color: 'bg-yellow-500', icon: Clock },
              { label: 'Confirmed', count: analytics?.confirmed_bookings || 0, color: 'bg-brand-500', icon: CheckCircle },
              { label: 'Completed', count: analytics?.completed_bookings || 0, color: 'bg-emerald-500', icon: CheckCircle },
              { label: 'Cancelled', count: analytics?.cancelled_bookings || 0, color: 'bg-red-500', icon: XCircle },
            ].map(({ label, count, color, icon: Icon }) => {
              const total = analytics?.total_bookings || 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${color}`} />
                      <span className="text-sm text-secondary">{label}</span>
                    </div>
                    <span className="text-sm font-semibold text-white">{count}</span>
                  </div>
                  <div className="h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                    <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showBooking && <BookingModal onClose={() => setShowBooking(false)} onSuccess={() => fetchAppointments()} />}
    </div>
  );
}

export default Dashboard;