import { useState } from 'react'
import { Send, Sparkles, ChevronDown, ChevronUp } from 'lucide-react'
import { notificationService } from '../services/api'
import useNotificationStore from '../store/notificationStore'

const TEMPLATES = [
  { title: 'Deploy Successful', message: 'Production v2.4.1 deployed in 45s ✓', type: 'success', priority: 'high',     source: 'deployment' },
  { title: 'Payment Failed',    message: 'Stripe $299 charge failed — card declined', type: 'error',   priority: 'critical', source: 'payment'    },
  { title: 'New User Sign Up',  message: 'Sarah Chen joined via Enterprise plan',       type: 'info',    priority: 'medium',   source: 'user'       },
  { title: 'High CPU Alert',    message: 'cpu-prod-03 at 92% utilization threshold',    type: 'warning', priority: 'high',     source: 'system'     },
  { title: 'Security Alert',    message: 'Multiple failed logins from 192.168.1.45',    type: 'error',   priority: 'critical', source: 'security'   },
  { title: 'API Rate Limit',    message: '/v1/users at 95% of rate quota',              type: 'warning', priority: 'medium',   source: 'api'        },
]

const TYPES = ['success','error','info','warning']
const PRIORITIES = ['low','medium','high','critical']
const SOURCES = ['system','user','payment','security','deployment','message','api']

const TC = { success:'#10b981', error:'#f43f5e', info:'#0ea5e9', warning:'#f59e0b' }
const TB = { success:'#d1fae5', error:'#ffe4e6', info:'#e0f2fe', warning:'#fef3c7' }

export default function SendNotificationForm() {
  const { addToast, fetchStats } = useNotificationStore()
  const [form, setForm] = useState({ user_id:'user_1', title:'', message:'', type:'info', priority:'medium', source:'system' })
  const [sending, setSending] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.message.trim()) {
      addToast({ type:'warning', title:'Incomplete', message:'Title and message required' }); return
    }
    setSending(true)
    try {
      await notificationService.createNotification(form)
      addToast({ type:'success', title:'Dispatched!', message:`"${form.title}" sent via WebSocket` })
      setForm(f => ({ ...f, title:'', message:'' }))
      fetchStats()
    } catch (err) {
      addToast({ type:'error', title:'Failed', message:err.message })
    } finally { setSending(false) }
  }

  return (
    <div className="card p-6 relative overflow-hidden">
      {/* Background tint based on selected type */}
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${TC[form.type]}, transparent 70%)`, transform:'translate(30%,-30%)' }} />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-body font-700 text-sm" style={{ color:'#1a1a24', fontWeight:700 }}>Send Notification</h3>
            <p className="text-xs font-mono mt-0.5" style={{ color:'#8f8fa8' }}>Real-time via WebSocket</p>
          </div>
          <button onClick={() => setShowTemplates(s => !s)}
            className="btn btn-ghost text-xs gap-1" style={{ color:'#6c47ff', background:'#f4f1ff' }}>
            <Sparkles size={12} /> Templates
            {showTemplates ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </button>
        </div>

        {/* Templates */}
        {showTemplates && (
          <div className="mb-4 rounded-2xl overflow-hidden animate-slide-down" style={{ border:'1px solid #e8e8f0' }}>
            {TEMPLATES.map((t, i) => (
              <button key={i} onClick={() => { setForm(f => ({ ...f, ...t })); setShowTemplates(false) }}
                className="w-full text-left flex items-center gap-3 px-4 py-3 transition-colors"
                style={{ background: i % 2 === 0 ? '#fafafa' : 'white', borderBottom: i < TEMPLATES.length-1 ? '1px solid #f0f0f7' : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f4f1ff'}
                onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#fafafa' : 'white'}>
                <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-sm" style={{ background: TB[t.type] }}>
                  {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : t.type === 'warning' ? '⚠' : 'ℹ'}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-600 truncate" style={{ color:'#1a1a24', fontWeight:600 }}>{t.title}</div>
                  <div className="text-xs truncate" style={{ color:'#8f8fa8' }}>{t.message}</div>
                </div>
                <span className="badge flex-shrink-0" style={{ background:TB[t.type], color:TC[t.type] }}>{t.priority}</span>
              </button>
            ))}
          </div>
        )}

        <form onSubmit={submit} className="space-y-3">
          <input className="input-field" placeholder="Notification title..." value={form.title} onChange={e => setForm(f => ({ ...f, title:e.target.value }))} />
          <textarea className="input-field resize-none" rows={3} placeholder="Message..." value={form.message} onChange={e => setForm(f => ({ ...f, message:e.target.value }))} />

          {/* Type */}
          <div>
            <label className="text-xs font-mono uppercase tracking-wider mb-1.5 block" style={{ color:'#8f8fa8' }}>Type</label>
            <div className="grid grid-cols-4 gap-1.5">
              {TYPES.map(t => (
                <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type:t }))}
                  className="py-2 rounded-xl text-xs font-mono capitalize transition-all"
                  style={{ background:form.type===t ? TB[t] : '#f8f8fc', border:`1.5px solid ${form.type===t ? `${TC[t]}50` : '#e8e8f0'}`, color:form.type===t ? TC[t] : '#8f8fa8', fontWeight:form.type===t ? 700 : 500 }}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="text-xs font-mono uppercase tracking-wider mb-1.5 block" style={{ color:'#8f8fa8' }}>Priority</label>
            <div className="grid grid-cols-4 gap-1.5">
              {PRIORITIES.map(p => (
                <button key={p} type="button" onClick={() => setForm(f => ({ ...f, priority:p }))}
                  className="py-2 rounded-xl text-xs font-mono capitalize transition-all"
                  style={{ background:form.priority===p ? '#ede9ff' : '#f8f8fc', border:`1.5px solid ${form.priority===p ? 'rgba(108,71,255,0.3)' : '#e8e8f0'}`, color:form.priority===p ? '#6c47ff' : '#8f8fa8', fontWeight:form.priority===p ? 700 : 500 }}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Source */}
          <div className="flex flex-wrap gap-1.5">
            {SOURCES.map(s => (
              <button key={s} type="button" onClick={() => setForm(f => ({ ...f, source:s }))}
                className="px-3 py-1 rounded-full text-xs font-mono capitalize transition-all"
                style={{ background:form.source===s ? '#ede9ff' : '#f8f8fc', border:`1px solid ${form.source===s ? 'rgba(108,71,255,0.3)' : '#e8e8f0'}`, color:form.source===s ? '#6c47ff' : '#8f8fa8', fontWeight:form.source===s ? 700 : 500 }}>
                {s}
              </button>
            ))}
          </div>

          <button type="submit" disabled={sending} className="btn btn-violet w-full justify-center py-3 text-sm"
            style={{ opacity:sending ? 0.7 : 1, cursor:sending ? 'not-allowed' : 'pointer' }}>
            {sending
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" style={{ animation:'spin 0.8s linear infinite' }} /> Dispatching...</>
              : <><Send size={14} /> Send Notification</>}
          </button>
        </form>
      </div>
    </div>
  )
}