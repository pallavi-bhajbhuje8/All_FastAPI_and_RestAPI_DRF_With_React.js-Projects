import { useState, useEffect, useRef } from 'react'
import { WifiOff, Wifi, Clock, Send, Trash2, RefreshCw, CheckCircle2, AlertCircle, Play } from 'lucide-react'
import { notificationService } from '../services/api'
import useNotificationStore from '../store/notificationStore'

export default function OfflineQueue() {
  const { wsConnected, addToast, fetchStats } = useNotificationStore()
  const [queue,       setQueue]       = useState([])
  const [processing,  setProcessing]  = useState(false)
  const [processed,   setProcessed]   = useState([])
  const [form,        setForm]        = useState({ title: '', message: '', type: 'info', priority: 'medium' })
  const wasOnline = useRef(wsConnected)

  // Auto-flush when reconnected
  useEffect(() => {
    if (!wasOnline.current && wsConnected && queue.length > 0) {
      addToast({ type: 'info', title: 'Back online!', message: `Flushing ${queue.length} queued notifications` })
      flushQueue()
    }
    wasOnline.current = wsConnected
  }, [wsConnected])

  const addToQueue = () => {
    if (!form.title || !form.message) return
    const item = {
      id:        `q_${Date.now()}`,
      ...form,
      user_id:   'user_1',
      source:    'offline_queue',
      queuedAt:  new Date().toISOString(),
      attempts:  0,
      status:    'pending',
    }
    setQueue((prev) => [...prev, item])
    setForm({ title: '', message: '', type: 'info', priority: 'medium' })
    addToast({ type: 'info', title: 'Queued', message: `"${item.title}" added to offline queue` })
  }

  const flushQueue = async () => {
    if (queue.length === 0 || processing) return
    setProcessing(true)
    const results = []

    for (const item of queue) {
      try {
        await notificationService.createNotification({
          user_id:  item.user_id,
          title:    item.title,
          message:  item.message,
          type:     item.type,
          priority: item.priority,
          source:   item.source,
        })
        results.push({ ...item, status: 'sent', sentAt: new Date().toISOString() })
      } catch {
        results.push({ ...item, status: 'failed', attempts: item.attempts + 1 })
      }
    }

    setProcessed((prev) => [...results, ...prev].slice(0, 20))
    setQueue([])
    fetchStats()
    setProcessing(false)

    const sent   = results.filter((r) => r.status === 'sent').length
    const failed = results.filter((r) => r.status === 'failed').length
    addToast({
      type:    failed === 0 ? 'success' : 'warning',
      title:   'Queue flushed',
      message: `${sent} sent${failed > 0 ? `, ${failed} failed` : ''}`,
    })
  }

  const removeFromQueue = (id) => setQueue((prev) => prev.filter((i) => i.id !== id))

  const TYPE_COLORS = { success: '#10b981', error: '#f43f5e', info: '#0ea5e9', warning: '#f59e0b' }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: wsConnected ? '#d1fae5' : '#ffe4e6' }}
          >
            {wsConnected
              ? <Wifi size={18} style={{ color: '#10b981' }} />
              : <WifiOff size={18} style={{ color: '#f43f5e' }} />
            }
          </div>
          <div>
            <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>Offline Queue</h3>
            <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>
              {wsConnected ? 'Online — queue will auto-flush' : 'Offline — notifications queued locally'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {queue.length > 0 && (
            <button
              onClick={flushQueue}
              disabled={processing || !wsConnected}
              className="btn btn-violet text-sm gap-1.5"
              style={{ opacity: !wsConnected ? 0.5 : 1 }}
            >
              {processing
                ? <><RefreshCw size={13} className="animate-spin" /> Flushing…</>
                : <><Play size={13} /> Flush {queue.length}</>
              }
            </button>
          )}
        </div>
      </div>

      {/* Status banner */}
      <div
        className="flex items-center gap-3 p-4 rounded-2xl"
        style={{
          background: wsConnected ? '#f0fdf8' : '#fff7ed',
          border:     `1.5px solid ${wsConnected ? '#a7f3d0' : '#fed7aa'}`,
        }}
      >
        {wsConnected
          ? <><CheckCircle2 size={16} style={{ color: '#10b981' }} /><span className="text-sm" style={{ color: '#065f46' }}>Connected — notifications send immediately</span></>
          : <><AlertCircle  size={16} style={{ color: '#f59e0b' }} /><span className="text-sm" style={{ color: '#92400e' }}>Offline — {queue.length} notification{queue.length !== 1 ? 's' : ''} queued</span></>
        }
      </div>

      {/* Add to queue form */}
      <div className="card p-5">
        <p className="text-xs font-mono uppercase tracking-wider mb-3" style={{ color: '#6c47ff', fontWeight: 700 }}>
          {wsConnected ? 'Send Notification' : 'Queue Notification'}
        </p>
        <div className="space-y-2">
          <input
            className="input-field text-sm"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <textarea
            className="input-field text-sm resize-none"
            rows={2}
            placeholder="Message"
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-2">
            <select className="input-field text-sm" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
              {['info','success','error','warning'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className="input-field text-sm" value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}>
              {['low','medium','high','critical'].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <button
            onClick={wsConnected ? async () => {
              try {
                await notificationService.createNotification({ user_id: 'user_1', source: 'manual', ...form })
                addToast({ type: 'success', title: 'Sent!', message: form.title })
                setForm({ title: '', message: '', type: 'info', priority: 'medium' })
                fetchStats()
              } catch (e) { addToast({ type: 'error', title: 'Failed', message: e.message }) }
            } : addToQueue}
            className="btn btn-violet w-full justify-center text-sm"
          >
            {wsConnected ? <><Send size={13} /> Send Now</> : <><Clock size={13} /> Add to Queue</>}
          </button>
        </div>
      </div>

      {/* Queue list */}
      {queue.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid #f0f0f7' }}>
            <p className="text-xs font-mono uppercase tracking-wider" style={{ color: '#f59e0b', fontWeight: 700 }}>
              Pending Queue ({queue.length})
            </p>
            <button onClick={() => setQueue([])} className="btn btn-ghost text-xs" style={{ color: '#f43f5e' }}>
              <Trash2 size={11} /> Clear all
            </button>
          </div>
          <div className="divide-y" style={{ borderColor: '#f8f8fc' }}>
            {queue.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: TYPE_COLORS[item.type] }} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-600 truncate" style={{ color: '#1a1a24', fontWeight: 600 }}>{item.title}</div>
                  <div className="text-xs truncate" style={{ color: '#8f8fa8' }}>{item.message}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="badge" style={{ background: '#fef3c7', color: '#f59e0b' }}>
                    <Clock size={8} /> Queued
                  </span>
                  <button onClick={() => removeFromQueue(item.id)} className="btn btn-ghost p-1">
                    <Trash2 size={12} style={{ color: '#f43f5e' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Processed log */}
      {processed.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-5 py-3" style={{ borderBottom: '1px solid #f0f0f7' }}>
            <p className="text-xs font-mono uppercase tracking-wider" style={{ color: '#10b981', fontWeight: 700 }}>
              Processed ({processed.length})
            </p>
          </div>
          <div className="divide-y max-h-48 overflow-y-auto" style={{ borderColor: '#f8f8fc' }}>
            {processed.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-5 py-2.5">
                {item.status === 'sent'
                  ? <CheckCircle2 size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                  : <AlertCircle  size={14} style={{ color: '#f43f5e', flexShrink: 0 }} />
                }
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-600 truncate" style={{ color: '#1a1a24', fontWeight: 600 }}>{item.title}</div>
                </div>
                <span className="badge" style={{
                  background: item.status === 'sent' ? '#d1fae5' : '#ffe4e6',
                  color:      item.status === 'sent' ? '#10b981' : '#f43f5e',
                }}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}