import { useState } from 'react'
import { Volume2, VolumeX, Eye, EyeOff, List, Layers, Music } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'
import SoundSettings from './SoundSettings'

function Toggle({ checked, onChange, color = '#6c47ff' }) {
  return (
    <div
      onClick={onChange}
      className="relative cursor-pointer flex-shrink-0"
      style={{ width: 44, height: 24 }}
    >
      <div
        className="absolute inset-0 rounded-full transition-colors duration-200"
        style={{ background: checked ? color : '#d4d4e0' }}
      />
      <div
        className="absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200"
        style={{
          transform:  checked ? 'translateX(22px)' : 'translateX(4px)',
          boxShadow:  '0 1px 3px rgba(0,0,0,0.2)',
        }}
      />
    </div>
  )
}

function SettingRow({ label, desc, children }) {
  return (
    <div
      className="flex items-center justify-between gap-4 py-4"
      style={{ borderBottom: '1px solid #f0f0f7' }}
    >
      <div className="min-w-0">
        <p className="text-sm" style={{ color: '#1a1a24', fontWeight: 600 }}>
          {label}
        </p>
        {desc && (
          <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>
            {desc}
          </p>
        )}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  )
}

const SETTING_TABS = [
  { id: 'sound',    label: '🔊 Sound' },
  { id: 'display',  label: '🖥 Display' },
  { id: 'behavior', label: '⚙️ Behavior' },
  { id: 'shortcuts',label: '⌨️ Shortcuts' },
]

export default function SettingsPanel() {
  const [activeTab, setActiveTab] = useState('sound')

  const {
    viewMode,            setViewMode,
    groupByDate,         setGroupByDate,
    showAvatars,         setShowAvatars,
    autoMarkReadDelay,   setAutoMarkReadDelay,
  } = useNotificationStore()

  return (
    <div className="space-y-4 animate-fade-up" style={{ maxWidth: 760 }}>
      <div className="mb-4">
        <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>
          Preferences
        </h3>
        <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>
          Customize every aspect of your notification experience
        </p>
      </div>

      {/* Settings sub-tabs */}
      <div
        className="flex items-center gap-1 p-1 rounded-2xl w-fit"
        style={{ background: '#f0f0f7' }}
      >
        {SETTING_TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className="px-4 py-2 rounded-xl text-sm font-mono transition-all"
            style={{
              background: activeTab === id ? 'white' : 'transparent',
              color:      activeTab === id ? '#6c47ff' : '#6b6b85',
              fontWeight: activeTab === id ? 700 : 500,
              boxShadow:  activeTab === id ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Sound tab ──────────────────────────────────────────────── */}
      {activeTab === 'sound' && <SoundSettings />}

      {/* ── Display tab ────────────────────────────────────────────── */}
      {activeTab === 'display' && (
        <div className="space-y-4">
          <div className="card p-5">
            <p className="text-xs font-mono font-600 uppercase tracking-wider mb-1"
              style={{ color: '#6c47ff', fontWeight: 600 }}>
              Display
            </p>
            <SettingRow label="View Mode" desc="How notifications are displayed">
              <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: '#f0f0f7' }}>
                {[{ v: 'list', icon: List }, { v: 'compact', icon: Layers }].map(({ v, icon: Icon }) => (
                  <button key={v} onClick={() => setViewMode(v)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                    style={{ background: viewMode === v ? 'white' : 'transparent', boxShadow: viewMode === v ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}>
                    <Icon size={14} style={{ color: viewMode === v ? '#6c47ff' : '#8f8fa8' }} />
                  </button>
                ))}
              </div>
            </SettingRow>
            <SettingRow label="Group by Date" desc="Organize notifications by day">
              <Toggle checked={groupByDate} onChange={() => setGroupByDate(!groupByDate)} />
            </SettingRow>
            <SettingRow label="Show Avatars" desc="Display source icons">
              <Toggle checked={showAvatars} onChange={() => setShowAvatars(!showAvatars)} />
            </SettingRow>
          </div>
        </div>
      )}

      {/* ── Behavior tab ───────────────────────────────────────────── */}
      {activeTab === 'behavior' && (
        <div className="card p-5">
          <p className="text-xs font-mono font-600 uppercase tracking-wider mb-1"
            style={{ color: '#6c47ff', fontWeight: 600 }}>
            Behavior
          </p>
          <SettingRow label="Auto Mark Read" desc="Automatically mark as read after viewing">
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: '#f0f0f7' }}>
              {[['Off', 0], ['3s', 3000], ['5s', 5000]].map(([label, val]) => (
                <button key={val} onClick={() => setAutoMarkReadDelay(val)}
                  className="px-3 py-1 rounded-md text-xs font-mono transition-all"
                  style={{ background: autoMarkReadDelay === val ? 'white' : 'transparent', color: autoMarkReadDelay === val ? '#6c47ff' : '#8f8fa8', fontWeight: autoMarkReadDelay === val ? 700 : 500, boxShadow: autoMarkReadDelay === val ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}>
                  {label}
                </button>
              ))}
            </div>
          </SettingRow>
        </div>
      )}

      {/* ── Shortcuts tab ──────────────────────────────────────────── */}
      {activeTab === 'shortcuts' && (
        <div className="card p-5">
          <p className="text-xs font-mono font-600 uppercase tracking-wider mb-3"
            style={{ color: '#6c47ff', fontWeight: 600 }}>
            Keyboard Shortcuts
          </p>
          {[
            ['Open command palette',  ['Ctrl', 'K']],
            ['Search notifications',  ['Ctrl', '/']],
            ['Mark all as read',      ['Ctrl', 'Shift', 'R']],
            ['Toggle bulk select',    ['Ctrl', 'B']],
            ['Refresh feed',          ['F5']],
          ].map(([label, keys]) => (
            <div key={label} className="flex items-center justify-between py-3"
              style={{ borderBottom: '1px solid #f8f8fc' }}>
              <span className="text-sm" style={{ color: '#4a4a60' }}>{label}</span>
              <div className="flex items-center gap-1">
                {keys.map((k, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <kbd className="kbd">{k}</kbd>
                    {i < keys.length - 1 && <span className="text-xs" style={{ color: '#b4b4c8' }}>+</span>}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}