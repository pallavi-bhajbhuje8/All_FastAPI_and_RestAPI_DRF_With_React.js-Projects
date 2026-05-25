import React, { useState } from 'react';
import {
  Shield, Plus, X, AlertTriangle, CheckCircle,
  Zap, Info, ChevronRight, Pill, Search
} from 'lucide-react';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const SEVERITY_CONFIG = {
  HIGH:     { color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/30',    icon: AlertTriangle, label: 'High Risk' },
  MODERATE: { color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30', icon: Info,          label: 'Moderate' },
  LOW:      { color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', icon: CheckCircle, label: 'Low Risk' },
};

const COMMON_MEDS = [
  'Aspirin','Warfarin','Metformin','Lisinopril','Simvastatin','Atorvastatin',
  'Omeprazole','Methotrexate','Ibuprofen','Amoxicillin','Ciprofloxacin',
  'Clopidogrel','Digoxin','Lithium','Tramadol'
];

function SafetyGauge({ score }) {
  const color = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const label = score >= 80 ? 'Safe' : score >= 50 ? 'Caution' : 'Danger';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#252D3E" strokeWidth="12"/>
          <motion.circle
            cx="60" cy="60" r="50" fill="none" stroke={color} strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 50}`}
            initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
            animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - score / 100) }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center rotate-90">
          <span className="font-display font-bold text-2xl text-white">{score}</span>
          <span className="text-xs font-semibold" style={{ color }}>{label}</span>
        </div>
      </div>
      <p className="text-secondary text-sm mt-2">Safety Score</p>
    </div>
  );
}

function DrugInteractionChecker() {
  const [medications, setMedications] = useState([]);
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const addMed = (med) => {
    const t = med.trim();
    if (!t || medications.map(m => m.toLowerCase()).includes(t.toLowerCase())) return;
    setMedications(p => [...p, t]);
    setInput('');
  };

  const handleCheck = async () => {
    if (medications.length < 2) { toast.error('Add at least 2 medications to check'); return; }
    setIsLoading(true);
    setResult(null);
    try {
      const res = await api.post('/ultra/drug-interactions', { medications });
      setResult(res.data);
    } catch { toast.error('Check failed'); }
    finally { setIsLoading(false); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Hero */}
      <div className="card p-6 bg-gradient-to-r from-red-500/10 to-orange-500/5 border-red-500/20">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-red-500/15 rounded-2xl flex items-center justify-center">
            <Shield className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <h2 className="font-display font-bold text-white text-2xl">Drug Interaction Checker</h2>
            <p className="text-secondary text-sm mt-1">
              Check for dangerous interactions between your medications
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Input */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-5">
            <h3 className="font-display font-bold text-white mb-4">Your Medications</h3>
            <div className="relative mb-3">
              <Pill className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addMed(input)}
                placeholder="Type medication name..."
                className="input-field pl-9 pr-10 text-sm"
              />
              <button onClick={() => addMed(input)} className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-red-500 rounded-lg flex items-center justify-center hover:bg-red-600 transition-all">
                <Plus className="w-3.5 h-3.5 text-white" />
              </button>
            </div>

            <AnimatePresence>
              {medications.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {medications.map(m => (
                    <motion.div
                      key={m}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-medium px-3 py-1.5 rounded-lg"
                    >
                      <Pill className="w-3 h-3" />
                      {m}
                      <button onClick={() => setMedications(p => p.filter(x => x !== m))} className="hover:text-white ml-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>

            <div>
              <p className="text-xs text-muted mb-2 font-medium">Common medications:</p>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {COMMON_MEDS.map(m => (
                  <button
                    key={m}
                    onClick={() => addMed(m)}
                    disabled={medications.map(x => x.toLowerCase()).includes(m.toLowerCase())}
                    className={`text-xs px-2 py-1 rounded border transition-all ${
                      medications.map(x => x.toLowerCase()).includes(m.toLowerCase())
                        ? 'bg-red-500/10 border-red-500/20 text-red-400/50 cursor-default'
                        : 'bg-surface-elevated border-surface-border text-secondary hover:border-red-500/40 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleCheck}
            disabled={isLoading || medications.length < 2}
            className="w-full py-3.5 bg-red-500 hover:bg-red-600 disabled:opacity-40 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            {isLoading
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Checking...</>
              : <><Shield className="w-4 h-4" />Check Interactions</>
            }
          </button>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {!result && !isLoading && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card h-full min-h-80 flex flex-col items-center justify-center p-8 text-center">
                <Shield className="w-16 h-16 text-muted mb-4" />
                <h3 className="font-display font-bold text-white text-lg mb-2">Ready to Check</h3>
                <p className="text-secondary text-sm">Add 2 or more medications to check for dangerous interactions</p>
              </motion.div>
            )}

            {result && (
              <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {/* Score Card */}
                <div className="card p-6">
                  <div className="flex items-center gap-8">
                    <SafetyGauge score={result.safety_score} />
                    <div className="flex-1">
                      <div className={clsx(
                        'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm font-bold mb-3',
                        result.is_safe_combination
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-red-500/10 border-red-500/30 text-red-400'
                      )}>
                        {result.is_safe_combination
                          ? <><CheckCircle className="w-4 h-4" />Safe Combination</>
                          : <><AlertTriangle className="w-4 h-4" />{result.high_severity_count} High Risk Interaction{result.high_severity_count !== 1 ? 's' : ''}</>
                        }
                      </div>
                      <p className="text-white font-medium">{result.recommendation}</p>
                      <p className="text-secondary text-sm mt-1">
                        {result.medications_checked.length} medications • {result.total_interactions} interaction{result.total_interactions !== 1 ? 's' : ''} found
                      </p>
                    </div>
                  </div>
                </div>

                {/* Interactions */}
                {result.interactions.length > 0 && (
                  <div className="card p-5">
                    <h4 className="font-display font-bold text-white mb-3">Found Interactions</h4>
                    <div className="space-y-3">
                      {result.interactions.map((inter, i) => {
                        const cfg = SEVERITY_CONFIG[inter.severity] || SEVERITY_CONFIG.LOW;
                        const Icon = cfg.icon;
                        return (
                          <div key={i} className={`p-4 rounded-xl border ${cfg.bg}`}>
                            <div className="flex items-start gap-3">
                              <Icon className={`w-5 h-5 mt-0.5 ${cfg.color} flex-shrink-0`} />
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-bold text-white capitalize">{inter.drug_1}</span>
                                  <span className="text-muted">+</span>
                                  <span className="text-sm font-bold text-white capitalize">{inter.drug_2}</span>
                                  <span className={`badge text-xs ml-auto ${cfg.color} ${cfg.bg} border`}>{cfg.label}</span>
                                </div>
                                <p className="text-sm text-secondary">{inter.effect}</p>
                                <p className="text-xs text-muted mt-1">{inter.recommendation}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Warnings */}
                {result.general_warnings.length > 0 && (
                  <div className="card p-5">
                    <h4 className="font-display font-bold text-white mb-3">General Warnings</h4>
                    <div className="space-y-2">
                      {result.general_warnings.map((w, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-secondary">
                          <Info className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                          {w}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.is_safe_combination && (
                  <div className="card p-4 bg-emerald-500/5 border-emerald-500/20">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-400" />
                      <p className="text-sm text-emerald-400 font-medium">No known interactions found between these medications. Always consult your doctor.</p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default DrugInteractionChecker;