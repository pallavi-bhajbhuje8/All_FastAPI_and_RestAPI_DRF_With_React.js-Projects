import { useEffect, useRef, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Zap, Wifi, WifiOff, Pause, Play, Trash2 } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const TYPE_COLORS = {
  success: '#10b981',
  error:   '#f43f5e',
  info:    '#0ea5e9',
  warning: '#f59e0b',
}

const TYPE_EMOJIS = {
  success: '✅',
  error:   '❌',
  info:    'ℹ️',
  warning: '⚠️',
}

export default function LiveTickerFeed() {
  const { notifications, wsConnected } = useNotificationStore()
  const [ticker,  setTicker]  = useState([])
  const [paused,  setPaused]  = useState(false)
  const prevLen   = useRef(0)
  const scrollRef = useRef(null)

  // Seed with existing notifications on mount
  useEffect(() => {
    if (notifications.length > 0 && ticker.length === 0) {
      setTicker(notifications.slice(0, 15))
      prevLen.current = notifications.length
    }
  }, [notifications]) // eslint-disable-line

  // Detect new arrivals
  useEffect(() => {
    if (paused) { prevLen.current = notifications.length; return }
    if (notifications.length > prevLen.current) {
      const newOnes = notifications.slice(0, notifications.length - prevLen.current)
      setTicker((prev) => [...newOnes.reverse(), ...prev].slice(0, 60))
    }
    prevLen.current = notifications.length
  }, [notifications, paused])

  return (
    <div className="card overflow-hidden" style={{ height: 340 }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid #f0f0f7' }}
      >
        <div className="flex items-center gap-2">
          <div className="relative">
            <Zap size={15} style={{ color: '#6c47ff' }} />
            {wsConnected && (
              <span
                className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full"
                style={{
                  background: '#10b981',
                  animation:  'pulse 2s ease-in-out infinite',
                }}
              />
            )}
          </div>
          <span className="font-body text-sm" style={{ color: '#1a1a24', fontWeight: 700 }}>
            Live Feed
          </span>
          <span className="badge badge-violet">{ticker.length}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* WS status */}
          <div
            className="flex items-center gap-1.5 text-xs font-mono"
            style={{ color: wsConnected ? '#10b981' : '#f43f5e' }}
          >
            {wsConnected
              ? <Wifi size={12} />
              : <WifiOff size={12} />
            }
            {wsConnected ? 'Live' : 'Offline'}
          </div>

          {/* Pause / resume */}
          <button
            onClick={() => setPaused((p) => !p)}
            className="btn btn-ghost text-xs gap-1"
            style={{ color: paused ? '#f59e0b' : '#8f8fa8' }}
          >
            {paused
              ? <><Play size={11} /> Resume</>
              : <><Pause size={11} /> Pause</>
            }
          </button>

          {/* Clear */}
          <button
            onClick={() => setTicker([])}
            className="btn btn-ghost text-xs gap-1"
            style={{ color: '#f43f5e' }}
          >
            <Trash2 size={11} /> Clear
          </button>
        </div>
      </div>

      {/* Feed */}
      <div
        ref={scrollRef}
        className="overflow-y-auto"
        style={{ height: 'calc(100% - 52px)' }}
      >
        {ticker.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <Zap size={28} style={{ color: '#d4d4e0' }} />
            <p className="text-xs font-mono" style={{ color: '#b4b4c8' }}>
              Waiting for events…
            </p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: '#f8f8fc' }}>
            {ticker.map((n, i) => (
              <div
                key={`${n.id}_${i}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-violet-pale2 transition-colors"
                style={{
                  animation:      i === 0 && !paused ? 'fadeUp 0.3s ease' : 'none',
                  background:     !n.read_status ? 'rgba(108,71,255,0.02)' : 'transparent',
                }}
              >
                {/* Emoji */}
                <span className="text-base flex-shrink-0">
                  {TYPE_EMOJIS[n.type] || '📌'}
                </span>

                {/* Color stripe */}
                <div
                  className="w-0.5 h-8 rounded-full flex-shrink-0"
                  style={{ background: TYPE_COLORS[n.type] || '#6c47ff' }}
                />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs truncate"
                      style={{
                        color:      '#1a1a24',
                        fontWeight: n.read_status ? 500 : 700,
                      }}
                    >
                      {n.title}
                    </span>
                    {!n.read_status && (
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: TYPE_COLORS[n.type] }}
                      />
                    )}
                  </div>
                  <span
                    className="text-xs block truncate"
                    style={{ color: '#8f8fa8' }}
                  >
                    {n.message}
                  </span>
                </div>

                {/* Time */}
                <span
                  className="text-xs font-mono flex-shrink-0"
                  style={{ color: '#b4b4c8' }}
                >
                  {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}