import { useState } from 'react'
import { Sun, Moon, Monitor, Palette } from 'lucide-react'

const MODES = [
  { id: 'light',  label: 'Light',  icon: Sun,     c: ['#fff','#f7f7fb','#6c47ff'] },
  { id: 'dark',   label: 'Dark',   icon: Moon,    c: ['#0f0f14','#1a1a24','#8b6fff'] },
  { id: 'system', label: 'System', icon: Monitor, c: ['#e8e8f0','#d4d4e0','#6c47ff'] },
]

const PRESETS = [
  { name: 'Violet',  primary: '#6c47ff', secondary: '#0ea5e9' },
  { name: 'Rose',    primary: '#f43f5e', secondary: '#f59e0b' },
  { name: 'Emerald', primary: '#10b981', secondary: '#0ea5e9' },
  { name: 'Amber',   primary: '#f59e0b', secondary: '#f43f5e' },
  { name: 'Sky',     primary: '#0ea5e9', secondary: '#6c47ff' },
  { name: 'Fuchsia', primary: '#d946ef', secondary: '#6c47ff' },
]

export default function ThemeToggle() {
  const [mode,    setMode]    = useState('light')
  const [preset,  setPreset]  = useState(0)
  const [custom,  setCustom]  = useState('#6c47ff')

  const applyPreset = (i) => {
    setPreset(i)
    document.documentElement.style.setProperty('--violet', PRESETS[i].primary)
  }

  const applyMode = (id) => {
    setMode(id)
    if (id === 'dark') {
      document.documentElement.style.setProperty('--surface-1', '#0f0f14')
      document.documentElement.style.setProperty('--ink-900',   '#ffffff')
    } else {
      document.documentElement.style.setProperty('--surface-1', '#f7f7fb')
      document.documentElement.style.setProperty('--ink-900',   '#1a1a24')
    }
  }

  return (
    <div className="space-y-4 animate-fade-up" style={{ maxWidth: 560 }}>
      <div>
        <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>Theme & Appearance</h3>
        <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>Customize look and feel</p>
      </div>

      {/* Mode */}
      <div className="card p-5">
        <p className="text-xs font-mono uppercase tracking-wider mb-4" style={{ color: '#6c47ff', fontWeight: 700 }}>Color Mode</p>
        <div className="grid grid-cols-3 gap-3">
          {MODES.map(({ id, label, icon: Icon, c }) => (
            <button
              key={id}
              onClick={() => applyMode(id)}
              className="p-4 rounded-2xl text-center transition-all"
              style={{ border: `2px solid ${mode === id ? '#6c47ff' : '#e8e8f0'}`, background: mode === id ? '#f4f1ff' : '#f8f8fc' }}
            >
              <div className="w-12 h-8 rounded-lg mx-auto mb-3 overflow-hidden flex flex-col" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
                <div className="flex-1" style={{ background: c[0] }} />
                <div className="h-2" style={{ background: c[1] }} />
              </div>
              <Icon size={16} className="mx-auto mb-1.5" style={{ color: mode === id ? '#6c47ff' : '#8f8fa8' }} />
              <div className="text-xs font-mono" style={{ color: mode === id ? '#6c47ff' : '#6b6b85', fontWeight: mode === id ? 700 : 500 }}>{label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Accent presets */}
      <div className="card p-5">
        <p className="text-xs font-mono uppercase tracking-wider mb-4" style={{ color: '#6c47ff', fontWeight: 700 }}>Accent Color</p>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {PRESETS.map((p, i) => (
            <button
              key={p.name}
              onClick={() => applyPreset(i)}
              className="flex items-center gap-2.5 p-3 rounded-xl transition-all"
              style={{ background: preset === i ? `${p.primary}12` : '#f8f8fc', border: `1.5px solid ${preset === i ? `${p.primary}40` : '#e8e8f0'}` }}
            >
              <div className="w-6 h-6 rounded-lg flex-shrink-0" style={{ background: `linear-gradient(135deg,${p.primary},${p.secondary})` }} />
              <span className="text-xs font-mono" style={{ color: preset === i ? p.primary : '#6b6b85', fontWeight: preset === i ? 700 : 500 }}>{p.name}</span>
            </button>
          ))}
        </div>
        {/* Custom picker */}
        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#f8f8fc', border: '1px solid #e8e8f0' }}>
          <Palette size={14} style={{ color: '#8f8fa8' }} />
          <span className="text-sm flex-1" style={{ color: '#4a4a60' }}>Custom color</span>
          <div className="flex items-center gap-2 relative">
            <div className="w-7 h-7 rounded-lg border-2 border-white" style={{ background: custom, boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }} />
            <input
              type="color"
              value={custom}
              onChange={(e) => {
                setCustom(e.target.value)
                document.documentElement.style.setProperty('--violet', e.target.value)
              }}
              style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
            />
            <span className="text-xs font-mono" style={{ color: '#8f8fa8' }}>{custom}</span>
          </div>
        </div>
      </div>

      {/* Scale */}
      <div className="card p-5">
        <p className="text-xs font-mono uppercase tracking-wider mb-3" style={{ color: '#6c47ff', fontWeight: 700 }}>Interface Scale</p>
        <div className="flex items-center gap-2">
          {[{ l:'Compact',scale:.9},{l:'Default',scale:1},{l:'Large',scale:1.1},{l:'XL',scale:1.2}].map(({ l, scale }) => (
            <button
              key={l}
              onClick={() => { document.documentElement.style.fontSize = `${scale * 16}px` }}
              className="flex-1 py-2 rounded-xl text-xs font-mono transition-all btn-ghost"
              style={{ border: '1px solid #e8e8f0' }}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}