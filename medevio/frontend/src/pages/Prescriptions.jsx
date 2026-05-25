import React, { useEffect, useState } from 'react';
import { Pill, Plus, Clock, CheckCircle, X, Search, RefreshCw } from 'lucide-react';
import api from '../api';
import { PageLoader } from '../components/LoadingSpinner';
import { format, parseISO, addDays } from 'date-fns';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

function CreatePrescriptionModal({ onClose, onSaved }) {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    patient_id: '', medication_name: '', dosage: '',
    frequency: '', duration_days: 7, instructions: '', refills: 0
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/users').then(r => setPatients(r.data.filter(u => u.role === 'user')));
  }, []);

  const handleSave = async () => {
    if (!form.patient_id || !form.medication_name) {
      toast.error('Fill in required fields');
      return;
    }
    setSaving(true);
    try {
      await api.post('/health/prescriptions', { ...form, patient_id: parseInt(form.patient_id), duration_days: parseInt(form.duration_days), refills: parseInt(form.refills) });
      toast.success('Prescription created!');
      onSaved();
      onClose();
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-white text-lg">New Prescription</h3>
          <button onClick={onClose} className="text-muted hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Patient *</label>
            <select value={form.patient_id} onChange={e => setForm(p => ({ ...p, patient_id: e.target.value }))} className="input-field text-sm">
              <option value="">Select patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Medication Name *</label>
            <input type="text" value={form.medication_name} onChange={e => setForm(p => ({ ...p, medication_name: e.target.value }))} className="input-field text-sm" placeholder="e.g. Amoxicillin" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Dosage</label>
              <input type="text" value={form.dosage} onChange={e => setForm(p => ({ ...p, dosage: e.target.value }))} className="input-field text-sm" placeholder="500mg" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Frequency</label>
              <select value={form.frequency} onChange={e => setForm(p => ({ ...p, frequency: e.target.value }))} className="input-field text-sm">
                <option value="">Select</option>
                <option value="Once daily">Once daily</option>
                <option value="Twice daily">Twice daily</option>
                <option value="Three times daily">Three times daily</option>
                <option value="Every 4 hours">Every 4 hours</option>
                <option value="As needed">As needed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Duration (days)</label>
              <input type="number" value={form.duration_days} onChange={e => setForm(p => ({ ...p, duration_days: e.target.value }))} className="input-field text-sm" min="1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Refills</label>
              <input type="number" value={form.refills} onChange={e => setForm(p => ({ ...p, refills: e.target.value }))} className="input-field text-sm" min="0" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Instructions</label>
            <textarea value={form.instructions} onChange={e => setForm(p => ({ ...p, instructions: e.target.value }))} rows={2} className="input-field text-sm resize-none" placeholder="Take with food, avoid alcohol..." />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? 'Saving...' : 'Create Prescription'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuthStore();

  const fetchData = () => {
    setIsLoading(true);
    api.get('/health/prescriptions').then(r => setPrescriptions(r.data)).finally(() => setIsLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = prescriptions.filter(rx =>
    rx.medication_name.toLowerCase().includes(search.toLowerCase()) ||
    rx.patient?.full_name.toLowerCase().includes(search.toLowerCase())
  );

  const frequencyIcons = {
    'Once daily': '1x', 'Twice daily': '2x', 'Three times daily': '3x',
    'Every 4 hours': '6x', 'As needed': 'PRN'
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Prescriptions</h2>
          <p className="text-secondary text-sm mt-0.5">{prescriptions.length} total prescriptions</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="input-field pl-9 text-sm w-48" />
          </div>
          {['provider', 'admin'].includes(user?.role) && (
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> New Rx
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active', count: prescriptions.filter(r => r.is_active).length, color: 'bg-emerald-500/15 text-emerald-400', icon: CheckCircle },
          { label: 'Total Medications', count: new Set(prescriptions.map(r => r.medication_name)).size, color: 'bg-brand-500/15 text-brand-400', icon: Pill },
          { label: 'With Refills', count: prescriptions.filter(r => r.refills > 0).length, color: 'bg-teal-500/15 text-teal-400', icon: RefreshCw },
        ].map(({ label, count, color, icon: Icon }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-bold text-white text-xl">{count}</div>
              <div className="text-secondary text-xs">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Prescriptions Grid */}
      {filtered.length === 0 ? (
        <div className="card py-20 text-center">
          <Pill className="w-12 h-12 text-muted mx-auto mb-4" />
          <p className="text-secondary">No prescriptions found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((rx, i) => {
            const endDate = rx.created_at
              ? addDays(parseISO(rx.created_at), rx.duration_days)
              : null;

            return (
              <div key={rx.id} className="card p-5 hover:border-brand-500/30 transition-all animate-slide-up" style={{ animationDelay: `${i * 30}ms` }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-brand-500/15 rounded-xl flex items-center justify-center">
                    <Pill className="w-4.5 h-4.5 text-brand-400" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${
                      frequencyIcons[rx.frequency] ? 'bg-teal-500/15 text-teal-400' : 'bg-surface-elevated text-secondary'
                    }`}>
                      {frequencyIcons[rx.frequency] || 'Rx'}
                    </span>
                    <span className={`badge ${rx.is_active ? 'badge-confirmed' : 'bg-surface-elevated text-muted border border-surface-border'}`}>
                      {rx.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <h3 className="font-display font-bold text-white text-base">{rx.medication_name}</h3>
                <p className="text-brand-400 text-sm font-medium">{rx.dosage}</p>

                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-secondary">Frequency</span>
                    <span className="text-white text-xs font-medium">{rx.frequency}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-secondary">Duration</span>
                    <span className="text-white text-xs font-medium">{rx.duration_days} days</span>
                  </div>
                  {rx.refills > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-secondary">Refills</span>
                      <span className="text-white text-xs font-medium">{rx.refills}</span>
                    </div>
                  )}
                  {endDate && (
                    <div className="flex items-center justify-between">
                      <span className="text-secondary">Ends</span>
                      <span className="text-white text-xs font-medium">{format(endDate, 'MMM d, yyyy')}</span>
                    </div>
                  )}
                </div>

                {rx.instructions && (
                  <div className="mt-3 p-2.5 bg-surface-elevated rounded-lg">
                    <p className="text-xs text-secondary leading-relaxed">{rx.instructions}</p>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-surface-border flex items-center justify-between">
                  <div>
                    {rx.patient && <p className="text-xs text-muted">Patient: <span className="text-secondary">{rx.patient.full_name}</span></p>}
                    {rx.provider && <p className="text-xs text-muted">Dr: <span className="text-secondary">{rx.provider.full_name}</span></p>}
                  </div>
                  {rx.created_at && (
                    <p className="text-xs text-muted">{format(parseISO(rx.created_at), 'MMM d')}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && <CreatePrescriptionModal onClose={() => setShowModal(false)} onSaved={fetchData} />}
    </div>
  );
}

export default Prescriptions;