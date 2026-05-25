import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, User, FileText, DollarSign, Loader } from 'lucide-react';
import useAppointmentStore from '../store/appointmentStore';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../api';

function BookingModal({ onClose, appointment = null, onSuccess }) {
  const { createAppointment, updateAppointment, fetchSlots, slots } = useAppointmentStore();
  const [providers, setProviders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    provider_id: appointment?.provider_id || '',
    title: appointment?.title || '',
    description: appointment?.description || '',
    appointment_date: appointment?.appointment_date
      ? format(parseISO(appointment.appointment_date), "yyyy-MM-dd'T'HH:mm")
      : '',
    duration_minutes: appointment?.duration_minutes || 30,
    consultation_type: appointment?.consultation_type || 'in-person',
    fee: appointment?.fee || 0,
    notes: appointment?.notes || '',
    timezone: 'UTC',
  });
  const [selectedDate, setSelectedDate] = useState(
    appointment ? format(parseISO(appointment.appointment_date), 'yyyy-MM-dd') : ''
  );

  useEffect(() => {
    api.get('/users/providers').then(res => setProviders(res.data));
  }, []);

  useEffect(() => {
    if (selectedDate && form.provider_id) {
      fetchSlots(selectedDate, form.provider_id);
    }
  }, [selectedDate, form.provider_id]);

  const handleSlotSelect = (slot) => {
    if (!slot.available) return;
    setForm(f => ({ ...f, appointment_date: slot.datetime_utc.slice(0, 16) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const payload = {
      ...form,
      provider_id: parseInt(form.provider_id),
      duration_minutes: parseInt(form.duration_minutes),
      fee: parseFloat(form.fee),
      appointment_date: new Date(form.appointment_date).toISOString(),
    };

    const result = appointment
      ? await updateAppointment(appointment.id, payload)
      : await createAppointment(payload);

    setIsLoading(false);
    if (result.success) {
      toast.success(appointment ? 'Appointment updated!' : 'Appointment booked!');
      onSuccess?.();
      onClose();
    } else {
      toast.error(result.error || 'Something went wrong');
    }
  };

  const inputClass = "input-field text-sm";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up shadow-card">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-surface-border">
          <div>
            <h2 className="font-display font-bold text-white text-xl">
              {appointment ? 'Reschedule Appointment' : 'Book Appointment'}
            </h2>
            <p className="text-muted text-sm mt-1">Fill in the details below</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-elevated text-secondary hover:text-white transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Provider */}
          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <User className="w-3 h-3" /> Provider
            </label>
            <select
              value={form.provider_id}
              onChange={e => setForm(f => ({ ...f, provider_id: e.target.value }))}
              className={inputClass}
              required
            >
              <option value="">Select a provider</option>
              {providers.map(p => (
                <option key={p.id} value={p.id}>{p.full_name}</option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FileText className="w-3 h-3" /> Appointment Title
            </label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="e.g. General Consultation"
              className={inputClass}
              required
            />
          </div>

          {/* Date */}
          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="w-3 h-3" /> Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className={inputClass}
              min={format(new Date(), 'yyyy-MM-dd')}
              required
            />
          </div>

          {/* Time Slots */}
          {slots.length > 0 && (
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> Available Time Slots
              </label>
              <div className="grid grid-cols-4 gap-2">
                {slots.map(slot => (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() => handleSlotSelect(slot)}
                    disabled={!slot.available}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                      !slot.available
                        ? 'bg-red-500/10 border-red-500/20 text-red-400/50 cursor-not-allowed'
                        : form.appointment_date.includes(slot.time)
                        ? 'bg-brand-500 border-brand-500 text-white shadow-glow'
                        : 'bg-surface-elevated border-surface-border text-secondary hover:border-brand-500/50 hover:text-white cursor-pointer'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Type & Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 block">Type</label>
              <select
                value={form.consultation_type}
                onChange={e => setForm(f => ({ ...f, consultation_type: e.target.value }))}
                className={inputClass}
              >
                <option value="in-person">In-Person</option>
                <option value="video">Video Call</option>
                <option value="phone">Phone</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <DollarSign className="w-3 h-3" /> Fee (USD)
              </label>
              <input
                type="number"
                value={form.fee}
                onChange={e => setForm(f => ({ ...f, fee: e.target.value }))}
                className={inputClass}
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 block">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Any additional notes..."
              className={`${inputClass} resize-none`}
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={isLoading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {isLoading && <Loader className="w-4 h-4 animate-spin" />}
              {appointment ? 'Update' : 'Book'} Appointment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookingModal;