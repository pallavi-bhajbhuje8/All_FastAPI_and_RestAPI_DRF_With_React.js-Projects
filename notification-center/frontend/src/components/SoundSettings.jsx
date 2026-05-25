import { useState, useRef } from 'react'
import {
  Volume2, VolumeX, Play, Music, Waves,
  Radio, Zap, Leaf, Cpu, Piano,
  Bell, Minimize2,
} from 'lucide-react'
import useNotificationStore from '../store/notificationStore'
import soundEngine from '../sounds/SoundEngine'

const THEMES = [
  { id: 'crystal', label: 'Crystal',  icon: Waves,    color: '#0ea5e9', desc: 'Clean digital chimes'      },
  { id: 'chime',   label: 'Chime',    icon: Bell,     color: '#6c47ff', desc: 'Warm reverb bells'          },
  { id: 'synth',   label: 'Synth',    icon: Radio,    color: '#f43f5e', desc: 'Electronic buzzes'          },
  { id: 'nature',  label: 'Nature',   icon: Leaf,     color: '#10b981', desc: 'Birds, water, wind'         },
  { id: 'retro',   label: 'Retro',    icon: Cpu,      color: '#f59e0b', desc: '8-bit game sounds'          },
  { id: 'jazz',    label: 'Jazz',     icon: Music,    color: '#8b5cf6', desc: 'Chord progressions'         },
  { id: 'scifi',   label: 'Sci-Fi',   icon: Zap,      color: '#06b6d4', desc: 'Futuristic sweeps'          },
  { id: 'minimal', label: 'Minimal',  icon: Minimize2,color: '#64748b', desc: 'Subtle single tones'        },
  { id: 'piano',   label: 'Piano',    icon: Piano,    color: '#ec4899', desc: 'Rich harmonic tones'        },
  { id: 'bell',    label: 'Bell',     icon: Bell,     color: '#f97316', desc: 'Cathedral bell reverb'      },
]

const PREVIEW_TYPES = ['success', 'error', 'info', 'warning', 'critical']
const TYPE_COLORS   = {
  success: '#10b981', error: '#f43f5e',
  info: '#0ea5e9', warning: '#f59e0b', critical: '#f43f5e',
}

function VolumeSlider({ value, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <VolumeX size={14} style={{ color: '#b4b4c8', flexShrink: 0 }} />
      <div className="flex-1 relative h-5 flex items-center">
        <div
          className="absolute inset-x-0 h-1.5 rounded-full"
          style={{ background: '#e8e8f0' }}
        />
        <div
          className="absolute left-0 h-1.5 rounded-full"
          style={{
            width:      `${value * 100}%`,
            background: 'linear-gradient(90deg, #6c47ff, #0ea5e9)',
          }}
        />
        <input
          type="range"
          min={0} max={1} step={0.05}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="relative w-full opacity-0 cursor-pointer h-5"
        />
        <div
          className="absolute w-4 h-4 rounded-full bg-white border-2 pointer-events-none"
          style={{
            left:        `calc(${value * 100}% - 8px)`,
            borderColor: '#6c47ff',
            boxShadow:   '0 2px 6px rgba(108,71,255,0.3)',
          }}
        />
      </div>
      <Volume2 size={14} style={{ color: '#6c47ff', flexShrink: 0 }} />
      <span
        className="text-xs font-mono w-8 text-right"
        style={{ color: '#6c47ff', fontWeight: 700 }}
      >
        {Math.round(value * 100)}%
      </span>
    </div>
  )
}

