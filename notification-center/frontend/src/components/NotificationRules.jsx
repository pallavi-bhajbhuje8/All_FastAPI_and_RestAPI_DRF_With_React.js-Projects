// REMOVE: import { Plus, Trash2, Toggle2Off, Zap } from 'lucide-react'
// REPLACE WITH:
import { useState } from 'react'
import { Plus, Trash2, Zap } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const CONDITIONS = ['type', 'priority', 'source']
const ACTIONS = ['toast', 'sound', 'pin']
const COND_VALUES = {
  type:     ['success', 'error', 'info', 'warning'],
  priority: ['low', 'medium', 'high', 'critical'],
  source:   ['system', 'user', 'payment', 'security', 'deployment', 'api'],
}

// ── Reusable Toggle Switch (no icon needed) ───────────────────────────────────
function ToggleSwitch({ checked, onChange }) {
  return (
    <div
      onClick={onChange}
      className="relative cursor-pointer flex-shrink-0"
      style={{ width: 44, height: 24 }}
    >
      <div
        className="absolute inset-0 rounded-full transition-colors duration-200"
        style={{ background: checked ? '#6c47ff' : '#d4d4e0' }}
      />
      <div
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200"
        style={{ transform: checked ? 'translateX(22px)' : 'translateX(4px)' }}
      />
    </div>
  )
}

export default function NotificationRules() {
  const { rules, addRule, toggleRule, deleteRule } = useNotificationStore()
  const [form, setForm] = useState({
    name:      '',
    condition: 'type',
    value:     'error',
    action:    'toast',
  })

  const handleAdd = () => {
    if (!form.name.trim()) return
    addRule(form)
    setForm({ name: '', condition: 'type', value: 'error', action: 'toast' })
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h3
          className="font-body text-base mb-1"
          style={{ color: '#1a1a24', fontWeight: 700 }}
        >
          Notification Rules
        </h3>
        <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>
          Automate actions based on notification properties
        </p>
      </div>

      {/* ── Add Rule Form ─────────────────────────────────────────────── */}
      <div
        className="p-5 rounded-2xl space-y-3"
        style={{ background: '#f8f8fc', border: '1.5px dashed #d4d4e0' }}
      >
        <p
          className="text-xs font-mono font-600 uppercase tracking-wider"
          style={{ color: '#6c47ff' }}
        >
          New Rule
        </p>

        <input
          className="input-field"
          placeholder="Rule name (e.g. Alert on errors)"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />

        <div className="grid grid-cols-3 gap-2">
          {/* Condition */}
          <div>
            <label
              className="text-xs font-mono mb-1 block"
              style={{ color: '#8f8fa8' }}
            >
              When
            </label>
            <select
              className="input-field text-sm"
              value={form.condition}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  condition: e.target.value,
                  value: COND_VALUES[e.target.value][0],
                }))
              }
            >
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Value */}
          <div>
            <label
              className="text-xs font-mono mb-1 block"
              style={{ color: '#8f8fa8' }}
            >
              Is
            </label>
            <select
              className="input-field text-sm"
              value={form.value}
              onChange={(e) =>
                setForm((f) => ({ ...f, value: e.target.value }))
              }
            >
              {(COND_VALUES[form.condition] || []).map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          {/* Action */}
          <div>
            <label
              className="text-xs font-mono mb-1 block"
              style={{ color: '#8f8fa8' }}
            >
              Do
            </label>
            <select
              className="input-field text-sm"
              value={form.action}
              onChange={(e) =>
                setForm((f) => ({ ...f, action: e.target.value }))
              }
            >
              {ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button onClick={handleAdd} className="btn btn-violet text-sm">
          <Plus size={14} /> Add Rule
        </button>
      </div>

      {/* ── Rules List ───────────────────────────────────────────────── */}
      <div className="space-y-2">
        {rules.length === 0 ? (
          <div className="text-center py-10" style={{ color: '#b4b4c8' }}>
            <Zap size={24} className="mx-auto mb-2" style={{ opacity: 0.4 }} />
            <p className="text-sm font-mono">No rules yet</p>
          </div>
        ) : (
          rules.map((rule) => (
            <div
              key={rule.id}
              className="flex items-center gap-4 p-4 rounded-xl transition-all"
              style={{
                background: 'white',
                border: `1.5px solid ${
                  rule.enabled
                    ? 'rgba(108,71,255,0.15)'
                    : '#e8e8f0'
                }`,
              }}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="font-body text-sm"
                    style={{ color: '#1a1a24', fontWeight: 600 }}
                  >
                    {rule.name}
                  </span>
                  {rule.enabled ? (
                    <span className="badge badge-violet">Active</span>
                  ) : (
                    <span
                      className="badge"
                      style={{ background: '#f0f0f7', color: '#8f8fa8' }}
                    >
                      Paused
                    </span>
                  )}
                </div>
                <span
                  className="text-xs font-mono"
                  style={{ color: '#8f8fa8' }}
                >
                  When{' '}
                  <strong style={{ color: '#4a4a60' }}>{rule.condition}</strong>{' '}
                  is{' '}
                  <strong style={{ color: '#4a4a60' }}>{rule.value}</strong> →{' '}
                  <strong style={{ color: '#6c47ff' }}>{rule.action}</strong>
                </span>
              </div>

              {/* Toggle */}
              <ToggleSwitch
                checked={rule.enabled}
                onChange={() => toggleRule(rule.id)}
              />

              {/* Delete */}
              <button
                onClick={() => deleteRule(rule.id)}
                className="btn btn-ghost p-2"
              >
                <Trash2 size={14} style={{ color: '#f43f5e' }} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}