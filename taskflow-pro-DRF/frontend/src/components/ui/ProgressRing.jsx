import React, { useEffect, useState } from 'react'

export default function ProgressRing({
  value = 0,
  size = 80,
  strokeWidth = 6,
  color = '#8B5CF6',
  trackColor = 'rgba(255,255,255,0.06)',
  label,
  sublabel,
  animate = true,
}) {
  const [displayValue, setDisplayValue] = useState(animate ? 0 : value)

  useEffect(() => {
    if (!animate) { setDisplayValue(value); return }
    let start = 0
    const duration = 1200
    const startTime = performance.now()

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease out cubic
      setDisplayValue(Math.round(eased * value))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [value, animate])

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (displayValue / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.1s ease' }}
        />
      </svg>

      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {label !== undefined ? (
          <span className="font-bold text-white leading-none"
            style={{ fontSize: size * 0.22, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {typeof label === 'number' ? displayValue : label}
            {typeof label === 'number' && <span style={{ fontSize: size * 0.14 }}>%</span>}
          </span>
        ) : (
          <span className="font-bold text-white leading-none"
            style={{ fontSize: size * 0.22, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {displayValue}<span style={{ fontSize: size * 0.14 }}>%</span>
          </span>
        )}
        {sublabel && (
          <span className="text-white/30 leading-none mt-0.5"
            style={{ fontSize: size * 0.12 }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  )
}