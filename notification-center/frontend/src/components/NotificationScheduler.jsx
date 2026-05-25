import { useState } from 'react'
import { Clock, Plus, Trash2, Send, X } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'
import { notificationService } from '../services/api'

const TYPES = ['info','success','error','warning']
const PRIORITIES = ['low','medium','high','critical']

export default function NotificationScheduler() {
  const { scheduled, addScheduled, removeScheduled, schedulerOpen, setSchedulerOpen, addToast, fetchStats } = useNotificationStore()
  const [form, setForm] = useState({ title: '', message: '', type: 'info', priority: 'medium', sendAt: '' })
  const [sending, setSending] = useState(null)

  if (!schedulerOpen) return null

  const handleAdd = () => {
    if (!form.title || !form.message || !form.sendAt) {
      addToast({ type: 'warning', title: 'Incomplete', message: 'Fill in all fields' })
      return
    }
    addScheduled({ ...form, createdAt: new Date().toISOString() })
    setForm({ title: '', message: '', type: 'info', priority: 'medium', sendAt: '' })
    addToast({ type: 'success', title: 'Scheduled', message: `Notification queued for ${new Date(form.sendAt).toLocaleString()}` })
  }

  const sendNow = async (item) => {
    setSending(item.id)
    try {
      await notificationService.createNotification({ user_id: 'user_1', title: item.title, message: item.message, type: item.type, priority: item.priority, source: 'scheduler' })
      removeScheduled(item.id)
      addToast({ type: 'success', title: 'Sent!', message: item.title })
      fetchStats()
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err.message })
    } finally { setSending(null) }
  }

  return (
    <div className="fixed inset-0 z-[9980] flex items-center justify-center p-4" style={{ background: 'rgba(15,15,20,0.35)', backdropFilter: 'blur(6px)' }}
      onClick={() => setSchedulerOpen(false)}>
      <div className="w-full max-w-lg animate-scale-in" style={{ background: 'white', borderRadius: 24, boxShadow: '0 24px 80px rgba(108,71,255,0.2), 0 8px 24px rgba(0,0,0,0.1)', border: '1px solid rgba(108,71,255,0.12)' }}
        onClick={(e) => e.stopPropagation()}>

        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid #f0f0f7' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#ede9ff' }}>
              <Clock size={16} style={{ color: '#6c47ff' }} />
            </div>
            <div>
              <h3 className="font-body font-700 text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>Notification Scheduler</h3>
              <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>Schedule future notifications</p>
            </div>
          </div>
          <button onClick={() => setSchedulerOpen(false)} className="btn btn-ghost p-2"><X size={16} /></button>
        </div>

        <div className="p-6 space-y-4">
          {/* Form */}
          <div className="space-y-3 p-4 rounded-2xl" style={{ background: '#f8f8fc', border: '1px solid #e8e8f0' }}>
            <div className="grid grid-cols-2 gap-3">
              <input className="input-field col-span-2" placeholder="Notification title" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} />
              <textarea className="input-field col-span-2 resize-none" rows={2} placeholder="Message" value={form.message} onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))} />
              <select className="input-field" value={form.type} onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))}>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className="input-field" value={form.priority} onChange={(e) => setForm(f => ({ ...f, priority: e.target.value }))}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <input className="input-field col-span-2" type="datetime-local" value={form.sendAt} onChange={(e) => setForm(f => ({ ...f, sendAt: e.target.value }))} />
            </div>
            <button onClick={handleAdd} className="btn btn-violet w-full justify-center">
              <Plus size={14} /> Schedule Notification
            </button>
          </div>

          {/* Queue */}
          <div>
            <p className="text-xs font-mono font-600 uppercase tracking-wider mb-3" style={{ color: '#8f8fa8' }}>Scheduled Queue ({scheduled.length})</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {scheduled.length === 0 ? (
                <p className="text-xs text-center py-6" style={{ color: '#b4b4c8' }}>No scheduled notifications</p>
              ) : (
                scheduled.map((item) => {
                  const colors = { info: '#0ea5e9', success: '#10b981', error: '#f43f5e', warning: '#f59e0b' }
                  return (
                    <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'white', border: '1px solid #e8e8f0' }}>
                      <span className="w-2 h-2 rounded-full" style={{ background: colors[item.type] }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-600 truncate" style={{ color: '#1a1a24', fontWeight: 600 }}>{item.title}</p>
                        <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>{new Date(item.sendAt).toLocaleString()}</p>
                      </div>
                      <button onClick={() => sendNow(item)} className="btn btn-success text-xs py-1.5 px-2.5" disabled={sending === item.id}>
                        {sending === item.id ? '...' : <><Send size={11} />Now</>}
                      </button>
                      <button onClick={() => removeScheduled(item.id)} className="btn btn-danger text-xs py-1.5 px-2.5"><Trash2 size={11} /></button>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}