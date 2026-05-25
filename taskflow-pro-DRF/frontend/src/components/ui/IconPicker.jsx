import React, { useState, useMemo, useRef, useEffect } from 'react'
import { Search, X, Check } from 'lucide-react'
import DynamicIcon, { ICON_CATEGORIES, ICON_REGISTRY } from './DynamicIcon'
import clsx from 'clsx'

export default function IconPicker({ value, onChange, onClose }) {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('Common')
  const searchRef = useRef(null)

  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  const filteredIcons = useMemo(() => {
    if (search.trim()) {
      return Object.keys(ICON_REGISTRY).filter(name =>
        name.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 48)
    }
    return ICON_CATEGORIES[activeCategory] || []
  }, [search, activeCategory])

  return (
    <div className="absolute z-50 mt-2 rounded-2xl border border-white/[0.08] shadow-2xl overflow-hidden animate-fade-up"
      style={{ background: '#0F0F1A', width: '340px', maxHeight: '420px' }}>

      {/* Search */}
      <div className="p-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          <Search className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
          <input
            ref={searchRef}
            type="text"
            placeholder="Search icons..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-white/80 placeholder:text-white/25 flex-1"
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-white/30 hover:text-white/60">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Categories */}
      {!search && (
        <div className="flex gap-1 p-2 border-b border-white/[0.06] overflow-x-auto scrollbar-hide">
          {Object.keys(ICON_CATEGORIES).map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all',
                activeCategory === cat
                  ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                  : 'text-white/40 hover:text-white/60 hover:bg-white/[0.04]'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Icon grid */}
      <div className="p-3 overflow-y-auto" style={{ maxHeight: '280px' }}>
        {filteredIcons.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-white/25 font-mono">No icons found</p>
          </div>
        ) : (
          <div className="grid grid-cols-8 gap-1">
            {filteredIcons.map(iconName => (
              <button
                key={iconName}
                onClick={() => { onChange(iconName); onClose?.() }}
                title={iconName}
                className={clsx(
                  'relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150',
                  'hover:bg-violet-500/15 hover:scale-110',
                  value === iconName
                    ? 'bg-violet-500/20 border border-violet-500/40'
                    : 'border border-transparent'
                )}
              >
                <DynamicIcon name={iconName} size={16} className="text-white/60" />
                {value === iconName && (
                  <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-violet-500
                    flex items-center justify-center">
                    <Check className="w-2 h-2 text-white" strokeWidth={3} />
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected */}
      {value && (
        <div className="px-3 py-2.5 border-t border-white/[0.06] flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-500/15 flex items-center justify-center">
            <DynamicIcon name={value} size={14} className="text-violet-400" />
          </div>
          <span className="text-xs text-white/40 font-mono">{value}</span>
        </div>
      )}
    </div>
  )
}