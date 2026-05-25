import React from 'react'
import { Search, Filter, X } from 'lucide-react'
import clsx from 'clsx'

const STATUS_OPTS = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
]

const PRIORITY_OPTS = [
  { value: '', label: 'All Priority' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

export default function TaskFilters({ filters, onChange, categories = [] }) {
  const hasFilters = filters.search || filters.status || filters.priority || filters.category

  const clearAll = () => onChange({ search: '', status: '', priority: '', category: '' })

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl min-w-[200px]
        border border-white/[0.06] bg-white/[0.02] focus-within:border-violet-500/30">
        <Search className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={e => onChange({ ...filters, search: e.target.value })}
          className="bg-transparent outline-none text-sm text-white/80 placeholder:text-white/25 w-full"
        />
      </div>

      {/* Status filter */}
      <select
        value={filters.status}
        onChange={e => onChange({ ...filters, status: e.target.value })}
        className="px-3 py-2 rounded-xl text-sm border border-white/[0.06] bg-white/[0.02]
          text-white/60 outline-none cursor-pointer hover:border-white/[0.12] transition-colors"
        style={{ background: 'rgba(255,255,255,0.02)', colorScheme: 'dark' }}
      >
        {STATUS_OPTS.map(o => (
          <option key={o.value} value={o.value} style={{ background: '#1A1A2E' }}>{o.label}</option>
        ))}
      </select>

      {/* Priority filter */}
      <select
        value={filters.priority}
        onChange={e => onChange({ ...filters, priority: e.target.value })}
        className="px-3 py-2 rounded-xl text-sm border border-white/[0.06] bg-white/[0.02]
          text-white/60 outline-none cursor-pointer hover:border-white/[0.12] transition-colors"
        style={{ background: 'rgba(255,255,255,0.02)', colorScheme: 'dark' }}
      >
        {PRIORITY_OPTS.map(o => (
          <option key={o.value} value={o.value} style={{ background: '#1A1A2E' }}>{o.label}</option>
        ))}
      </select>

      {/* Category filter */}
      {categories.length > 0 && (
        <select
          value={filters.category}
          onChange={e => onChange({ ...filters, category: e.target.value })}
          className="px-3 py-2 rounded-xl text-sm border border-white/[0.06] bg-white/[0.02]
            text-white/60 outline-none cursor-pointer hover:border-white/[0.12] transition-colors"
          style={{ background: 'rgba(255,255,255,0.02)', colorScheme: 'dark' }}
        >
          <option value="" style={{ background: '#1A1A2E' }}>All Categories</option>
          {categories.map(c => (
            <option key={c.id} value={c.id} style={{ background: '#1A1A2E' }}>{c.name}</option>
          ))}
        </select>
      )}

      {/* Clear filters */}
      {hasFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm
            text-rose-400 border border-rose-500/20 bg-rose-500/[0.06]
            hover:bg-rose-500/[0.12] transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Clear
        </button>
      )}
    </div>
  )
}