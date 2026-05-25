import React, { useEffect, useState } from 'react';
import { Plus, Search, Filter, Calendar, Edit3, Trash2, MoreVertical, RefreshCw } from 'lucide-react';
import useAppointmentStore from '../store/appointmentStore';
import BookingModal from '../components/BookingModal';
import { PageLoader } from '../components/LoadingSpinner';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const statusOptions = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];
const statusColors = {
  pending: 'badge-pending',
  confirmed: 'badge-confirmed',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
};

function Appointments() {
  const { appointments, fetchAppointments, updateAppointment, deleteAppointment, isLoading } = useAppointmentStore();
  const [showModal, setShowModal] = useState(false);
  const [editAppt, setEditAppt] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenu, setOpenMenu] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    const filters = {};
    if (statusFilter !== 'all') filters.status = statusFilter;
    if (searchQuery) filters.search = searchQuery;
    const timer = setTimeout(() => fetchAppointments(filters), 300);
    return () => clearTimeout(timer);
  }, [statusFilter, searchQuery]);

  const handleDelete = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    const result = await deleteAppointment(id);
    if (result.success) toast.success('Appointment cancelled');
    else toast.error(result.error);
  };

  const handleStatusChange = async (id, status) => {
    const result = await updateAppointment(id, { status });
    if (result.success) toast.success(`Status updated to ${status}`);
    else toast.error(result.error);
    setOpenMenu(null);
  };

  const typeIcons = { 'in-person': '🏥', 'video': '📹', 'phone': '📞' };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {statusOptions.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all',
                statusFilter === s
                  ? 'bg-brand-500 border-brand-500 text-white'
                  : 'bg-surface-elevated border-surface-border text-secondary hover:text-white hover:border-brand-500/40'
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search appointments..."
              className="input-field pl-9 text-sm w-full sm:w-56"
            />
          </div>
          <button
            onClick={() => { setEditAppt(null); setShowModal(true); }}
            className="btn-primary flex items-center gap-2 text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Book
          </button>
        </div>
      </div>

      {/* Table */}
      {isLoading ? <PageLoader /> : (
        <div className="card overflow-hidden">
          {appointments.length === 0 ? (
            <div className="py-20 text-center">
              <Calendar className="w-12 h-12 text-muted mx-auto mb-4" />
              <h3 className="font-semibold text-white mb-2">No appointments found</h3>
              <p className="text-secondary text-sm mb-4">Book your first appointment to get started</p>
              <button onClick={() => setShowModal(true)} className="btn-primary">Book Appointment</button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-surface-border">
                    {['Appointment', 'Provider', 'Date & Time', 'Type', 'Status', 'Fee', ''].map(h => (
                      <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-secondary uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt, i) => (
                    <tr key={appt.id} className="border-b border-surface-border/50 hover:bg-surface-elevated/50 transition-all animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-semibold text-white text-sm">{appt.title}</p>
                          {appt.description && <p className="text-xs text-muted mt-0.5 truncate max-w-xs">{appt.description}</p>}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-brand-500/20 rounded-full flex items-center justify-center text-xs font-bold text-brand-400">
                            {appt.provider?.full_name?.charAt(0)}
                          </div>
                          <span className="text-sm text-secondary whitespace-nowrap">{appt.provider?.full_name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="text-sm text-white">{format(parseISO(appt.appointment_date), 'MMM d, yyyy')}</p>
                        <p className="text-xs text-secondary">{format(parseISO(appt.appointment_date), 'h:mm a')}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-base">{typeIcons[appt.consultation_type]}</span>
                        <span className="text-xs text-secondary ml-1.5 capitalize">{appt.consultation_type}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={statusColors[appt.status]}>{appt.status}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm font-semibold text-white">${appt.fee}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="relative">
                          <button
                            onClick={() => setOpenMenu(openMenu === appt.id ? null : appt.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-surface-elevated text-muted hover:text-white transition-all"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openMenu === appt.id && (
                            <div className="absolute right-0 top-8 w-44 card shadow-card z-50 py-1 animate-slide-up">
                              <button
                                onClick={() => { setEditAppt(appt); setShowModal(true); setOpenMenu(null); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-secondary hover:text-white hover:bg-surface-elevated transition-all"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Reschedule
                              </button>
                              {['confirmed', 'completed', 'cancelled'].map(s => (
                                <button
                                  key={s}
                                  onClick={() => handleStatusChange(appt.id, s)}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-secondary hover:text-white hover:bg-surface-elevated transition-all capitalize"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" /> Mark as {s}
                                </button>
                              ))}
                              <button
                                onClick={() => { handleDelete(appt.id); setOpenMenu(null); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <BookingModal
          appointment={editAppt}
          onClose={() => { setShowModal(false); setEditAppt(null); }}
          onSuccess={() => fetchAppointments()}
        />
      )}
    </div>
  );
}

export default Appointments;