import { useState } from 'react'
import { Users, Send, RefreshCw, CheckCircle2 } from 'lucide-react'
import { notificationService } from '../services/api'
import useNotificationStore from '../store/notificationStore'

const FAKE_USERS = [
  { id: 'user_1', name: 'Alex Chen',   avatar: '👨‍💻', role: 'Admin'    },
  { id: 'user_2', name: 'Sarah Kim',   avatar: '👩‍🎨', role: 'Designer' },
  { id: 'user_3', name: 'Mike Torres', avatar: '👨‍🔬', role: 'Engineer' },
  { id: 'user_4', name: 'Priya Patel', avatar: '👩‍💼', role: 'PM'       },
]

const QUICK = [
  { title: 'Deploy Complete',  message: 'v3.1.0 live in production', type: 'success', priority: 'high'     },
  { title: 'Database Alert',   message: 'High query latency 500ms',  type: 'warning', priority: 'high'     },
  { title: 'New Sign Up',      message: 'Enterprise user onboarded', type: 'info',    priority: 'medium'   },
  { title: 'Payment Failed',   message: '$499 charge declined',      type: 'error',   priority: 'critical' },
]

const TC = { success: '#10b981', error: '#f43f5e', info: '#0ea5e9', warning: '#f59e0b' }
const TB = { success: '#d1fae5', error: '#ffe4e6', info: '#e0f2fe', warning: '#fef3c7' }

export default function MultiUserSimulator() {
  const { addToast, fetchStats } = useNotificationStore()
  const [selected,   setSelected]   = useState(['user_1'])
  const [sending,    setSending]     = useState(false)
  const [blastCount, setBlastCount]  = useState(0)
  const [customMsg,  setCustomMsg]   = useState('')

  const toggle = (id) =>
    setSelected((p) => p.includes(id) ? p.filter((u) => u !== id) : [...p, id])

  const blast = async (payload) => {
    if (selected.length === 0) {
      addToast({ type: 'warning', title: 'No users selected', message: 'Select at least one user' })
      return
    }
    setSending(true)
    try {
      await Promise.all(
        selected.map((userId) =>
          notificationService.createNotification({
            user_id: userId,
            source:  'simulator',
            ...payload,
          })
        )
      )
      setBlastCount((p) => p + selected.length)
      addToast({ type: 'success', title: 'Blast sent!', message: `Delivered to ${selected.length} user(s)` })
      fetchStats()
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: err.message })
    } finally {
      setSending(false)
    }
  }

  const sendCustom = () => {
    if (!customMsg.trim()) return
    blast({ title: 'Custom Message', message: customMsg, type: 'info', priority: 'medium' })
    setCustomMsg('')
  }

  return (
    <div className="card p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#ede9ff' }}>
            <Users size={16} style={{ color: '#6c47ff' }} />
          </div>
          <div>
            <h3 className="font-body text-sm" style={{ color: '#1a1a24', fontWeight: 700 }}>
              Multi-User Simulator
            </h3>
            <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>
              {blastCount} blasted · {selected.length} selected
            </p>
          </div>
        </div>
        <button onClick={() => setBlastCount(0)} className="btn btn-ghost text-xs">
          <RefreshCw size={11} /> Reset
        </button>
      </div>

      {/* User selector */}
      <div className="mb-4 space-y-2">
        <p className="text-xs font-mono uppercase tracking-wider" style={{ color: '#8f8fa8' }}>
          Target Users
        </p>
        {FAKE_USERS.map((u) => {
          const active = selected.includes(u.id)
          return (
            <label
              key={u.id}
              className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
              style={{
                background: active ? '#f4f1ff' : '#f8f8fc',
                border:     `1.5px solid ${active ? 'rgba(108,71,255,0.2)' : '#e8e8f0'}`,
              }}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => toggle(u.id)}
                style={{ accentColor: '#6c47ff' }}
              />
              <span className="text-xl">{u.avatar}</span>
              <div className="flex-1">
                <div className="text-sm" style={{ color: '#1a1a24', fontWeight: 600 }}>{u.name}</div>
                <div className="text-xs font-mono" style={{ color: '#8f8fa8' }}>{u.id} · {u.role}</div>
              </div>
              {active && <span className="badge badge-violet">Selected</span>}
            </label>
          )
        })}
      </div>

      {/* Quick blast buttons */}
      <div className="mb-4">
        <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: '#8f8fa8' }}>Quick Blast</p>
        <div className="grid grid-cols-2 gap-2">
          {QUICK.map((q, i) => (
            <button
              key={i}
              onClick={() => blast(q)}
              disabled={sending}
              className="text-left p-3 rounded-xl transition-all"
              style={{
                background: TB[q.type],
                border:     `1px solid ${TC[q.type]}30`,
                opacity:    sending ? 0.6 : 1,
              }}
            >
              <div className="text-xs font-700 mb-0.5" style={{ color: TC[q.type], fontWeight: 700 }}>{q.title}</div>
              <div className="text-xs" style={{ color: '#6b6b85' }}>{q.message}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Custom message */}
      <div className="flex gap-2">
        <input
          className="input-field flex-1 text-sm"
          placeholder="Custom message..."
          value={customMsg}
          onChange={(e) => setCustomMsg(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendCustom()}
        />
        <button
          onClick={sendCustom}
          disabled={sending || !customMsg.trim()}
          className="btn btn-violet flex-shrink-0"
        >
          {sending ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
        </button>
      </div>
    </div>
  )
}