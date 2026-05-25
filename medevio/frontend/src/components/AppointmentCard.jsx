import { format, parseISO } from 'date-fns'
import { Calendar, Clock, User, Stethoscope, MoreVertical, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useAppointmentStore } from '../store/appointmentStore'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const statusConfig = {
  pending: { label: 'Pending', class: 'status-pending', icon: Clock },
  confirmed: { label: 'Confirmed', class: 'status-confirmed', icon: CheckCircle },
  completed: { label: 'Completed', class: 'status-completed', icon: CheckCircle },
  cancelled: { label: 'Cancelled', class: 'status-cancelled', icon: XCircle }
}

export default function AppointmentCard({ appointment, onEdit }) {
  const [showMenu, setShowMenu] = useState(false)
  const { updateAppointment, deleteAppointment } = useAppointmentStore()
  const { user } = useAuthStore()
  const config = statusConfig[appointment.status] || statusConfig.pending
  const StatusIcon = config.icon

  const handleStatusChange = async (status) => {
    setShowMenu(false)
    const result = await updateAppointment(appointment.id, { status })
    if (result.success) toast.success(`Appointment ${status}`)
    else toast.error(result.error)
  }

  const handleDelete = async () => {
    setShowMenu(false)
    const result = await deleteAppointment(appointment.id)
    if (result.success) toast.success('Appointment deleted')
    else toast.error(result.error)
  }

  const date = appointment.appointment_date ? parseISO(appointment.appointment_date) : new Date()

  return (
    <div className="glass rounded-2xl p-5 hover:border-teal-500/25 transition-all duration-300 animate-fade-up relative group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <p className="text-white font-medium text-sm">{appointment.appointment_type}</p>
            <p className="text-slate-500 text-xs capitalize">{appointment.reason || 'General consultation'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={clsx('text-xs font-medium px-2.5 py-1 rounded-lg flex items-center gap-1', config.class)}>
            <StatusIcon className="w-3 h-3" />
            {config.label}
          </span>
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)}
              className="w-7 h-7 rounded-lg hover:bg-slate-700/50 flex items-center justify-center text-slate-500 hover:text-white transition-all">
              <MoreVertical className="w-4 h-4" />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-8 glass rounded-xl shadow-xl z-20 min-w-[160px] py-1">
                {user?.role !== 'user' && appointment.status === 'pending' && (
                  <button onClick={() => handleStatusChange('confirmed')}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-teal-400 hover:bg-teal-500/10 w-full text-left">
                    <CheckCircle className="w-4 h-4" /> Confirm
                  </button>
                )}
                {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                  <>
                    <button onClick={() => { setShowMenu(false); onEdit?.(appointment) }}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700/50 w-full text-left">
                      <RefreshCw className="w-4 h-4" /> Reschedule
                    </button>
                    <button onClick={() => handleStatusChange('cancelled')}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 w-full text-left">
                      <XCircle className="w-4 h-4" /> Cancel
                    </button>
                  </>
                )}
                {user?.role === 'admin' && (
                  <button onClick={handleDelete}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 w-full text-left border-t border-slate-700/50">
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-slate-400 text-xs">
          <User className="w-3.5 h-3.5 text-teal-500/70" />
          <span>Dr. {appointment.provider?.name}</span>
          {appointment.provider?.specialization && (
            <span className="text-slate-600">• {appointment.provider.specialization}</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <Calendar className="w-3.5 h-3.5 text-teal-500/70" />
            <span>{format(date, 'MMM d, yyyy')}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <Clock className="w-3.5 h-3.5 text-teal-500/70" />
            <span>{format(date, 'h:mm a')}</span>
          </div>
        </div>
      </div>

      {appointment.notes && (
        <div className="mt-3 pt-3 border-t border-slate-700/30">
          <p className="text-slate-500 text-xs leading-relaxed">{appointment.notes}</p>
        </div>
      )}
    </div>
  )
}