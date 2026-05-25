import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Calendar, User, Pill, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

function GlobalSearch({ onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (query.length < 2) { setResults(null); return; }
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await api.get(`/advanced/search?q=${encodeURIComponent(query)}`);
        setResults(res.data);
      } catch { setResults(null); }
      finally { setIsLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const totalResults = results
    ? (results.appointments?.length || 0) + (results.users?.length || 0) + (results.prescriptions?.length || 0)
    : 0;

  const handleNav = (path) => { navigate(path); onClose(); };

  const sections = results ? [
    {
      key: 'appointments', label: 'Appointments', icon: Calendar,
      items: results.appointments,
      renderItem: (a) => ({ title: a.title, sub: a.status, action: () => handleNav('/appointments') })
    },
    {
      key: 'users', label: 'Users', icon: User,
      items: results.users,
      renderItem: (u) => ({ title: u.full_name, sub: `${u.role} • ${u.email}`, action: () => handleNav('/doctors') })
    },
    {
      key: 'prescriptions', label: 'Prescriptions', icon: Pill,
      items: results.prescriptions,
      renderItem: (p) => ({ title: p.medication_name, sub: p.dosage, action: () => handleNav('/prescriptions') })
    },
  ].filter(s => s.items?.length > 0) : [];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-start justify-center pt-20 px-4">
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.96 }}
        className="w-full max-w-2xl card shadow-card overflow-hidden"
      >
        {/* Input */}
        <div className="flex items-center gap-3 p-4 border-b border-surface-border">
          {isLoading
            ? <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            : <Search className="w-5 h-5 text-muted flex-shrink-0" />
          }
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search appointments, doctors, medications..."
            className="flex-1 bg-transparent text-white placeholder-muted focus:outline-none text-base"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-muted hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
          <button onClick={onClose} className="text-xs text-muted hover:text-white bg-surface-elevated border border-surface-border px-2 py-1 rounded-lg transition-colors font-mono">
            ESC
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto">
          {!query && (
            <div className="p-8 text-center text-secondary text-sm">
              <Search className="w-8 h-8 text-muted mx-auto mb-3" />
              Start typing to search across your healthcare records
            </div>
          )}

          {query && query.length < 2 && (
            <div className="p-4 text-center text-muted text-sm">Type at least 2 characters...</div>
          )}

          {results && totalResults === 0 && (
            <div className="p-8 text-center text-secondary text-sm">
              No results found for "<span className="text-white">{query}</span>"
            </div>
          )}

          {sections.map(section => {
            const SectionIcon = section.icon;
            return (
              <div key={section.key}>
                <div className="flex items-center gap-2 px-4 py-2 bg-surface-elevated/50 border-b border-surface-border">
                  <SectionIcon className="w-3.5 h-3.5 text-brand-400" />
                  <span className="text-xs font-bold text-secondary uppercase tracking-wider">{section.label}</span>
                  <span className="text-xs text-muted ml-auto">{section.items.length} found</span>
                </div>
                {section.items.map((item, i) => {
                  const rendered = section.renderItem(item);
                  return (
                    <button
                      key={i}
                      onClick={rendered.action}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-elevated transition-all text-left border-b border-surface-border/50"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{rendered.title}</p>
                        <p className="text-xs text-secondary capitalize">{rendered.sub}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-muted flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-4 py-3 border-t border-surface-border">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <kbd className="px-1.5 py-0.5 bg-surface-elevated border border-surface-border rounded text-xs font-mono">↵</kbd>
            <span>to select</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <kbd className="px-1.5 py-0.5 bg-surface-elevated border border-surface-border rounded text-xs font-mono">ESC</kbd>
            <span>to close</span>
          </div>
          {totalResults > 0 && (
            <span className="ml-auto text-xs text-secondary">{totalResults} result{totalResults !== 1 ? 's' : ''}</span>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default GlobalSearch;