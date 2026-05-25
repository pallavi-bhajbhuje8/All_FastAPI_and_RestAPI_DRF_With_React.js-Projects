import { useState, useMemo } from 'react'
import { Brain, Zap, RefreshCw } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const PATTERNS = [
  { re: /fail|error|crash|down|broken/i,    type: 'error',   priority: 'critical', conf: 0.95, label: 'System Error'    },
  { re: /success|complete|done|deployed/i,   type: 'success', priority: 'high',     conf: 0.92, label: 'Success Event'   },
  { re: /warn|alert|attention|spike/i,       type: 'warning', priority: 'high',     conf: 0.88, label: 'Warning Signal'  },
  { re: /payment|invoice|charge|billing/i,   type: 'warning', priority: 'high',     conf: 0.91, label: 'Payment Event'   },
  { re: /login|signup|user|register/i,       type: 'info',    priority: 'medium',   conf: 0.85, label: 'User Activity'   },
  { re: /update|release|patch|version/i,     type: 'info',    priority: 'medium',   conf: 0.87, label: 'Update Event'    },
  { re: /security|breach|hack|unauthorized/, type: 'error',   priority: 'critical', conf: 0.97, label: 'Security Threat' },
  { re: /api|endpoint|latency|timeout/i,     type: 'info',    priority: 'medium',   conf: 0.83, label: 'API Activity'    },
]
const TC = { success:'#10b981', error:'#f43f5e', info:'#0ea5e9', warning:'#f59e0b' }
const TB = { success:'#d1fae5', error:'#ffe4e6', info:'#e0f2fe', warning:'#fef3c7' }

function classify(text) {
  for (const p of PATTERNS) {
    if (p.re.test(text)) return p
  }
  return { type: 'info', priority: 'low', conf: 0.5, label: 'General' }
}

export default function SmartClassifier() {
  const { notifications, addToast } = useNotificationStore()
  const [input,  setInput]  = useState('')
  const [stats,  setStats]  = useState(null)
  const preview = useMemo(() => input.trim() ? classify(input) : null, [input])

  const analyzeAll = () => {
    const breakdown = {}
    let totalConf   = 0
    notifications.forEach((n) => {
      const r = classify(`${n.title} ${n.message}`)
      breakdown[r.label] = (breakdown[r.label] || 0) + 1
      totalConf += r.conf
    })
    setStats({ breakdown, avgConf: totalConf / (notifications.length || 1), total: notifications.length })
    addToast({ type: 'success', title: 'Done', message: `Classified ${notifications.length} notifications` })
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#ede9ff,#dbeafe)' }}>
          <Brain size={18} style={{ color: '#6c47ff' }} />
        </div>
        <div>
          <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>AI Smart Classifier</h3>
          <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>Pattern-based notification intelligence</p>
        </div>
      </div>

      {/* Test */}
      <div className="card p-5">
        <p className="text-xs font-mono uppercase tracking-wider mb-3" style={{ color: '#6c47ff', fontWeight: 700 }}>Test Classifier</p>
        <div className="flex gap-2 mb-3">
          <input className="input-field flex-1 text-sm" placeholder="Type a message to classify..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setInput(e.target.value)} />
          <button onClick={() => {}} className="btn btn-violet text-sm"><Brain size={14} /> Go</button>
        </div>
        {preview && (
          <div className="rounded-2xl p-4 animate-fade-in" style={{ background: TB[preview.type], border: `1.5px solid ${TC[preview.type]}30` }}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-sm font-700" style={{ color: TC[preview.type], fontWeight: 700 }}>{preview.label}</span>
              <div className="flex gap-1.5">
                <span className="badge" style={{ background: TB[preview.type], color: TC[preview.type] }}>{preview.type}</span>
                <span className="badge" style={{ background: '#f0f0f7', color: '#6b6b85' }}>{preview.priority}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 progress-bar">
                <div className="progress-fill" style={{ width: `${Math.round(preview.conf * 100)}%`, background: TC[preview.type] }} />
              </div>
              <span className="text-xs font-mono" style={{ color: TC[preview.type], fontWeight: 700 }}>{Math.round(preview.conf * 100)}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick tests */}
      <div className="card p-5">
        <p className="text-xs font-mono uppercase tracking-wider mb-3" style={{ color: '#6c47ff', fontWeight: 700 }}>Quick Tests</p>
        <div className="flex flex-wrap gap-2">
          {['Server crashed in production','Payment of $299 failed','Deployment v2.1 successful','New user registered','Security breach detected'].map((text) => {
            const r = classify(text)
            return (
              <button key={text} onClick={() => setInput(text)}
                className="px-3 py-1.5 rounded-xl text-xs transition-all"
                style={{ background: TB[r.type], border: `1px solid ${TC[r.type]}30`, color: TC[r.type] }}>
                {text}
              </button>
            )
          })}
        </div>
      </div>

      {/* Bulk */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-mono uppercase tracking-wider" style={{ color: '#6c47ff', fontWeight: 700 }}>Bulk Analysis</p>
          <button onClick={analyzeAll} className="btn btn-violet text-xs">
            <RefreshCw size={12} /> Analyze All ({notifications.length})
          </button>
        </div>
        {stats ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: '#f4f1ff' }}>
              <Zap size={13} style={{ color: '#6c47ff' }} />
              <span className="text-sm" style={{ color: '#6c47ff' }}>
                Avg confidence: <strong>{Math.round(stats.avgConf * 100)}%</strong> across {stats.total} notifications
              </span>
            </div>
            {Object.entries(stats.breakdown).sort((a,b) => b[1]-a[1]).map(([label, count]) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xs font-mono flex-1" style={{ color: '#4a4a60' }}>{label}</span>
                <div className="w-32 progress-bar">
                  <div className="progress-fill" style={{ width: `${(count / stats.total) * 100}%`, background: '#6c47ff' }} />
                </div>
                <span className="text-xs font-mono w-6 text-right" style={{ color: '#8f8fa8' }}>{count}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8" style={{ color: '#b4b4c8' }}>
            <Brain size={28} className="mx-auto mb-2" style={{ opacity: 0.4 }} />
            <p className="text-sm font-mono">Click "Analyze All" to classify</p>
          </div>
        )}
      </div>
    </div>
  )
}