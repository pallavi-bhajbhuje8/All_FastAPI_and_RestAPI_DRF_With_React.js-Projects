import { useMemo, useState } from 'react'
import {
  eachDayOfInterval, format, getDay,
  isSameDay, subYears, isToday, startOfWeek,
} from 'date-fns'
import useNotificationStore from '../store/notificationStore'

const MONTHS  = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const DAYS    = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

const INTENSITY_COLORS = [
  '#f0f0f7', // 0
  '#c4b8ff', // 1
  '#9d85ff', // 2
  '#7c5cfc', // 3
  '#4f2fe0', // 4
]

function getIntensity(count) {
  if (count === 0) return 0
  if (count <= 2)  return 1
  if (count <= 5)  return 2
  if (count <= 10) return 3
  return 4
}

export default function ActivityHeatmap() {
  const { notifications } = useNotificationStore()
  const [tooltip, setTooltip] = useState(null)

  const today = useMemo(() => new Date(), [])
  const start = useMemo(() => subYears(today, 1), [today])

  const allDays = useMemo(
    () => eachDayOfInterval({ start, end: today }),
    [start, today]
  )

  const countByDay = useMemo(() => {
    const map = {}
    notifications.forEach((n) => {
      const key  = format(new Date(n.created_at), 'yyyy-MM-dd')
      map[key]   = (map[key] || 0) + 1
    })
    return map
  }, [notifications])

  // Group days into weeks
  const weeks = useMemo(() => {
    const result = []
    // Pad start with empty slots
    let week = new Array(getDay(allDays[0])).fill(null)
    allDays.forEach((day) => {
      week.push(day)
      if (week.length === 7) { result.push(week); week = [] }
    })
    if (week.length > 0) {
      while (week.length < 7) week.push(null)
      result.push(week)
    }
    return result
  }, [allDays])

  // Month label positions
  const monthLabels = useMemo(() => {
    const labels   = []
    let lastMonth  = -1
    weeks.forEach((week, wi) => {
      const first = week.find(Boolean)
      if (first) {
        const m = first.getMonth()
        if (m !== lastMonth) { labels.push({ wi, label: MONTHS[m] }); lastMonth = m }
      }
    })
    return labels
  }, [weeks])

  const total = Object.values(countByDay).reduce((a, b) => a + b, 0)

  return (
    <div className="card p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-body text-sm" style={{ color: '#1a1a24', fontWeight: 700 }}>
            Activity Heatmap
          </h3>
          <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>
            {total} notifications in the last year
          </p>
        </div>
        {/* Legend */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>Less</span>
          {INTENSITY_COLORS.map((color, i) => (
            <div
              key={i}
              style={{
                width:      12,
                height:     12,
                background: color,
                borderRadius: 3,
                border:     '1px solid rgba(0,0,0,0.06)',
              }}
            />
          ))}
          <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>More</span>
        </div>
      </div>

      {/* Grid */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 660 }}>
          {/* Month labels */}
          <div className="relative mb-1" style={{ paddingLeft: 28, height: 16 }}>
            {monthLabels.map(({ wi, label }) => (
              <span
                key={`${wi}-${label}`}
                className="absolute text-xs font-mono"
                style={{ left: 28 + wi * 13, color: '#b4b4c8', fontSize: 10 }}
              >
                {label}
              </span>
            ))}
          </div>

          {/* Cells + day labels */}
          <div className="flex gap-1">
            {/* Day labels */}
            <div className="flex flex-col gap-0.5 mr-1">
              {DAYS.map((d, i) => (
                <div
                  key={d}
                  style={{
                    height:     12,
                    lineHeight: '12px',
                    fontSize:   9,
                    color:      '#b4b4c8',
                    fontFamily: 'Fira Code, monospace',
                    visibility: i % 2 === 0 ? 'visible' : 'hidden',
                  }}
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Week columns */}
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.map((day, di) => {
                  if (!day) return (
                    <div key={di} style={{ width: 12, height: 12 }} />
                  )
                  const key       = format(day, 'yyyy-MM-dd')
                  const count     = countByDay[key] || 0
                  const intensity = getIntensity(count)
                  const isNow     = isSameDay(day, today)
                  const isHovered = tooltip?.key === key

                  return (
                    <div
                      key={di}
                      style={{
                        width:      12,
                        height:     12,
                        borderRadius: 3,
                        background: INTENSITY_COLORS[intensity],
                        border:     isNow
                          ? '1.5px solid #6c47ff'
                          : '1px solid rgba(0,0,0,0.06)',
                        cursor:     'pointer',
                        transition: 'transform 0.1s ease',
                        transform:  isHovered ? 'scale(1.3)' : 'scale(1)',
                        boxShadow:  isHovered ? '0 2px 6px rgba(108,71,255,0.3)' : 'none',
                      }}
                      onMouseEnter={() => setTooltip({ key, date: day, count })}
                      onMouseLeave={() => setTooltip(null)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="mt-3 inline-block px-3 py-1.5 rounded-xl text-xs font-mono animate-fade-in"
          style={{ background: '#1a1a24', color: 'white' }}
        >
          <strong>{format(tooltip.date, 'MMM d, yyyy')}</strong>
          {' — '}
          {tooltip.count === 0
            ? 'No notifications'
            : `${tooltip.count} notification${tooltip.count !== 1 ? 's' : ''}`}
        </div>
      )}
    </div>
  )
}