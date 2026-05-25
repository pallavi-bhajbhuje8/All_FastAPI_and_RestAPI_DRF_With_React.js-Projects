import React, { useState } from 'react'
import { Check } from 'lucide-react'
import clsx from 'clsx'

export const PRESET_COLORS = [
  { name: 'Violet', value: '#8B5CF6' },
  { name: 'Cyan', value: '#22D3EE' },
  { name: 'Emerald', value: '#34D399' },
  { name: 'Amber', value: '#FBBF24' },
  { name: 'Rose', value: '#FB7185' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Teal', value: '#14B8A6' },
  { name: 'Yellow', value: '#EAB308' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Purple', value: '#A855F7' },
  { name: 'Green', value: '#22C55E' },
  { name: 'Sky', value: '#0EA5E9' },
  { name: 'Lime', value: '#84CC16' },
]

export default function ColorPicker({ value, onChange, showLabel = false }) {
  const [customColor, setCustomColor] = useState(value || '#8B5CF6')

  return (
    <div className="space-y-2">
      {showLabel && (
        <label className="text-xs text-white/40 font-mono uppercase tracking-wider">Color</label>
      )}
      <div className="flex flex-wrap gap-2">
        {PRESET_COLORS.map(color => (
          <button
            key={color.value}
            type="button"
            onClick={() => onChange(color.value)}
            title={color.name}
            className="relative w-7 h-7 rounded-lg transition-all duration-200 hover:scale-110 flex-shrink-0"
            style={{ background: color.value }}
          >
            {value === color.value && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Check className="w-3.5 h-3.5 text-white drop-shadow-md" strokeWidth={3} />
              </div>
            )}
          </button>
        ))}

        {/* Custom color input */}
        <div className="relative">
          <input
            type="color"
            value={customColor}
            onChange={e => { setCustomColor(e.target.value); onChange(e.target.value) }}
            className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0 opacity-0 absolute inset-0"
          />
          <div className="w-7 h-7 rounded-lg border-2 border-dashed border-white/20 flex items-center justify-center
            hover:border-white/40 transition-colors cursor-pointer"
            style={{ background: customColor }}>
            <span className="text-[10px] text-white/60">+</span>
          </div>
        </div>
      </div>
    </div>
  )
}