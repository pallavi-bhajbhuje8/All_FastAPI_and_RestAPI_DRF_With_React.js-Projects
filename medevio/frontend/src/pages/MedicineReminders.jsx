import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Clock, CheckCircle, Pill, X, AlarmClock, Calendar } from 'lucide-react';
import api from '../api';
import { PageLoader } from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const FREQUENCY_OPTIONS = ['Once daily', 'Twice daily', 'Three times daily', 'Every 4 hours', 'Every 6 hours', 'Weekly', 'As needed'];
const TIME_PRESETS = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

const FREQ_COLORS = {
  'Once daily':        'bg-brand-500/15 text-brand-400',
  'Twice daily':       'bg-teal-500/15 text-teal-400',
  'Three times daily': 'bg-yellow-500/15 text-yellow-400',
  'Every 4 hours':     'bg-orange-500/15 text-orange-400',
  'Every 6 hours':     'bg-purple-500/15 text-purple-400',
  'Weekly':            'bg-emerald-500/15 text-emerald-400',
  'As needed':         'bg-rose-500/15 text-rose-400',
};

function CreateReminderModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    medication_name: '', dosage: '', frequency: 'Once daily',
    times: ['08:00'], start_date: format(new Date(), 'yyyy-MM-dd'), end_date: '', notes: ''
  });
  const [saving, setSaving] = useState(false);

  const addTime = (time) => {
    if (!form.times.includes(time)) setForm(p => ({ ...p, times: [...p.times, time].sort() }));
  };
  const removeTime = (time) => setForm(p => ({ ...p, times: p.times.filter(t => t !== time) }));

  const handleSave = async () => {
    if (!form.medication_name || form.times.length === 0) {
      toast.error('Fill in required fields and add at least one time');
      return;
    }
    setSaving(true);
    try {
      await api.post('/advanced/medicine-reminders', form);
      toast.success('Reminder created!');
      onSaved();
      onClose();
    } catch { toast.error('Failed to create reminder'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg animate-slide-up overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-surface-border">
          <h3 className="font-display font-bold text-white text-lg">New Medicine Reminder</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-muted hover:text-white transition-colors" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Medication Name *</label>
              <input type="text" value={form.medication_name} onChange={e => setForm(p => ({ ...p, medication_name: e.target.value }))} className="input-field text-sm" placeholder="e.g. Lisinopril" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Dosage</label>
              <input type="text" value={form.dosage} onChange={e => setForm(p => ({ ...p, dosage: e.target.value }))} className="input-field text-sm" placeholder="10mg" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Frequency</label>
            <div className="grid grid-cols-2 gap-2">
              {FREQUENCY_OPTIONS.map(f => (
                <button
                  key={f}
                  onClick={() => setForm(p => ({ ...p, frequency: f }))}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all text-left ${
                    form.frequency === f
                      ? 'bg-brand-500/15 border-brand-500/40 text-brand-400'
                      : 'bg-surface-elevated border-surface-border text-secondary hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-2">Reminder Times *</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.times.map(t => (
                <div key={t} className="flex items-center gap-1 bg-brand-500/15 border border-brand-500/30 text-brand-400 text-xs px-2.5 py-1 rounded-lg font-mono">
                  {t}
                  <button onClick={() => removeTime(t)} className="hover:text-white ml-1"><X className="w-2.5 h-2.5" /></button>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {TIME_PRESETS.map(t => (
                <button
                  key={t}
                  onClick={() => addTime(t)}
                  disabled={form.times.includes(t)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-mono border transition-all ${
                    form.times.includes(t)
                      ? 'bg-brand-500/10 border-brand-500/20 text-brand-400/50 cursor-not-allowed'
                      : 'bg-surface-elevated border-surface-border text-secondary hover:border-brand-500/50 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Start Date</label>
              <input type="date" value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} className="input-field text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">End Date</label>
              <input type="date" value={form.end_date} onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))} className="input-field text-sm" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Notes</label>
            <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2} className="input-field text-sm resize-none" placeholder="Take with food..." />
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-surface-border">
          <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? 'Saving...' : 'Create Reminder'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReminderCard({ reminder, onDelete }) {
  const [taken, setTaken] = useState({});
  const nextTime = reminder.times?.find(t => !taken[t]);
  const freqColor = FREQ_COLORS[reminder.frequency] || 'bg-surface-elevated text-secondary';

  return (
    <div className="card p-5 hover:border-brand-500/30 transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-brand-500/15 rounded-2xl flex items-center justify-center">
            <Pill className="w-5 h-5 text-brand-400" />
          </div>
          <div>
            <h3 className="font-display font-bold text-white">{reminder.medication_name}</h3>
            <p className="text-brand-400 text-sm">{reminder.dosage}</p>
          </div>
        </div>
        <button
          onClick={() => onDelete(reminder.id)}
          className="opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-lg text-muted hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`badge ${freqColor}`}>{reminder.frequency}</span>
        {reminder.is_active && <span className="badge badge-confirmed">Active</span>}
      </div>

      {/* Times */}
      <div className="space-y-1.5 mb-4">
        <p className="text-xs text-secondary font-semibold uppercase tracking-wider">Schedule</p>
        <div className="flex flex-wrap gap-1.5">
          {reminder.times?.map(time => (
            <button
              key={time}
              onClick={() => setTaken(p => ({ ...p, [time]: !p[time] }))}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all ${
                taken[time]
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  : 'bg-surface-elevated border-surface-border text-secondary hover:border-brand-500/50'
              }`}
            >
              {taken[time] ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
              {time}
            </button>
          ))}
        </div>
      </div>

      {/* Next dose */}
      {nextTime && (
        <div className="flex items-center gap-2 p-2.5 bg-surface-elevated rounded-lg border border-surface-border">
          <AlarmClock className="w-3.5 h-3.5 text-brand-400" />
          <span className="text-xs text-secondary">Next dose: <span className="text-white font-mono font-semibold">{nextTime}</span></span>
        </div>
      )}

      {Object.values(taken).every(Boolean) && reminder.times?.length > 0 && (
        <div className="flex items-center gap-2 p-2.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 mt-2">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-xs text-emerald-400 font-semibold">All doses taken today! 🎉</span>
        </div>
      )}

      {/* Dates */}
      {(reminder.start_date || reminder.end_date) && (
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-surface-border">
          {reminder.start_date && (
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <Calendar className="w-3 h-3" />
              <span>From {reminder.start_date}</span>
            </div>
          )}
          {reminder.end_date && (
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <span>Until {reminder.end_date}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MedicineReminders() {
  const [reminders, setReminders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchData = () => {
    api.get('/advanced/medicine-reminders')
      .then(r => setReminders(r.data))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this reminder?')) return;
    try {
      await api.delete(`/advanced/medicine-reminders/${id}`);
      toast.success('Reminder deleted');
      fetchData();
    } catch { toast.error('Delete failed'); }
  };

  const activeCount = reminders.filter(r => r.is_active).length;

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Medicine Reminders</h2>
          <p className="text-secondary text-sm mt-0.5">{activeCount} active reminders</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Reminder
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Reminders', value: reminders.length, icon: Bell, color: 'bg-brand-500/15 text-brand-400' },
          { label: 'Active', value: activeCount, icon: CheckCircle, color: 'bg-emerald-500/15 text-emerald-400' },
          { label: 'Medications', value: new Set(reminders.map(r => r.medication_name)).size, icon: Pill, color: 'bg-teal-500/15 text-teal-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="font-display font-bold text-xl text-white">{value}</div>
              <div className="text-secondary text-xs">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {reminders.length === 0 ? (
        <div className="card py-20 text-center">
          <Bell className="w-12 h-12 text-muted mx-auto mb-4" />
          <h3 className="font-semibold text-white mb-2">No reminders set</h3>
          <p className="text-secondary text-sm mb-4">Add your first medicine reminder to get started</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">Add Reminder</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reminders.map((r, i) => (
            <div key={r.id} className="animate-slide-up" style={{ animationDelay: `${i * 40}ms` }}>
              <ReminderCard reminder={r} onDelete={handleDelete} />
            </div>
          ))}
        </div>
      )}

      {showModal && <CreateReminderModal onClose={() => setShowModal(false)} onSaved={fetchData} />}
    </div>
  );
}

export default MedicineReminders;