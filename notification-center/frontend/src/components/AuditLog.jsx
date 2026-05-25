import { useState, useEffect, useRef } from 'react'
import { Shield, Clock, User, Filter, Download, Trash2, Search, ChevronDown } from 'lucide-react'
import { format } from 'date-fns'

const ACTION_TYPES = {
  created:      { color: '#10b981', bg: '#d1fae5', label: 'Created',      emoji: '➕' },
  read:         { color: '#0ea5e9', bg: '#e0f2fe', label: 'Marked Read',  emoji: '✅' },
  deleted:      { color: '#f43f5e', bg: '#ffe4e6', label: 'Deleted',      emoji: '🗑️' },
  archived:     { color: '#8f8fa8', bg: '#f0f0f7', label: 'Archived',     emoji: '📦' },
  pinned:       { color: '#6c47ff', bg: '#ede9ff', label: 'Pinned',       emoji: '📌' },
  snoozed:      { color: '#f59e0b', bg: '#fef3c7', label: 'Snoozed',      emoji: '💤' },
  bulk_read:    { color: '#0ea5e9', bg: '#e0f2fe', label: 'Bulk Read',    emoji: '✔️' },
  bulk_deleted: { color: '#f43f5e', bg: '#ffe4e6', label: 'Bulk Deleted', emoji: '🗑️' },
  exported:     { color: '#6c47ff', bg: '#ede9ff', label: 'Exported',     emoji: '📤' },
  rule_fired:   { color: '#f59e0b', bg: '#fef3c7', label: 'Rule Fired',   emoji: '⚡' },
  ws_connect:   { color: '#10b981', bg: '#d1fae5', label: 'WS Connected', emoji: '🔌' },
  ws_disconnect:{ color: '#f43f5e', bg: '#ffe4e6', label: 'WS Lost',      emoji: '🔌' },
}

// Global audit log store (simple singleton)
const auditEntries = []
export function addAuditEntry(action, details = {}) {
  auditEntries.unshift({
    id:        `audit_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
    action,
    details,
    user:      'user_1',
    timestamp: new Date().toISOString(),
    ip:        '127.0.0.1',
    session:   'sess_' + Math.random().toString(36).slice(2,8),
  })
  if (auditEntries.length > 500) auditEntries.pop()
}

// Auto-log WS events
export function useAuditLogger() {
  useEffect(() => {
    addAuditEntry('ws_connect', { url: 'ws://localhost:8000' })
    return () => addAuditEntry('ws_disconnect', {})
  }, [])
}

export default function AuditLog() {
  const [entries,   setEntries]   = useState([...auditEntries])
  const [filter,    setFilter]    = useState('all')
  const [search,    setSearch]    = useState('')
  const [expanded,  setExpanded]  = useState(null)
  const intervalRef = useRef(null)

  // Refresh entries
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setEntries([...auditEntries])
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [])

  const filtered = entries.filter((e) => {
    const matchAction = filter === 'all' || e.action === filter
    const matchSearch = !search || e.action.includes(search.toLowerCase()) ||
      JSON.stringify(e.details).toLowerCase().includes(search.toLowerCase())
    return matchAction && matchSearch
  })

  const exportLog = () => {
    const csv = [
      'timestamp,action,user,details',
      ...entries.map((e) =>
        `"${e.timestamp}","${e.action}","${e.user}","${JSON.stringify(e.details).replace(/"/g,"'")}"`)
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = `audit_log_${Date.now()}.csv`; a.click()
    URL.revokeObjectURL(url)
    addAuditEntry('exported', { format: 'csv', count: entries.length })
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: '#ede9ff' }}>
            <Shield size={18} style={{ color: '#6c47ff' }} />
          </div>
          <div>
            <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>Audit Log</h3>
            <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>{entries.length} events tracked</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportLog} className="btn btn-outline text-xs gap-1.5">
            <Download size={12} /> Export CSV
          </button>
          <button onClick={() => { auditEntries.length = 0; setEntries([]) }} className="btn btn-danger text-xs gap-1.5">
            <Trash2 size={12} /> Clear
          </button>
        </div>
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#b4b4c8' }} />
          <input
            className="input-field pl-9 text-sm"
            placeholder="Search audit entries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field w-36 text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Actions</option>
          {Object.keys(ACTION_TYPES).map((k) => (
            <option key={k} value={k}>{ACTION_TYPES[k].label}</option>
          ))}
        </select>
      </div>

      {/* Log entries */}
      <div className="card overflow-hidden">
        {/* Table header */}
        <div
          className="grid gap-3 px-4 py-2 text-xs font-mono uppercase tracking-wider"
          style={{ gridTemplateColumns: '140px 120px 1fr 80px', background: '#f8f8fc', borderBottom: '1px solid #f0f0f7', color: '#b4b4c8' }}
        >
          <span>Timestamp</span>
          <span>Action</span>
          <span>Details</span>
          <span>User</span>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y" style={{ borderColor: '#f8f8fc' }}>
          {filtered.length === 0 ? (
            <div className="text-center py-12" style={{ color: '#b4b4c8' }}>
              <Shield size={24} className="mx-auto mb-2" style={{ opacity: 0.4 }} />
              <p className="text-sm font-mono">No audit entries yet</p>
            </div>
          ) : filtered.map((entry) => {
            const cfg = ACTION_TYPES[entry.action] || { color: '#8f8fa8', bg: '#f0f0f7', label: entry.action, emoji: '📋' }
            const isExpanded = expanded === entry.id
            return (
              <div key={entry.id}>
                <div
                  className="grid gap-3 px-4 py-3 cursor-pointer hover:bg-violet-pale2 transition-colors items-center"
                  style={{ gridTemplateColumns: '140px 120px 1fr 80px' }}
                  onClick={() => setExpanded(isExpanded ? null : entry.id)}
                >
                  <span className="text-xs font-mono" style={{ color: '#8f8fa8' }}>
                    {format(new Date(entry.timestamp), 'HH:mm:ss.SSS')}
                  </span>
                  <span
                    className="badge w-fit"
                    style={{ background: cfg.bg, color: cfg.color }}
                  >
                    {cfg.emoji} {cfg.label}
                  </span>
                  <span className="text-xs truncate" style={{ color: '#4a4a60' }}>
                    {Object.keys(entry.details).length > 0
                      ? Object.entries(entry.details).map(([k,v]) => `${k}: ${v}`).join(' · ')
                      : '—'}
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>{entry.user}</span>
                    <ChevronDown size={12} style={{ color: '#b4b4c8', transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                  </div>
                </div>
                {isExpanded && (
                  <div className="px-4 pb-3 animate-fade-in" style={{ background: '#fafafa', borderTop: '1px solid #f0f0f7' }}>
                    <pre className="text-xs font-mono p-3 rounded-xl overflow-auto" style={{ background: '#f0f0f7', color: '#4a4a60', maxHeight: 120 }}>
                      {JSON.stringify(entry, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Live indicator */}
      <div className="flex items-center gap-2 text-xs font-mono" style={{ color: '#8f8fa8' }}>
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#10b981', animation: 'pulse 2s ease-in-out infinite' }} />
        Auto-refreshing every second
      </div>
    </div>
  )
}