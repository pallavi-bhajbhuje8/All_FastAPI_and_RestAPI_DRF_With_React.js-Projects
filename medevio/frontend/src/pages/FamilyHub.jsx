import React, { useState, useEffect } from 'react';
import {
  Users, Plus, Trash2, Heart, AlertCircle,
  User, Baby, X, Edit3, ChevronDown
} from 'lucide-react';
import api from '../api';
import { PageLoader } from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const RELATIONSHIPS = ['Spouse', 'Parent', 'Child', 'Sibling', 'Grandparent', 'Grandchild', 'Other'];
const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const REL_ICONS = { Spouse: '💑', Parent: '👨‍👩‍👦', Child: '👶', Sibling: '👫', Grandparent: '👴', Grandchild: '🧒', Other: '👤' };

function AddMemberModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '', relationship: 'Spouse', date_of_birth: '',
    blood_type: '', allergies: '', conditions: '', medications: '', emergency_contact: ''
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      await api.post('/ultra/family-members', form);
      toast.success('Family member added!');
      onSaved();
      onClose();
    } catch { toast.error('Failed to add'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg animate-slide-up overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-surface-border">
          <h3 className="font-display font-bold text-white text-lg">Add Family Member</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-muted hover:text-white" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Full Name *</label>
              <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field text-sm" placeholder="e.g. Jane Doe" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Relationship</label>
              <select value={form.relationship} onChange={e => setForm(p => ({ ...p, relationship: e.target.value }))} className="input-field text-sm">
                {RELATIONSHIPS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Date of Birth</label>
              <input type="date" value={form.date_of_birth} onChange={e => setForm(p => ({ ...p, date_of_birth: e.target.value }))} className="input-field text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Blood Type</label>
              <select value={form.blood_type} onChange={e => setForm(p => ({ ...p, blood_type: e.target.value }))} className="input-field text-sm">
                <option value="">Select</option>
                {BLOOD_TYPES.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>
          {[
            { label: 'Allergies', key: 'allergies', placeholder: 'List any allergies...' },
            { label: 'Medical Conditions', key: 'conditions', placeholder: 'e.g. Asthma, Diabetes' },
            { label: 'Current Medications', key: 'medications', placeholder: 'List medications...' },
            { label: 'Emergency Contact', key: 'emergency_contact', placeholder: '+1 (555) 000-0000' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">{label}</label>
              <input type="text" value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} className="input-field text-sm" placeholder={placeholder} />
            </div>
          ))}
        </div>
        <div className="flex gap-3 p-5 border-t border-surface-border">
          <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : 'Add Member'}</button>
        </div>
      </div>
    </div>
  );
}

function MemberCard({ member, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const relIcon = REL_ICONS[member.relationship] || '👤';

  const age = member.date_of_birth
    ? Math.floor((Date.now() - new Date(member.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  return (
    <div className="card hover:border-brand-500/30 transition-all overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-brand-500/15 rounded-2xl flex items-center justify-center text-2xl">
              {relIcon}
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base">{member.name}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="badge bg-surface-elevated text-secondary border border-surface-border">{member.relationship}</span>
                {age !== null && <span className="text-xs text-muted">{age}y</span>}
                {member.blood_type && <span className="text-xs font-mono font-bold text-red-400">{member.blood_type}</span>}
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-white hover:bg-surface-elevated transition-all"
            >
              <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
            </button>
            <button
              onClick={() => onDelete(member.id)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {expanded && (
          <div className="mt-3 pt-3 border-t border-surface-border space-y-2.5 animate-fade-in">
            {[
              { label: '🤧 Allergies', value: member.allergies },
              { label: '🏥 Conditions', value: member.conditions },
              { label: '💊 Medications', value: member.medications },
              { label: '📞 Emergency', value: member.emergency_contact },
            ].map(({ label, value }) => value ? (
              <div key={label} className="p-2.5 bg-surface-elevated rounded-lg border border-surface-border">
                <p className="text-xs text-muted mb-0.5">{label}</p>
                <p className="text-sm text-secondary">{value}</p>
              </div>
            ) : null)}
          </div>
        )}
      </div>
    </div>
  );
}

function FamilyHub() {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchData = () => {
    api.get('/ultra/family-members').then(r => setMembers(r.data)).finally(() => setIsLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Remove this family member?')) return;
    try {
      await api.delete(`/ultra/family-members/${id}`);
      toast.success('Removed');
      fetchData();
    } catch { toast.error('Failed to remove'); }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Family Health Hub</h2>
          <p className="text-secondary text-sm mt-0.5">Manage health records for your loved ones</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Family Members', value: members.length, icon: Users, color: 'bg-brand-500/15 text-brand-400' },
          { label: 'With Conditions', value: members.filter(m => m.conditions).length, icon: Heart, color: 'bg-red-500/15 text-red-400' },
          { label: 'On Medications', value: members.filter(m => m.medications).length, icon: AlertCircle, color: 'bg-yellow-500/15 text-yellow-400' },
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

      {members.length === 0 ? (
        <div className="card py-20 text-center">
          <Users className="w-14 h-14 text-muted mx-auto mb-4" />
          <h3 className="font-semibold text-white text-lg mb-2">No family members added</h3>
          <p className="text-secondary text-sm mb-5">Keep track of your family's health information in one place</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">Add First Member</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m, i) => (
            <div key={m.id} className="animate-slide-up" style={{ animationDelay: `${i * 40}ms` }}>
              <MemberCard member={m} onDelete={handleDelete} />
            </div>
          ))}
        </div>
      )}

      {showModal && <AddMemberModal onClose={() => setShowModal(false)} onSaved={fetchData} />}
    </div>
  );
}

export default FamilyHub;