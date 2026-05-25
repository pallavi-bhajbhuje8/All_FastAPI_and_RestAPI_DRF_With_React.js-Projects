import { useState } from 'react'
import { Link, Plus, Trash2, Send, CheckCircle2, XCircle, RefreshCw, Copy, Eye, EyeOff } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const EVENTS = ['notification.created','notification.read','notification.deleted','notification.bulk_read','all_read']

const DEFAULT_WEBHOOKS = [
  { id: 1, name: 'Slack Alerts',   url: 'https://hooks.slack.com/services/xxx',    events: ['notification.created'],         active: true,  lastStatus: 200, lastPing: '2m ago'  },
  { id: 2, name: 'Discord Bot',    url: 'https://discord.com/api/webhooks/xxx/yyy', events: ['notification.created','all_read'], active: true,  lastStatus: 200, lastPing: '5m ago'  },
  { id: 3, name: 'PagerDuty',      url: 'https://events.pagerduty.com/v2/enqueue', events: ['notification.created'],         active: false, lastStatus: 404, lastPing: '1h ago'  },
]

function StatusBadge({ status }) {
  const ok = status >= 200 && status < 300
  return (
    <span className="badge" style={{ background: ok ? '#d1fae5' : '#ffe4e6', color: ok ? '#10b981' : '#f43f5e' }}>
      {ok ? <CheckCircle2 size={9} /> : <XCircle size={9} />}
      {status}
    </span>
  )
}

export default function WebhookManager() {
  const { addToast } = useNotificationStore()
  const [webhooks, setWebhooks] = useState(DEFAULT_WEBHOOKS)
  const [showForm, setShowForm] = useState(false)
  const [testing,  setTesting]  = useState(null)
  const [showUrls, setShowUrls] = useState({})
  const [form, setForm] = useState({ name: '', url: '', events: ['notification.created'] })

  const addWebhook = () => {
    if (!form.name || !form.url) {
      addToast({ type: 'warning', title: 'Required fields', message: 'Name and URL are required' })
      return
    }
    setWebhooks((prev) => [...prev, { id: Date.now(), ...form, active: true, lastStatus: null, lastPing: 'Never' }])
    setForm({ name: '', url: '', events: ['notification.created'] })
    setShowForm(false)
    addToast({ type: 'success', title: 'Webhook added', message: `"${form.name}" registered successfully` })
  }

  const testWebhook = async (webhook) => {
    setTesting(webhook.id)
    await new Promise((r) => setTimeout(r, 1200))
    const ok = Math.random() > 0.2
    setWebhooks((prev) =>
      prev.map((w) => w.id === webhook.id
        ? { ...w, lastStatus: ok ? 200 : 500, lastPing: 'Just now' }
        : w
      )
    )
    addToast({
      type:    ok ? 'success' : 'error',
      title:   ok ? 'Webhook OK' : 'Webhook failed',
      message: ok ? `${webhook.name} responded with 200` : `${webhook.name} returned 500`,
    })
    setTesting(null)
  }

  const toggleEvent = (event) => {
    setForm((f) => ({
      ...f,
      events: f.events.includes(event)
        ? f.events.filter((e) => e !== event)
        : [...f.events, event],
    }))
  }

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url)
    addToast({ type: 'info', title: 'Copied', message: 'Webhook URL copied to clipboard' })
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: '#e0f2fe' }}>
            <Link size={18} style={{ color: '#0ea5e9' }} />
          </div>
          <div>
            <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>Webhook Manager</h3>
            <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>Connect external services</p>
          </div>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-violet text-sm">
          <Plus size={14} /> Add Webhook
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="card p-5 animate-slide-down space-y-3">
          <p className="text-xs font-mono uppercase tracking-wider" style={{ color: '#6c47ff', fontWeight: 700 }}>New Webhook</p>
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field text-sm" placeholder="Name (e.g. Slack Alerts)" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            <input className="input-field text-sm" placeholder="https://..." value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} />
          </div>
          <div>
            <p className="text-xs font-mono mb-2" style={{ color: '#8f8fa8' }}>Trigger on events</p>
            <div className="flex flex-wrap gap-2">
              {EVENTS.map((e) => (
                <button
                  key={e}
                  onClick={() => toggleEvent(e)}
                  className="px-3 py-1 rounded-full text-xs font-mono transition-all"
                  style={{
                    background: form.events.includes(e) ? '#ede9ff' : '#f8f8fc',
                    border: `1px solid ${form.events.includes(e) ? 'rgba(108,71,255,0.3)' : '#e8e8f0'}`,
                    color: form.events.includes(e) ? '#6c47ff' : '#8f8fa8',
                    fontWeight: form.events.includes(e) ? 700 : 500,
                  }}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={addWebhook} className="btn btn-violet text-sm">Save Webhook</button>
            <button onClick={() => setShowForm(false)} className="btn btn-outline text-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* Webhook list */}
      <div className="space-y-3">
        {webhooks.map((wh) => (
          <div
            key={wh.id}
            className="card p-5"
            style={{ borderLeft: `3px solid ${wh.active ? '#10b981' : '#d4d4e0'}` }}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-body text-sm font-700" style={{ color: '#1a1a24', fontWeight: 700 }}>{wh.name}</span>
                  {wh.lastStatus && <StatusBadge status={wh.lastStatus} />}
                  <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>{wh.lastPing}</span>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-xs font-mono px-2 py-0.5 rounded-lg" style={{ background: '#f0f0f7', color: '#4a4a60' }}>
                    {showUrls[wh.id] ? wh.url : wh.url.replace(/(?<=.{20}).+(?=.{10})/, '...')}
                  </code>
                  <button onClick={() => setShowUrls((p) => ({ ...p, [wh.id]: !p[wh.id] }))} className="btn btn-ghost p-1">
                    {showUrls[wh.id] ? <EyeOff size={11} style={{ color: '#8f8fa8' }} /> : <Eye size={11} style={{ color: '#8f8fa8' }} />}
                  </button>
                  <button onClick={() => copyUrl(wh.url)} className="btn btn-ghost p-1">
                    <Copy size={11} style={{ color: '#8f8fa8' }} />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => testWebhook(wh)}
                  disabled={testing === wh.id}
                  className="btn btn-outline text-xs gap-1.5"
                >
                  {testing === wh.id
                    ? <><RefreshCw size={11} className="animate-spin" /> Testing…</>
                    : <><Send size={11} /> Test</>
                  }
                </button>
                <div
                  onClick={() => setWebhooks((prev) => prev.map((w) => w.id === wh.id ? { ...w, active: !w.active } : w))}
                  className="relative cursor-pointer"
                  style={{ width: 40, height: 22 }}
                >
                  <div className="absolute inset-0 rounded-full transition-colors" style={{ background: wh.active ? '#10b981' : '#d4d4e0' }} />
                  <div className="absolute top-1 w-3.5 h-3.5 bg-white rounded-full shadow transition-transform" style={{ transform: wh.active ? 'translateX(20px)' : 'translateX(3px)' }} />
                </div>
                <button onClick={() => setWebhooks((prev) => prev.filter((w) => w.id !== wh.id))} className="btn btn-ghost p-1.5">
                  <Trash2 size={13} style={{ color: '#f43f5e' }} />
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {wh.events.map((e) => (
                <span key={e} className="badge badge-violet text-xs">{e}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}