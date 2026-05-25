import { useState, useEffect } from 'react'
import { Clock, X, BellOff, Bell } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const SNOOZE_OPTS = [
  { label: '5 min',  value: 5    },
  { label: '15 min', value: 15   },
  { label: '30 min', value: 30   },
  { label: '1 hour', value: 60   },
  { label: '2 hours',value: 120  },
  { label: 'Tomorrow',value: 1440},
]

function useCountdown(endsAt) {
  const [rem, setRem] = useState(0)
  useEffect(() => {
    if (!endsAt) return
    const tick = () => setRem(Math.max(0, endsAt - Date.now()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [endsAt])
  const m = Math.floor(rem / 60000)
  const s = Math.floor((rem % 60000) / 1000)
  return { rem, fmt: `${m}:${String(s).padStart(2,'0')}` }
}

function SnoozeItem({ item, onCancel }) {
  const { rem, fmt } = useCountdown(item.endsAt)
  const pct = item.duration > 0 ? Math.max(0, (rem / (item.duration * 60000)) * 100) : 0
  return (
    <div className="p-4 rounded-2xl relative overflow-hidden" style={{ background: 'white', border: '1.5px solid #e8e8f0' }}>
      <div className="absolute bottom-0 left-0 h-1 transition-all" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#6c47ff,#0ea5e9)' }} />
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <BellOff size={14} style={{ color: '#6c47ff' }} />
          <span className="font-body text-sm" style={{ color: '#1a1a24', fontWeight: 700 }}>{item.title}</span>
        </div>
        <button onClick={() => onCancel(item.id)} className="btn btn-ghost p-1"><X size={13} style={{ color: '#f43f5e' }} /></button>
      </div>
      <p className="text-xs mb-2" style={{ color: '#8f8fa8' }}>{item.message}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-mono" style={{ color: '#6c47ff' }}>
          <Clock size={11} /> Resumes in <strong>{fmt}</strong>
        </div>
        <span className="badge badge-violet">{item.label}</span>
      </div>
    </div>
  )
}

export default function SnoozeManager() {
  const { notifications, addToast } = useNotificationStore()
  const [snoozed,  setSnoozed]  = useState([])
  const [selected, setSelected] = useState('')

  // Auto-unsnooze check
  useEffect(() => {
    if (!snoozed.length) return
    const id = setInterval(() => {
      const now     = Date.now()
      const expired = snoozed.filter((s) => s.endsAt <= now)
      if (expired.length) {
        expired.forEach((s) => addToast({ type: s.type || 'info', title: `🔔 Reminder: ${s.title}`, message: s.message }))
        setSnoozed((p) => p.filter((s) => s.endsAt > now))
      }
    }, 5000)
    return () => clearInterval(id)
  }, [snoozed, addToast])

  const snooze = (minutes) => {
    const n = notifications.find((n) => String(n.id) === selected)
    if (!n) return
    const opt = SNOOZE_OPTS.find((o) => o.value === minutes)
    setSnoozed((p) => [...p, {
      id:       `sn_${Date.now()}`,
      ...n,
      duration: minutes,
      endsAt:   Date.now() + minutes * 60000,
      label:    opt?.label || `${minutes}m`,
    }])
    setSelected('')
    addToast({ type: 'info', title: 'Snoozed', message: `"${n.title}" will remind you in ${opt?.label}` })
  }

  const cancel = (id) => {
    setSnoozed((p) => p.filter((s) => s.id !== id))
    addToast({ type: 'info', title: 'Cancelled', message: 'Snooze removed' })
  }

  const unread = notifications.filter((n) => !n.read_status).slice(0, 10)

  return (
    <div className="space-y-4 animate-fade-up">
      <div>
        <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>Snooze Manager</h3>
        <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>Temporarily silence and schedule reminders</p>
      </div>

      {/* Active snoozes */}
      {snoozed.length > 0 && (
        <div>
          <p className="text-xs font-mono uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: '#f59e0b', fontWeight: 700 }}>
            <BellOff size={12} /> Active ({snoozed.length})
          </p>
          <div className="space-y-2">{snoozed.map((s) => <SnoozeItem key={s.id} item={s} onCancel={cancel} />)}</div>
        </div>
      )}

      {/* Snooze picker */}
      <div className="card p-5">
        <p className="text-xs font-mono uppercase tracking-wider mb-3" style={{ color: '#6c47ff', fontWeight: 700 }}>Snooze a Notification</p>
        <select className="input-field text-sm mb-3" value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option value="">Choose notification…</option>
          {unread.map((n) => <option key={n.id} value={n.id}>[{n.type}] {n.title}</option>)}
        </select>
        {selected && (
          <div className="grid grid-cols-3 gap-2">
            {SNOOZE_OPTS.map(({ label, value }) => (
              <button key={value} onClick={() => snooze(value)} className="btn btn-outline text-xs justify-center">
                <Clock size={11} /> {label}
              </button>
            ))}
          </div>
        )}
        {unread.length === 0 && (
          <p className="text-xs font-mono text-center py-4" style={{ color: '#b4b4c8' }}>No unread notifications</p>
        )}
      </div>
    </div>
  )
}