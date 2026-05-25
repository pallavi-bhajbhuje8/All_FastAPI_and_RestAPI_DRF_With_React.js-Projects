import React, { useState, useRef } from 'react';
import {
  Brain, Plus, X, AlertTriangle, CheckCircle,
  Activity, Stethoscope, Lightbulb, Clock, ChevronRight,
  Search, Zap, Shield, Heart
} from 'lucide-react';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const COMMON_SYMPTOMS = [
  'Headache', 'Fever', 'Cough', 'Fatigue', 'Nausea',
  'Chest Pain', 'Dizziness', 'Back Pain', 'Joint Pain',
  'Shortness of Breath', 'Abdominal Pain', 'Rash'
];

const URGENCY_CONFIG = {
  emergency: { color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', icon: AlertTriangle, label: 'EMERGENCY', pulse: true },
  urgent:    { color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', icon: Clock, label: 'URGENT', pulse: false },
  moderate:  { color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30', icon: Activity, label: 'MODERATE', pulse: false },
  low:       { color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', icon: CheckCircle, label: 'LOW RISK', pulse: false },
};

function SeverityMeter({ score }) {
  const pct = (score / 10) * 100;
  const color = score >= 7 ? '#ef4444' : score >= 5 ? '#f97316' : score >= 3 ? '#f59e0b' : '#10b981';
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-secondary font-medium">Severity Score</span>
        <span className="font-display font-bold text-white text-lg">{score}<span className="text-secondary text-sm">/10</span></span>
      </div>
      <div className="h-3 bg-surface-elevated rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>Mild</span><span>Moderate</span><span>Severe</span>
      </div>
    </div>
  );
}

function SymptomChecker() {
  const [symptoms, setSymptoms] = useState([]);
  const [input, setInput] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [duration, setDuration] = useState(1);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  const addSymptom = (s) => {
    const trimmed = s.trim();
    if (!trimmed || symptoms.includes(trimmed)) return;
    setSymptoms(prev => [...prev, trimmed]);
    setInput('');
    inputRef.current?.focus();
  };

  const removeSymptom = (s) => setSymptoms(prev => prev.filter(x => x !== s));

  const handleAnalyze = async () => {
    if (symptoms.length === 0) { toast.error('Add at least one symptom'); return; }
    setIsLoading(true);
    setResult(null);
    try {
      const res = await api.post('/advanced/symptom-check', {
        symptoms,
        age: age ? parseInt(age) : 30,
        gender: gender || 'unknown',
        duration_days: parseInt(duration)
      });
      setResult(res.data);
    } catch { toast.error('Analysis failed. Please try again.'); }
    finally { setIsLoading(false); }
  };

  const urgencyCfg = result ? URGENCY_CONFIG[result.urgency_level] || URGENCY_CONFIG.low : null;
  const UrgencyIcon = urgencyCfg?.icon;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="card p-6 bg-gradient-to-r from-brand-600/20 to-teal-500/10 border-brand-500/20">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-brand-500/20 rounded-2xl flex items-center justify-center">
            <Brain className="w-7 h-7 text-brand-400" />
          </div>
          <div>
            <h2 className="font-display font-bold text-white text-2xl">AI Symptom Checker</h2>
            <p className="text-secondary text-sm mt-1">
              Describe your symptoms for an intelligent health assessment
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { icon: Shield, text: 'Privacy Protected' },
            { icon: Zap, text: 'Instant Analysis' },
            { icon: Stethoscope, text: 'Specialist Recommendation' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated rounded-lg border border-surface-border">
              <Icon className="w-3 h-3 text-brand-400" />
              <span className="text-xs text-secondary font-medium">{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Input Panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Symptom Input */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-white mb-4">Your Symptoms</h3>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSymptom(input)}
                placeholder="Type a symptom..."
                className="input-field pl-9 pr-10 text-sm"
              />
              <button
                onClick={() => addSymptom(input)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center hover:bg-brand-600 transition-all"
              >
                <Plus className="w-3.5 h-3.5 text-white" />
              </button>
            </div>

            {/* Added symptoms */}
            <AnimatePresence>
              {symptoms.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {symptoms.map(s => (
                    <motion.div
                      key={s}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex items-center gap-1.5 bg-brand-500/15 border border-brand-500/30 text-brand-400 text-xs font-medium px-3 py-1.5 rounded-lg"
                    >
                      {s}
                      <button onClick={() => removeSymptom(s)} className="hover:text-white transition-colors ml-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>

            {/* Common symptoms */}
            <div>
              <p className="text-xs text-muted mb-2 font-medium">Common symptoms:</p>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_SYMPTOMS.map(s => (
                  <button
                    key={s}
                    onClick={() => addSymptom(s)}
                    disabled={symptoms.includes(s)}
                    className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                      symptoms.includes(s)
                        ? 'bg-brand-500/15 border-brand-500/30 text-brand-400 cursor-default'
                        : 'bg-surface-elevated border-surface-border text-secondary hover:border-brand-500/50 hover:text-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Patient Info */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-white mb-4">Patient Info</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1.5">Age</label>
                <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 35" className="input-field text-sm" min="1" max="120" />
              </div>
              <div>
                <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1.5">Gender</label>
                <select value={gender} onChange={e => setGender(e.target.value)} className="input-field text-sm">
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-secondary font-semibold uppercase tracking-wider block mb-1.5">
                  Duration: <span className="text-white">{duration} day{duration > 1 ? 's' : ''}</span>
                </label>
                <input
                  type="range" min="1" max="30" value={duration}
                  onChange={e => setDuration(e.target.value)}
                  className="w-full accent-brand-500"
                />
                <div className="flex justify-between text-xs text-muted mt-1">
                  <span>Today</span><span>1 week</span><span>1 month</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isLoading || symptoms.length === 0}
            className="btn-primary w-full py-3.5 flex items-center justify-center gap-3 text-base disabled:opacity-40"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5" />
                Analyze Symptoms
              </>
            )}
          </button>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {!result && !isLoading && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card h-full min-h-96 flex flex-col items-center justify-center p-8 text-center"
              >
                <div className="w-20 h-20 bg-brand-500/10 rounded-full flex items-center justify-center mb-4">
                  <Activity className="w-9 h-9 text-brand-400" />
                </div>
                <h3 className="font-display font-bold text-white text-lg mb-2">Ready to Analyze</h3>
                <p className="text-secondary text-sm max-w-xs">Add your symptoms and click Analyze to receive an AI-powered health assessment</p>
              </motion.div>
            )}

            {isLoading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card h-full min-h-96 flex flex-col items-center justify-center p-8 text-center"
              >
                <div className="relative w-20 h-20 mb-6">
                  <div className="absolute inset-0 border-4 border-brand-500/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-transparent border-t-brand-500 rounded-full animate-spin" />
                  <div className="absolute inset-3 border-4 border-transparent border-t-teal-500 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
                </div>
                <h3 className="font-display font-bold text-white text-lg mb-2">Analyzing...</h3>
                <p className="text-secondary text-sm">Cross-referencing symptoms with medical database</p>
              </motion.div>
            )}

            {result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Urgency Banner */}
                <div className={`card p-4 border ${urgencyCfg.bg} flex items-center gap-4`}>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${urgencyCfg.pulse ? 'animate-pulse' : ''} ${urgencyCfg.bg}`}>
                    <UrgencyIcon className={`w-6 h-6 ${urgencyCfg.color}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`font-display font-bold text-sm ${urgencyCfg.color}`}>{urgencyCfg.label}</span>
                    </div>
                    <p className="text-white text-sm mt-0.5">{result.recommendation}</p>
                  </div>
                </div>

                {/* Severity */}
                <div className="card p-5">
                  <SeverityMeter score={result.severity_score} />
                </div>

                {/* Conditions Grid */}
                {result.possible_conditions?.length > 0 && (
                  <div className="card p-5">
                    <h4 className="font-display font-bold text-white mb-3 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-brand-400" />
                      Possible Conditions
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {result.possible_conditions.map(c => (
                        <div key={c} className="flex items-center gap-2 p-2.5 bg-surface-elevated rounded-lg border border-surface-border">
                          <div className="w-1.5 h-1.5 bg-brand-500 rounded-full flex-shrink-0" />
                          <span className="text-sm text-secondary">{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Specialists */}
                {result.suggested_specialists?.length > 0 && (
                  <div className="card p-5">
                    <h4 className="font-display font-bold text-white mb-3 flex items-center gap-2">
                      <Heart className="w-4 h-4 text-teal-400" />
                      Suggested Specialists
                    </h4>
                    <div className="space-y-2">
                      {result.suggested_specialists.map(s => (
                        <div key={s} className="flex items-center justify-between p-3 bg-teal-500/5 border border-teal-500/20 rounded-xl">
                          <span className="text-sm font-medium text-white">{s}</span>
                          <ChevronRight className="w-4 h-4 text-teal-400" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Health Tip */}
                <div className="card p-4 bg-brand-500/5 border-brand-500/20">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-brand-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Lightbulb className="w-4 h-4 text-brand-400" />
                    </div>
                    <div>
                      <p className="text-xs text-brand-400 font-semibold uppercase tracking-wider mb-1">Health Tip</p>
                      <p className="text-sm text-secondary">{result.health_tip}</p>
                    </div>
                  </div>
                </div>

                {/* Disclaimer */}
                <p className="text-xs text-muted text-center px-4">{result.disclaimer}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default SymptomChecker;