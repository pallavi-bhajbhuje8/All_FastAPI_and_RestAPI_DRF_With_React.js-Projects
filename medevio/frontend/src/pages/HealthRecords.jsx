import React, { useEffect, useState } from 'react';
import {
  Heart, Activity, Thermometer, Droplets, Wind,
  Plus, Save, FileText, AlertCircle, Phone, Edit3
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import api from '../api';
import toast from 'react-hot-toast';
import { PageLoader } from '../components/LoadingSpinner';

const VitalCard = ({ icon: Icon, label, value, unit, color, normal }) => (
  <div className="card p-4 hover:border-brand-500/30 transition-all">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4" />
      </div>
      {value && (
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
          normal ? 'bg-emerald-500/15 text-emerald-400' : 'bg-yellow-500/15 text-yellow-400'
        }`}>
          {normal ? 'Normal' : 'Check'}
        </span>
      )}
    </div>
    <div className="font-display font-bold text-xl text-white">
      {value ?? '—'} <span className="text-sm font-normal text-secondary">{unit}</span>
    </div>
    <p className="text-secondary text-xs mt-0.5">{label}</p>
  </div>
);

function AddVitalModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    systolic_bp: '', diastolic_bp: '', heart_rate: '',
    blood_glucose: '', temperature: '', oxygen_saturation: ''
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {};
      Object.entries(form).forEach(([k, v]) => { if (v) payload[k] = parseFloat(v); });
      await api.post('/health/vitals', payload);
      toast.success('Vitals recorded!');
      onSaved();
      onClose();
    } catch { toast.error('Failed to save vitals'); }
    finally { setSaving(false); }
  };

  const fields = [
    { key: 'systolic_bp',      label: 'Systolic BP',      unit: 'mmHg', placeholder: '120' },
    { key: 'diastolic_bp',     label: 'Diastolic BP',     unit: 'mmHg', placeholder: '80' },
    { key: 'heart_rate',       label: 'Heart Rate',       unit: 'bpm',  placeholder: '72' },
    { key: 'blood_glucose',    label: 'Blood Glucose',    unit: 'mg/dL',placeholder: '100' },
    { key: 'temperature',      label: 'Temperature',      unit: '°C',   placeholder: '37.0' },
    { key: 'oxygen_saturation',label: 'SpO2',             unit: '%',    placeholder: '98' },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-6 animate-slide-up">
        <h3 className="font-display font-bold text-white text-lg mb-5">Record Vitals</h3>
        <div className="grid grid-cols-2 gap-3 mb-5">
          {fields.map(f => (
            <div key={f.key}>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">
                {f.label} <span className="text-muted normal-case">({f.unit})</span>
              </label>
              <input
                type="number"
                value={form[f.key]}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                className="input-field text-sm"
              />
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? 'Saving...' : 'Save Vitals'}
          </button>
        </div>
      </div>
    </div>
  );
}

function HealthRecords() {
  const [record, setRecord] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showVitalModal, setShowVitalModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    blood_type: '', height_cm: '', weight_kg: '', allergies: '',
    chronic_conditions: '', current_medications: '',
    emergency_contact_name: '', emergency_contact_phone: '', notes: ''
  });

  const fetchData = async () => {
    try {
      const [rec, chart] = await Promise.all([
        api.get('/health/record'),
        api.get('/health/vitals/chart')
      ]);
      setRecord(rec.data);
      setChartData(chart.data);
      if (rec.data && Object.keys(rec.data).length) {
        setForm({
          blood_type: rec.data.blood_type || '',
          height_cm: rec.data.height_cm || '',
          weight_kg: rec.data.weight_kg || '',
          allergies: rec.data.allergies || '',
          chronic_conditions: rec.data.chronic_conditions || '',
          current_medications: rec.data.current_medications || '',
          emergency_contact_name: rec.data.emergency_contact_name || '',
          emergency_contact_phone: rec.data.emergency_contact_phone || '',
          notes: rec.data.notes || ''
        });
      }
    } catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    try {
      await api.post('/health/record', form);
      toast.success('Health record updated!');
      setEditMode(false);
      fetchData();
    } catch { toast.error('Failed to save'); }
  };

  const latestVital = record?.vitals?.[0] || {};

  const bmi = form.height_cm && form.weight_kg
    ? (form.weight_kg / Math.pow(form.height_cm / 100, 2)).toFixed(1)
    : null;

  const bmiCategory = bmi
    ? bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'
    : null;

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Health Records</h2>
          <p className="text-secondary text-sm mt-0.5">Your complete medical profile</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowVitalModal(true)}
            className="btn-ghost flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" /> Add Vitals
          </button>
          <button
            onClick={() => editMode ? handleSave() : setEditMode(true)}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            {editMode ? <><Save className="w-4 h-4" /> Save</> : <><Edit3 className="w-4 h-4" /> Edit Record</>}
          </button>
        </div>
      </div>

      {/* Vitals Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <VitalCard
          icon={Heart} label="Blood Pressure" unit="mmHg"
          value={latestVital.systolic_bp ? `${latestVital.systolic_bp}/${latestVital.diastolic_bp}` : null}
          color="bg-red-500/15 text-red-400"
          normal={latestVital.systolic_bp < 130}
        />
        <VitalCard
          icon={Activity} label="Heart Rate" unit="bpm"
          value={latestVital.heart_rate}
          color="bg-pink-500/15 text-pink-400"
          normal={latestVital.heart_rate >= 60 && latestVital.heart_rate <= 100}
        />
        <VitalCard
          icon={Droplets} label="Blood Glucose" unit="mg/dL"
          value={latestVital.blood_glucose}
          color="bg-orange-500/15 text-orange-400"
          normal={latestVital.blood_glucose < 140}
        />
        <VitalCard
          icon={Thermometer} label="Temperature" unit="°C"
          value={latestVital.temperature}
          color="bg-yellow-500/15 text-yellow-400"
          normal={latestVital.temperature >= 36.1 && latestVital.temperature <= 37.2}
        />
        <VitalCard
          icon={Wind} label="SpO2" unit="%"
          value={latestVital.oxygen_saturation}
          color="bg-teal-500/15 text-teal-400"
          normal={latestVital.oxygen_saturation >= 95}
        />
        <div className="card p-4 hover:border-brand-500/30 transition-all">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-brand-500/15 text-brand-400 mb-3">
            <Activity className="w-4 h-4" />
          </div>
          <div className="font-display font-bold text-xl text-white">
            {bmi ?? '—'}
          </div>
          <p className="text-secondary text-xs mt-0.5">BMI • {bmiCategory ?? 'N/A'}</p>
        </div>
      </div>

      {/* Chart + Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vitals Chart */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="font-display font-bold text-white text-base mb-5">Vitals History</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252D3E" />
                <XAxis dataKey="date" stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                <YAxis stroke="#4A5568" tick={{ fill: '#8B99B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#161B27', border: '1px solid #252D3E', borderRadius: '12px' }}
                  labelStyle={{ color: '#8B99B8' }}
                />
                <Legend />
                <Line type="monotone" dataKey="systolic" name="Systolic BP" stroke="#ef4444" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="heart_rate" name="Heart Rate" stroke="#ec4899" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="glucose" name="Glucose" stroke="#f97316" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="oxygen" name="SpO2" stroke="#14b8a6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-secondary">
              <Activity className="w-10 h-10 text-muted mb-3" />
              <p className="text-sm">No vitals recorded yet</p>
              <button onClick={() => setShowVitalModal(true)} className="text-brand-400 text-sm mt-2 hover:text-brand-300 transition-colors">
                Record your first vital →
              </button>
            </div>
          )}
        </div>

        {/* Profile Summary */}
        <div className="card p-6 space-y-4">
          <h3 className="font-display font-bold text-white text-base">Profile Summary</h3>
          {[
            { label: 'Blood Type', key: 'blood_type', placeholder: 'e.g. A+' },
            { label: 'Height (cm)', key: 'height_cm', placeholder: '170', type: 'number' },
            { label: 'Weight (kg)', key: 'weight_kg', placeholder: '70', type: 'number' },
          ].map(({ label, key, placeholder, type = 'text' }) => (
            <div key={key}>
              <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1">{label}</label>
              {editMode ? (
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="input-field text-sm"
                />
              ) : (
                <p className="text-white text-sm font-medium">{record?.[key] || <span className="text-muted">Not set</span>}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Medical Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Medical Details */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-brand-400" />
            <h3 className="font-display font-bold text-white text-base">Medical Details</h3>
          </div>
          {[
            { label: 'Allergies', key: 'allergies', placeholder: 'List any allergies...' },
            { label: 'Chronic Conditions', key: 'chronic_conditions', placeholder: 'e.g. Diabetes, Hypertension' },
            { label: 'Current Medications', key: 'current_medications', placeholder: 'List medications...' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1">{label}</label>
              {editMode ? (
                <textarea
                  value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  rows={2}
                  className="input-field text-sm resize-none"
                />
              ) : (
                <p className="text-white text-sm leading-relaxed">
                  {record?.[key] || <span className="text-muted">None recorded</span>}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Emergency Contact */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-red-500/15 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-red-400" />
            </div>
            <h3 className="font-display font-bold text-white text-base">Emergency Contact</h3>
          </div>
          {[
            { label: 'Contact Name', key: 'emergency_contact_name', placeholder: 'Full name' },
            { label: 'Contact Phone', key: 'emergency_contact_phone', placeholder: '+1 (555) 000-0000' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1">{label}</label>
              {editMode ? (
                <input
                  type="text"
                  value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="input-field text-sm"
                />
              ) : (
                <p className="text-white text-sm font-medium">{record?.[key] || <span className="text-muted">Not set</span>}</p>
              )}
            </div>
          ))}

          {/* SOS Button */}
          <div className="mt-4 p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center animate-pulse">
                <Phone className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Emergency SOS</p>
                <p className="text-xs text-secondary">
                  {record?.emergency_contact_name
                    ? `Call ${record.emergency_contact_name}`
                    : 'Add emergency contact above'}
                </p>
              </div>
              {record?.emergency_contact_phone && (
                <a
                  href={`tel:${record.emergency_contact_phone}`}
                  className="ml-auto px-3 py-1.5 bg-red-500 text-white text-xs font-bold rounded-lg hover:bg-red-600 transition-all"
                >
                  CALL
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {showVitalModal && (
        <AddVitalModal onClose={() => setShowVitalModal(false)} onSaved={fetchData} />
      )}
    </div>
  );
}

export default HealthRecords;