import { SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import useNotificationStore from '../store/notificationStore'

const TYPES = ['success','error','info','warning']
const PRIORITIES = ['low','medium','high','critical']
const TC = { success:'#10b981', error:'#f43f5e', info:'#0ea5e9', warning:'#f59e0b' }
const PC = { low:'#8f8fa8', medium:'#0ea5e9', high:'#f59e0b', critical:'#f43f5e' }

function Chip({ active, color, children, onClick }) {
  return (
    <button onClick={onClick}
      className="px-3 py-1 rounded-full text-xs font-mono font-600 transition-all duration-200 border"
      style={{
        background: active ? `${color}15` : 'white',
        borderColor: active ? `${color}40` : '#e8e8f0',
        color: active ? color : '#8f8fa8',
        fontWeight: active ? 700 : 500,
        boxShadow: active ? `0 2px 8px ${color}20` : 'none',
      }}>
      {children}
    </button>
  )
}

export default function FilterBar() {
  const { filters, setFilter, resetFilters } = useNotificationStore()
  const active = filters.read_status !== null || filters.type || filters.priority

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5" style={{ color: '#8f8fa8' }}>
        <SlidersHorizontal size={13} />
        <span className="text-xs font-mono font-600 uppercase tracking-wider">Filters</span>
      </div>

      <div className="flex items-center gap-1 p-0.5 rounded-full" style={{ background: '#f0f0f7' }}>
        {[{ label: 'All', v: null }, { label: 'Unread', v: false }, { label: 'Read', v: true }].map(({ label, v }) => (
          <button key={label} onClick={() => setFilter('read_status', v)}
            className="px-3 py-1 rounded-full text-xs font-mono transition-all"
            style={{
              background: filters.read_status === v ? 'white' : 'transparent',
              color: filters.read_status === v ? '#6c47ff' : '#8f8fa8',
              fontWeight: filters.read_status === v ? 700 : 500,
              boxShadow: filters.read_status === v ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}>
            {label}
          </button>
        ))}
      </div>

      {TYPES.map((t) => (
        <Chip key={t} active={filters.type === t} color={TC[t]}
          onClick={() => setFilter('type', filters.type === t ? null : t)}>
          {t}
        </Chip>
      ))}

      <div className="w-px h-4" style={{ background: '#e8e8f0' }} />

      {PRIORITIES.map((p) => (
        <Chip key={p} active={filters.priority === p} color={PC[p]}
          onClick={() => setFilter('priority', filters.priority === p ? null : p)}>
          {p}
        </Chip>
      ))}

      {active && (
        <button onClick={resetFilters}
          className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono transition-all"
          style={{ background: '#ffe4e6', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.2)', fontWeight: 600 }}>
          <X size={10} /> Clear
        </button>
      )}
    </div>
  )
}