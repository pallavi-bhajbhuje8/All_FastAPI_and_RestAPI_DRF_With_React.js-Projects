import { useState, useEffect, useRef } from 'react'
import { X, ChevronRight, ChevronLeft, Sparkles, Bell, BarChart2, Zap, Settings, Check } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const STEPS = [
  {
    id:      'welcome',
    title:   '👋 Welcome to NotifyCenter!',
    desc:    'Your real-time notification management hub. Let\'s take a quick tour to get you started.',
    icon:    Sparkles,
    color:   '#6c47ff',
    tip:     null,
    action:  null,
  },
  {
    id:      'notifications',
    title:   '🔔 Notification Feed',
    desc:    'Your live notification stream. Click any notification to mark it read. Use filters to find specific types.',
    icon:    Bell,
    color:   '#0ea5e9',
    tip:     'Tip: Press Ctrl+/ to search, Ctrl+K for commands',
    action:  'all',
  },
  {
    id:      'analytics',
    title:   '📊 Analytics Dashboard',
    desc:    'Track notification trends, type distributions, and read rates with interactive charts.',
    icon:    BarChart2,
    color:   '#10b981',
    tip:     'Tip: Switch date ranges to see historical patterns',
    action:  'analytics',
  },
  {
    id:      'realtime',
    title:   '⚡ Real-Time Features',
    desc:    'WebSocket-powered live feed, connection health monitor, and multi-user simulator.',
    icon:    Zap,
    color:   '#f59e0b',
    tip:     'Tip: Use the simulator to test bulk notifications',
    action:  'simulator',
  },
  {
    id:      'settings',
    title:   '⚙️ Customize Everything',
    desc:    'Choose from 10 sound themes, set automation rules, configure webhooks, and personalize your experience.',
    icon:    Settings,
    color:   '#8f8fa8',
    tip:     'Tip: Try the Crystal or Piano sound theme!',
    action:  'settings',
  },
  {
    id:      'done',
    title:   '🚀 You\'re all set!',
    desc:    'You\'re ready to use NotifyCenter. Send your first notification using the form on the left.',
    icon:    Check,
    color:   '#10b981',
    tip:     null,
    action:  'all',
  },
]

export default function OnboardingTour({ onComplete }) {
  const { setActiveTab } = useNotificationStore()
  const [step,    setStep]    = useState(0)
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
  }, [])

  const current = STEPS[step]
  const Icon    = current.icon
  const isLast  = step === STEPS.length - 1
  const progress= ((step + 1) / STEPS.length) * 100

  const goNext = () => {
    if (current.action) setActiveTab(current.action)
    if (isLast) {
      finish()
    } else {
      setStep((s) => s + 1)
    }
  }

  const goPrev = () => {
    if (step > 0) setStep((s) => s - 1)
  }

  const finish = () => {
    setLeaving(true)
    setTimeout(() => {
      localStorage.setItem('notifycenter_tour_done', '1')
      onComplete?.()
    }, 300)
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{
        background:     'rgba(15,15,20,0.6)',
        backdropFilter: 'blur(10px)',
        opacity:        visible && !leaving ? 1 : 0,
        transition:     'opacity 0.3s ease',
      }}
    >
      <div
        className="w-full max-w-md relative"
        style={{
          background:   'white',
          borderRadius: 28,
          boxShadow:    '0 32px 80px rgba(108,71,255,0.25), 0 8px 24px rgba(0,0,0,0.12)',
          border:       `2px solid ${current.color}30`,
          overflow:     'hidden',
          transform:    visible && !leaving ? 'scale(1) translateY(0)' : 'scale(0.9) translateY(20px)',
          transition:   'transform 0.35s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {/* Progress bar */}
        <div className="h-1" style={{ background: '#f0f0f7' }}>
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${current.color}, ${current.color}90)` }}
          />
        </div>

        {/* Close */}
        <button
          onClick={finish}
          className="absolute top-4 right-4 btn btn-ghost p-2 z-10"
        >
          <X size={16} style={{ color: '#8f8fa8' }} />
        </button>

        {/* Content */}
        <div className="p-8">
          {/* Icon */}
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6"
            style={{
              background:  `linear-gradient(135deg, ${current.color}20, ${current.color}10)`,
              border:      `2px solid ${current.color}30`,
              boxShadow:   `0 8px 24px ${current.color}20`,
            }}
          >
            <Icon size={32} style={{ color: current.color }} />
          </div>

          {/* Title */}
          <h2
            className="text-2xl text-center mb-3"
            style={{ color: '#1a1a24', fontFamily: 'Instrument Serif, serif', lineHeight: 1.3 }}
          >
            {current.title}
          </h2>

          {/* Description */}
          <p className="text-sm text-center leading-relaxed mb-4" style={{ color: '#6b6b85' }}>
            {current.desc}
          </p>

          {/* Tip */}
          {current.tip && (
            <div
              className="flex items-center gap-2 p-3 rounded-xl mb-4"
              style={{ background: `${current.color}10`, border: `1px solid ${current.color}20` }}
            >
              <Sparkles size={13} style={{ color: current.color, flexShrink: 0 }} />
              <p className="text-xs font-mono" style={{ color: current.color }}>{current.tip}</p>
            </div>
          )}

          {/* Step dots */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {STEPS.map((_, i) => (
              <div
                key={i}
                onClick={() => setStep(i)}
                className="cursor-pointer transition-all duration-300"
                style={{
                  width:        i === step ? 24 : 8,
                  height:       8,
                  borderRadius: 99,
                  background:   i === step ? current.color : '#e8e8f0',
                }}
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-3">
            {step > 0 && (
              <button onClick={goPrev} className="btn btn-outline flex-1 justify-center">
                <ChevronLeft size={15} /> Back
              </button>
            )}
            <button
              onClick={goNext}
              className="btn flex-1 justify-center text-white"
              style={{
                background: `linear-gradient(135deg, ${current.color}, ${current.color}cc)`,
                boxShadow:  `0 4px 15px ${current.color}40`,
              }}
            >
              {isLast ? <><Check size={15} /> Get Started!</> : <>Next <ChevronRight size={15} /></>}
            </button>
          </div>

          <button
            onClick={finish}
            className="w-full mt-3 text-xs font-mono text-center transition-colors"
            style={{ color: '#b4b4c8' }}
            onMouseEnter={(e) => (e.target.style.color = '#6b6b85')}
            onMouseLeave={(e) => (e.target.style.color = '#b4b4c8')}
          >
            Skip tour
          </button>
        </div>
      </div>
    </div>
  )
}