export default function SoundSettings() {
  const {
    soundEnabled,  setSoundEnabled,
    notifVolume,   setNotifVolume,
    soundTheme,    setSoundTheme,
  } = useNotificationStore()

  const [playingKey, setPlayingKey]     = useState(null)
  const [previewType, setPreviewType]   = useState('success')
  const [testPlaying, setTestPlaying]   = useState(false)

  const handleVolumeChange = (v) => {
    setNotifVolume(v)
    soundEngine.setVolume(v)
  }

  const handleThemeChange = (themeId) => {
    setSoundTheme(themeId)
    soundEngine.setTheme(themeId)
    // Auto-preview on select
    soundEngine.setVolume(notifVolume)
    soundEngine.preview(themeId, previewType)
  }

  const previewSound = (themeId, type) => {
    const key = `${themeId}_${type}`
    setPlayingKey(key)
    soundEngine.setVolume(notifVolume)
    soundEngine.preview(themeId, type)
    setTimeout(() => setPlayingKey(null), 800)
  }

  const testCurrentTheme = () => {
    setTestPlaying(true)
    soundEngine.setVolume(notifVolume)
    soundEngine.playForNotification(previewType, 'medium', soundTheme)
    setTimeout(() => setTestPlaying(false), 1000)
  }

  return (
    <div className="space-y-5 animate-fade-up">

      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h3
            className="font-body text-base"
            style={{ color: '#1a1a24', fontWeight: 700 }}
          >
            Sound Settings
          </h3>
          <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>
            10 unique themes · 5 notification types each · Web Audio API
          </p>
        </div>

        {/* Master toggle */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-mono" style={{ color: '#6b6b85' }}>
            {soundEnabled ? 'Sounds On' : 'Sounds Off'}
          </span>
          <div
            onClick={() => {
              setSoundEnabled(!soundEnabled)
              soundEngine.setEnabled(!soundEnabled)
            }}
            className="relative cursor-pointer"
            style={{ width: 52, height: 28 }}
          >
            <div
              className="absolute inset-0 rounded-full transition-all duration-300"
              style={{
                background: soundEnabled
                  ? 'linear-gradient(135deg, #6c47ff, #0ea5e9)'
                  : '#d4d4e0',
                boxShadow: soundEnabled
                  ? '0 2px 8px rgba(108,71,255,0.4)'
                  : 'none',
              }}
            />
            <div
              className="absolute top-1 w-5 h-5 bg-white rounded-full transition-transform duration-300"
              style={{
                transform:  soundEnabled ? 'translateX(26px)' : 'translateX(4px)',
                boxShadow:  '0 2px 4px rgba(0,0,0,0.2)',
              }}
            />
            {soundEnabled
              ? <Volume2  size={10} className="absolute left-2 top-2.5"  style={{ color: 'white' }} />
              : <VolumeX  size={10} className="absolute right-2 top-2.5" style={{ color: '#8f8fa8' }} />
            }
          </div>
        </div>
      </div>

      {/* ── Volume control ─────────────────────────────────────────── */}
      <div className="card p-5">
        <p
          className="text-xs font-mono uppercase tracking-wider mb-4"
          style={{ color: '#6c47ff', fontWeight: 700 }}
        >
          Volume
        </p>
        <VolumeSlider
          value={notifVolume}
          onChange={handleVolumeChange}
        />
      </div>

      {/* ── Preview type selector ───────────────────────────────────── */}
      <div className="card p-5">
        <p
          className="text-xs font-mono uppercase tracking-wider mb-3"
          style={{ color: '#6c47ff', fontWeight: 700 }}
        >
          Preview Type
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          {PREVIEW_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setPreviewType(type)}
              className="px-3 py-1.5 rounded-full text-xs font-mono capitalize transition-all"
              style={{
                background:  previewType === type
                  ? `${TYPE_COLORS[type]}15`
                  : '#f8f8fc',
                border:      `1.5px solid ${previewType === type
                  ? `${TYPE_COLORS[type]}40`
                  : '#e8e8f0'}`,
                color:       previewType === type
                  ? TYPE_COLORS[type]
                  : '#8f8fa8',
                fontWeight:  previewType === type ? 700 : 500,
              }}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Test button */}
        <button
          onClick={testCurrentTheme}
          disabled={!soundEnabled || testPlaying}
          className="btn btn-violet mt-4 text-xs gap-2"
          style={{ opacity: !soundEnabled ? 0.5 : 1 }}
        >
          <Play size={13} className={testPlaying ? 'animate-spin' : ''} />
          {testPlaying ? 'Playing...' : `Test "${soundTheme}" theme`}
        </button>
      </div>

      {/* ── Theme grid ─────────────────────────────────────────────── */}
      <div className="card p-5">
        <p
          className="text-xs font-mono uppercase tracking-wider mb-4"
          style={{ color: '#6c47ff', fontWeight: 700 }}
        >
          Sound Themes (10)
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEMES.map((theme) => {
            const Icon     = theme.icon
            const selected = soundTheme === theme.id

            return (
              <div
                key={theme.id}
                onClick={() => soundEnabled && handleThemeChange(theme.id)}
                className="relative rounded-2xl p-4 cursor-pointer transition-all duration-200"
                style={{
                  background:   selected
                    ? `linear-gradient(135deg, ${theme.color}10, ${theme.color}05)`
                    : '#f8f8fc',
                  border:       `2px solid ${selected ? theme.color : '#e8e8f0'}`,
                  boxShadow:    selected
                    ? `0 4px 16px ${theme.color}20`
                    : 'none',
                  opacity:      !soundEnabled ? 0.5 : 1,
                  cursor:       !soundEnabled ? 'not-allowed' : 'pointer',
                }}
              >
                {/* Selected check */}
                {selected && (
                  <div
                    className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: theme.color }}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${theme.color}15` }}
                  >
                    <Icon size={18} style={{ color: theme.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-body text-sm mb-0.5"
                      style={{ color: '#1a1a24', fontWeight: selected ? 700 : 600 }}
                    >
                      {theme.label}
                    </div>
                    <div className="text-xs font-mono" style={{ color: '#8f8fa8' }}>
                      {theme.desc}
                    </div>
                  </div>
                </div>

                {/* Per-type preview buttons */}
                <div className="flex items-center gap-1 mt-3">
                  {PREVIEW_TYPES.map((type) => {
                    const key     = `${theme.id}_${type}`
                    const playing = playingKey === key
                    return (
                      <button
                        key={type}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (soundEnabled) previewSound(theme.id, type)
                        }}
                        className="flex-1 py-1 rounded-lg text-xs font-mono capitalize transition-all"
                        style={{
                          background: playing
                            ? `${TYPE_COLORS[type]}20`
                            : 'rgba(255,255,255,0.6)',
                          border:     `1px solid ${playing
                            ? `${TYPE_COLORS[type]}40`
                            : 'rgba(0,0,0,0.06)'}`,
                          color:      playing ? TYPE_COLORS[type] : '#8f8fa8',
                          fontSize:   10,
                        }}
                      >
                        {playing ? '▶' : type.slice(0, 3)}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Per-event sound map ─────────────────────────────────────── */}
      <div className="card p-5">
        <p
          className="text-xs font-mono uppercase tracking-wider mb-4"
          style={{ color: '#6c47ff', fontWeight: 700 }}
        >
          Sound Map — Current Theme: <span style={{ color: '#1a1a24' }}>{soundTheme}</span>
        </p>

        <div className="space-y-3">
          {[
            { event: 'New notification',    type: 'info',    priority: 'medium' },
            { event: 'Success alert',       type: 'success', priority: 'high'   },
            { event: 'Error alert',         type: 'error',   priority: 'high'   },
            { event: 'Warning alert',       type: 'warning', priority: 'medium' },
            { event: 'Critical alert',      type: 'error',   priority: 'critical'},
          ].map(({ event, type, priority }) => (
            <div
              key={event}
              className="flex items-center gap-4 py-3 px-4 rounded-xl"
              style={{ background: '#f8f8fc', border: '1px solid #f0f0f7' }}
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: TYPE_COLORS[type] }}
              />
              <span className="text-sm flex-1" style={{ color: '#4a4a60' }}>
                {event}
              </span>
              <span
                className="text-xs font-mono"
                style={{ color: '#b4b4c8' }}
              >
                {soundTheme}_{type}
              </span>
              <button
                onClick={() =>
                  soundEnabled && previewSound(soundTheme, type)
                }
                className="btn btn-ghost p-1.5 rounded-lg"
                style={{ opacity: soundEnabled ? 1 : 0.4 }}
                disabled={!soundEnabled}
              >
                <Play
                  size={12}
                  style={{ color: playingKey === `${soundTheme}_${type}` ? TYPE_COLORS[type] : '#b4b4c8' }}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}