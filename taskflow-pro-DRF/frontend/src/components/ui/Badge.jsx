import React from 'react'
import clsx from 'clsx'

const statusConfig = {
  pending: { label: 'Pending', class: 'badge-pending' },
  in_progress: { label: 'In Progress', class: 'badge-in-progress' },
  completed: { label: 'Completed', class: 'badge-completed' },
  cancelled: { label: 'Cancelled', class: 'badge-cancelled' },
}

const priorityConfig = {
  low: { label: 'Low', icon: '▼', color: '#34D399' },
  medium: { label: 'Medium', icon: '●', color: '#FBBF24' },
  high: { label: 'High', icon: '▲', color: '#FB7185' },
  urgent: { label: 'Urgent', icon: '!!', color: '#F43F5E' },
}

export function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.pending
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold',
      'font-mono tracking-wide', config.class)}>
      {config.label}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  const config = priorityConfig[priority] || priorityConfig.medium
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold font-mono"
      style={{ color: config.color }}>
      <span className="text-[8px]">{config.icon}</span>
      {config.label}
    </span>
  )
}