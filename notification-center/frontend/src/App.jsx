import { useEffect, useState } from 'react'
import {
  Bell, BarChart2, GitFork, Zap, Settings,
  Clock, Search, Command, Download, Menu,
  Wifi, ChevronRight, Users, Radio, BellOff,
  Eye, Palette, Activity, Brain, Shield,
  Link, WifiOff, Sparkles, Award, Database, Cpu,
} from 'lucide-react'
import useNotificationStore from './store/notificationStore'
import useWebSocket          from './hooks/useWebSocket'
import useKeyboard           from './hooks/useKeyboard'

// Existing
import { ToastContainer }       from './components/ToastContainer'
import NotificationBell         from './components/NotificationBell'
import StatsBar                 from './components/StatsBar'
import SendNotificationForm     from './components/SendNotificationForm'
import NotificationPanel        from './components/NotificationPanel'
import CommandPalette           from './components/CommandPalette'
import SearchOverlay            from './components/SearchOverlay'
import AnalyticsDashboard       from './components/AnalyticsDashboard'
import NotificationTimeline     from './components/NotificationTimeline'
import NotificationScheduler    from './components/NotificationScheduler'
import ExportPanel              from './components/ExportPanel'
import NotificationRules        from './components/NotificationRules'
import SettingsPanel            from './components/SettingsPanel'
import LiveTickerFeed           from './components/LiveTickerFeed'
import ActivityHeatmap          from './components/ActivityHeatmap'
import MultiUserSimulator       from './components/MultiUserSimulator'
import NotificationDigest       from './components/NotificationDigest'
import SnoozeManager            from './components/SnoozeManager'
import ThemeToggle              from './components/ThemeToggle'
import ConnectionHealthMonitor  from './components/ConnectionHealthMonitor'
import NotificationPreviewModal from './components/NotificationPreviewModal'

// New 25 features
import SmartClassifier   from './components/SmartClassifier'
import AuditLog, { addAuditEntry, useAuditLogger } from './components/AuditLog'
import WebhookManager    from './components/WebhookManager'
import OfflineQueue      from './components/OfflineQueue'
import OnboardingTour    from './components/OnboardingTour'
import FloatingActionButton from './components/FloatingActionButton'
import KPIWidgets        from './components/KPIWidgets'

// ── WS Status ─────────────────────────────────────────────────────────────────
function WsStatus() {
  const { wsConnected, wsReconnecting } = useNotificationStore()
  const s = wsReconnecting ? 'reconnecting' : wsConnected ? 'connected' : 'disconnected'
  const colors = { connected: '#10b981', reconnecting: '#f59e0b', disconnected: '#f43f5e' }
  const labels = { connected: 'Live', reconnecting: 'Reconnecting…', disconnected: 'Offline' }
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-mono"
      style={{ background: `${colors[s]}12`, border: `1px solid ${colors[s]}30`, color: colors[s], fontWeight: 600 }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: colors[s], animation: s !== 'disconnected' ? 'pulse 1.5s ease-in-out infinite' : 'none' }} />
      {labels[s]}
    </div>
  )
}

// ── All tabs ──────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'all',        label: 'Feed',          icon: Bell,      group: 'main'     },
  { id: 'kpi',        label: 'KPIs',          icon: Award,     group: 'main'     },
  { id: 'analytics',  label: 'Analytics',     icon: BarChart2, group: 'main'     },
  { id: 'timeline',   label: 'Timeline',      icon: GitFork,   group: 'views'    },
  { id: 'digest',     label: 'Digest',        icon: Eye,       group: 'views'    },
  { id: 'ticker',     label: 'Live Feed',     icon: Radio,     group: 'views'    },
  { id: 'heatmap',    label: 'Heatmap',       icon: Activity,  group: 'views'    },
  { id: 'classifier', label: 'AI Classifier', icon: Brain,     group: 'tools'    },
  { id: 'snooze',     label: 'Snooze',        icon: BellOff,   group: 'tools'    },
  { id: 'simulator',  label: 'Simulator',     icon: Users,     group: 'tools'    },
  { id: 'offline',    label: 'Offline Queue', icon: WifiOff,   group: 'tools'    },
  { id: 'audit',      label: 'Audit Log',     icon: Shield,    group: 'admin'    },
  { id: 'webhooks',   label: 'Webhooks',      icon: Link,      group: 'admin'    },
  { id: 'health',     label: 'WS Health',     icon: Wifi,      group: 'admin'    },
  { id: 'rules',      label: 'Rules',         icon: Zap,       group: 'admin'    },
  { id: 'theme',      label: 'Theme',         icon: Palette,   group: 'config'   },
  { id: 'settings',   label: 'Settings',      icon: Settings,  group: 'config'   },
]

const TAB_GROUPS = {
  main:   { label: 'Overview',  color: '#6c47ff' },
  views:  { label: 'Views',     color: '#0ea5e9' },
  tools:  { label: 'Tools',     color: '#10b981' },
  admin:  { label: 'Admin',     color: '#f59e0b' },
  config: { label: 'Config',    color: '#8f8fa8' },
}

