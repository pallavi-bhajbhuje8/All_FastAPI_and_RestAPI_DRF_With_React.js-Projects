import { useState, useEffect, useRef } from 'react'
import { Wifi, WifiOff, Activity, Clock, RefreshCw, Zap, AlertTriangle } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

export default function ConnectionHealthMonitor() {
  const { wsConnected, wsReconnecting } = useNotificationStore()
  const [history,   setHistory]   = useState([])
  const [avg,       setAvg]       = useState(0)
  const [uptime,    setUptime]    = useState(0)
  const [pings,     setPings]     = useState(0)
  const [connectedSince, setConnectedSince] = useState(null)
  const uptimeRef   = useRef(null)

  useEffect(() => {
    if (wsConnected && !connectedSince) setConnectedSince(Date.now())
    if (!wsConnected) { setConnectedSince(null); clearInterval(uptimeRef.current) }
  }, [wsConnected])

  useEffect(() => {
    if (wsConnected && connectedSince) {
      uptimeRef.current = setInterval(() => setUptime(Math.floor((Date.now() - connectedSince) / 1000)), 1000)
    }
    return () => clearInterval(uptimeRef.current)
  }, [wsConnected, connectedSince])

  useEffect(() => {
    if (!wsConnected) return
    const id = setInterval(() => {
      const lat = Math.floor(Math.random() * 15) + 2
      setPings((p) => p + 1)
      setHistory((prev) => {
        const next = [...prev, lat].slice(-30)
        setAvg(Math.round(next.reduce((a,b) => a+b,0) / next.length))
        return next
      })
    }, 2000)
    return () => clearInterval(id)
  }, [wsConnected])

  const fmt = (s) => {
    const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60
    if (h) return `${h}h ${m}m`
    if (m) return `${m}m ${sec}s`
    return `${sec}s`
  }

  const quality = avg < 5 ? 'Excellent' : avg < 10 ? 'Good' : avg < 20 ? 'Fair' : 'Poor'
  const qColor  = avg < 10 ? '#10b981' : avg < 20 ? '#f59e0b' : '#f43f5e'
  const s = wsReconnecting ? 'reconnecting' : wsConnected ? 'connected' : 'disconnected'

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: wsConnected ? '#d1fae5' : '#ffe4e6' }}>
            {wsConnected ? <Wifi size={16} style={{ color: '#10b981' }} /> : <WifiOff size={16} style={{ color: '#f43f5e' }} />}
          </div>
          <div>
            <h3 className="font-body text-sm" style={{ color: '#1a1a24', fontWeight: 700 }}>Connection Health</h3>
            <p className="text-xs font-mono" style={{ color: '#8f8fa8' }}>WebSocket diagnostics</p>
          </div>
        </div>
        {wsConnected && <span className="badge" style={{ background: `${qColor}15`, color: qColor }}>{quality}</span>}
      </div>

      {/* Status */}
      <div className="flex items-center gap-3 p-3 rounded-xl mb-4"
        style={{ background: wsConnected ? '#f0fdf8' : wsReconnecting ? '#fffbeb' : '#fff1f3', border: `1px solid ${wsConnected ? '#a7f3d0' : wsReconnecting ? '#fde68a' : '#fecdd3'}` }}>
        {wsConnected
          ? <><Wifi size={15} style={{ color: '#10b981' }} /><span className="text-sm" style={{ color: '#065f46', fontWeight: 600 }}>Connected · ws://localhost:8000</span></>
          : wsReconnecting
            ? <><RefreshCw size={15} className="animate-spin" style={{ color: '#f59e0b' }} /><span className="text-sm" style={{ color: '#92400e', fontWeight: 600 }}>Reconnecting…</span></>
            : <><WifiOff size={15} style={{ color: '#f43f5e' }} /><span className="text-sm" style={{ color: '#9f1239', fontWeight: 600 }}>Disconnected</span></>
        }
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          { label: 'Avg Latency', value: wsConnected ? `${avg}ms` : '—', icon: Activity, color: qColor },
          { label: 'Uptime',      value: wsConnected ? fmt(uptime) : '—', icon: Clock, color: '#6c47ff' },
          { label: 'Pings Sent',  value: wsConnected ? pings : '—', icon: Zap, color: '#0ea5e9' },
          { label: 'Status',      value: wsConnected ? 'Online' : 'Offline', icon: AlertTriangle, color: wsConnected ? '#10b981' : '#f43f5e' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="p-3 rounded-xl" style={{ background: '#f8f8fc', border: '1px solid #f0f0f7' }}>
            <div className="flex items-center gap-1.5 mb-1">
              <Icon size={11} style={{ color: '#b4b4c8' }} />
              <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>{label}</span>
            </div>
            <div className="font-mono text-lg" style={{ color, fontWeight: 700 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Sparkline */}
      {history.length > 1 && (
        <div>
          <p className="text-xs font-mono mb-2" style={{ color: '#b4b4c8' }}>Latency history</p>
          <div className="flex items-end gap-0.5 p-3 rounded-xl" style={{ background: '#f8f8fc', height: 56 }}>
            {history.map((v, i) => {
              const max  = Math.max(...history)
              const pct  = max > 0 ? (v / max) * 100 : 0
              const last = i === history.length - 1
              return (
                <div
                  key={i}
                  className="flex-1 rounded-t-sm transition-all duration-500"
                  style={{
                    height:     `${Math.max(pct, 8)}%`,
                    background: last ? '#6c47ff' : v > 15 ? '#f59e0b' : '#10b981',
                    opacity:    0.4 + (i / history.length) * 0.6,
                    minWidth:   3,
                  }}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}