function SideNav({ collapsed }) {
  const { activeTab, setActiveTab, unreadCount } = useNotificationStore()
  const groups = [...new Set(TABS.map((t) => t.group))]

  return (
    <nav className="flex-1 overflow-y-auto py-2">
      {groups.map((group) => {
        const groupTabs = TABS.filter((t) => t.group === group)
        const grpCfg    = TAB_GROUPS[group]
        return (
          <div key={group} className="mb-2">
            {!collapsed && (
              <div className="px-4 py-1.5">
                <span className="text-xs font-mono font-700 uppercase tracking-widest" style={{ color: grpCfg.color, fontWeight: 700, fontSize: 9 }}>
                  {grpCfg.label}
                </span>
              </div>
            )}
            <div className="px-2 space-y-0.5">
              {groupTabs.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id
                return (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    title={collapsed ? label : undefined}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all duration-150 relative"
                    style={{
                      background: active ? '#ede9ff' : 'transparent',
                      color:      active ? '#6c47ff' : '#6b6b85',
                      fontWeight: active ? 700 : 500,
                      border:     active ? '1.5px solid rgba(108,71,255,0.2)' : '1.5px solid transparent',
                    }}
                  >
                    <Icon size={14} style={{ color: active ? '#6c47ff' : '#8f8fa8', flexShrink: 0 }} />
                    {!collapsed && <span className="flex-1 text-left">{label}</span>}
                    {!collapsed && id === 'all' && unreadCount.count > 0 && (
                      <span className="badge" style={{ background: 'linear-gradient(135deg,#6c47ff,#4f2fe0)', color: 'white', minWidth: 18, justifyContent: 'center', fontSize: 10 }}>
                        {unreadCount.display}
                      </span>
                    )}
                    {collapsed && id === 'all' && unreadCount.count > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ background: '#6c47ff' }} />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </nav>
  )
}

const PAGE_TITLES = {
  all:        ['Notification Feed',    'Real-time notification management'],
  kpi:        ['KPI Dashboard',        'Key performance indicators'],
  analytics:  ['Analytics',            'Insights and trend analysis'],
  timeline:   ['Timeline',             'Chronological notification view'],
  digest:     ['Digest',               'Summary and breakdown insights'],
  ticker:     ['Live Ticker',          'Real-time event stream'],
  heatmap:    ['Activity Heatmap',     'Notification activity over time'],
  classifier: ['AI Classifier',        'Pattern-based notification intelligence'],
  snooze:     ['Snooze Manager',       'Temporary silencing and reminders'],
  simulator:  ['Multi-User Simulator', 'Test across multiple users'],
  offline:    ['Offline Queue',        'Queue notifications without connection'],
  audit:      ['Audit Log',            'Complete action history'],
  webhooks:   ['Webhooks',             'External service integrations'],
  health:     ['WS Health',            'Connection diagnostics'],
  rules:      ['Automation Rules',     'Custom notification automation'],
  theme:      ['Theme',                'Appearance customization'],
  settings:   ['Settings',             'Preferences and configuration'],
}

export default function App() {
  const {
    fetchNotifications, fetchStats,
    activeTab, setCommandOpen, setSearchOpen,
    setSchedulerOpen, setExportOpen,
    sidebarCollapsed, toggleSidebar,
    wsConnected,
  } = useNotificationStore()

  const [previewNotif,  setPreviewNotif]  = useState(null)
  const [showTour,      setShowTour]      = useState(false)

  useWebSocket('user_1')
  useKeyboard()
  useAuditLogger()

  // Show tour on first visit
  useEffect(() => {
    const done = localStorage.getItem('notifycenter_tour_done')
    if (!done) setTimeout(() => setShowTour(true), 1000)
  }, [])

  useEffect(() => {
    fetchNotifications(true)
    fetchStats()
  }, []) // eslint-disable-line

  const [title, subtitle] = PAGE_TITLES[activeTab] || PAGE_TITLES.all

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#f7f7fb' }}>

      {/* ── Header ────────────────────────────────────────────── */}
      <header
        className="flex-shrink-0 flex items-center justify-between px-5 py-3 z-40"
        style={{ background: 'white', borderBottom: '1px solid #e8e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
      >
        <div className="flex items-center gap-3">
          <button onClick={toggleSidebar} className="w-8 h-8 rounded-lg flex items-center justify-center btn-ghost">
            <Menu size={15} style={{ color: '#6b6b85' }} />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6c47ff, #0ea5e9)', boxShadow: '0 4px 12px rgba(108,71,255,0.35)' }}>
              <Bell size={15} className="text-white" />
            </div>
            <div>
              <div style={{ color: '#1a1a24', fontFamily: 'Instrument Serif, serif', fontSize: 17, lineHeight: 1.2 }}>NotifyCenter</div>
              <div className="text-xs font-mono" style={{ color: '#b4b4c8' }}>v3.0 · 25+ features</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setSearchOpen(true)} className="btn btn-outline text-xs gap-2 hidden md:flex" style={{ width: 200, justifyContent: 'flex-start', color: '#8f8fa8' }}>
            <Search size={13} style={{ color: '#b4b4c8' }} />
            <span>Search…</span>
            <kbd className="kbd ml-auto">⌘/</kbd>
          </button>
          <button onClick={() => setCommandOpen(true)} className="btn btn-outline text-xs gap-1.5 hidden md:flex">
            <Command size={13} style={{ color: '#6c47ff' }} />
            <span style={{ color: '#6c47ff', fontWeight: 600 }}>Commands</span>
            <kbd className="kbd">⌘K</kbd>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <WsStatus />
          <button onClick={() => setShowTour(true)} className="btn btn-ghost text-xs gap-1.5 hidden sm:flex" style={{ color: '#6c47ff' }}>
            <Sparkles size={13} /> Tour
          </button>
          <button onClick={() => setSchedulerOpen(true)} className="btn btn-ghost p-2" title="Scheduler">
            <Clock size={14} style={{ color: '#6c47ff' }} />
          </button>
          <button onClick={() => setExportOpen(true)} className="btn btn-ghost p-2" title="Export">
            <Download size={14} style={{ color: '#6b6b85' }} />
          </button>
          <NotificationBell />
        </div>
      </header>

      {/* ── Body ──────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* Sidebar */}
        <aside
          className="flex-shrink-0 flex flex-col overflow-hidden transition-all duration-300"
          style={{ width: sidebarCollapsed ? 56 : 210, background: 'white', borderRight: '1px solid #e8e8f0' }}
        >
          <SideNav collapsed={sidebarCollapsed} />

          {!sidebarCollapsed && (
            <div className="p-2 flex-shrink-0" style={{ borderTop: '1px solid #f0f0f7' }}>
              <button onClick={() => setCommandOpen(true)} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl btn-ghost text-xs">
                <Command size={11} style={{ color: '#b4b4c8' }} />
                <span style={{ color: '#b4b4c8', fontSize: 11 }}>⌘K for commands</span>
              </button>
            </div>
          )}
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-5 py-6 space-y-5">

            {/* Page header */}
            <div className="flex items-center justify-between" style={{ animation: 'fadeUp 0.4s ease both' }}>
              <div>
                <h1 style={{ color: '#1a1a24', fontFamily: 'Instrument Serif, serif', fontSize: 28, fontWeight: 400 }}>
                  {title.split(' ').slice(0,-1).join(' ')}{' '}
                  <span className="text-gradient">{title.split(' ').slice(-1)[0]}</span>
                </h1>
                <p className="text-sm font-mono mt-1" style={{ color: '#8f8fa8' }}>{subtitle}</p>
              </div>
              <div className="hidden lg:flex items-center gap-1.5 text-xs font-mono" style={{ color: '#b4b4c8' }}>
                <span>NotifyCenter</span>
                <ChevronRight size={12} />
                <span className="capitalize" style={{ color: '#6c47ff', fontWeight: 600 }}>{activeTab}</span>
              </div>
            </div>

            {activeTab === 'all'        && <StatsBar />}

            {activeTab === 'all' && (
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                <div className="xl:col-span-1"><SendNotificationForm /></div>
                <div className="xl:col-span-2">
                  <div className="card overflow-hidden flex flex-col" style={{ minHeight: 640 }}>
                    <NotificationPanel onPreview={setPreviewNotif} />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'kpi'        && <KPIWidgets />}
            {activeTab === 'analytics'  && <AnalyticsDashboard />}
            {activeTab === 'timeline'   && <div className="card p-6"><NotificationTimeline /></div>}
            {activeTab === 'digest'     && <NotificationDigest />}
            {activeTab === 'ticker'     && <LiveTickerFeed />}
            {activeTab === 'heatmap'    && <ActivityHeatmap />}
            {activeTab === 'classifier' && <SmartClassifier />}
            {activeTab === 'snooze'     && <div style={{ maxWidth: 640 }}><SnoozeManager /></div>}
            {activeTab === 'simulator'  && <div className="grid grid-cols-1 lg:grid-cols-2 gap-5"><MultiUserSimulator /><ConnectionHealthMonitor /></div>}
            {activeTab === 'offline'    && <div style={{ maxWidth: 640 }}><OfflineQueue /></div>}
            {activeTab === 'audit'      && <AuditLog />}
            {activeTab === 'webhooks'   && <WebhookManager />}
            {activeTab === 'health'     && <div style={{ maxWidth: 560 }}><ConnectionHealthMonitor /></div>}
            {activeTab === 'rules'      && <div className="card p-6" style={{ maxWidth: 720 }}><NotificationRules /></div>}
            {activeTab === 'theme'      && <ThemeToggle />}
            {activeTab === 'settings'   && <SettingsPanel />}
          </div>
        </main>
      </div>

      {/* ── Global overlays ──────────────────────────────────── */}
      <CommandPalette />
      <SearchOverlay />
      <NotificationScheduler />
      <ExportPanel />
      <ToastContainer />
      <FloatingActionButton />

      {previewNotif && (
        <NotificationPreviewModal
          notification={previewNotif}
          onClose={() => setPreviewNotif(null)}
        />
      )}

      {showTour && (
        <OnboardingTour onComplete={() => setShowTour(false)} />
      )}
    </div>
  )
}