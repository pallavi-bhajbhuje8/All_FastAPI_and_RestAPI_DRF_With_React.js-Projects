import React from 'react'
import { ExternalLink, Globe } from 'lucide-react'

export default function LinkPreview({ url = 'https://example.com', title, description, image, siteName, favicon }) {
  const displayUrl = url.replace(/^https?:\/\//, '').split('/')[0]

  return (
    <a href={url} target="_blank" rel="noreferrer"
      className="block rounded-2xl overflow-hidden transition-all group"
      style={{ border: '1.5px solid var(--border)', background: 'var(--elevated)' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}>
      {image && (
        <div className="h-40 overflow-hidden bg-gradient-to-br" style={{ background: 'linear-gradient(135deg, var(--accent-light), var(--plasma-light))' }}>
          <img src={image} alt={title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          {favicon
            ? <img src={favicon} alt="" className="w-4 h-4 rounded" />
            : <Globe size={12} style={{ color: 'var(--text-tertiary)' }} />}
          <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{siteName || displayUrl}</span>
          <ExternalLink size={10} style={{ color: 'var(--text-tertiary)', marginLeft: 'auto' }} />
        </div>
        {title && <p className="font-semibold text-sm leading-snug mb-1.5" style={{ color: 'var(--text-primary)' }}>{title}</p>}
        {description && <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{description}</p>}
        <p className="text-xs mt-2 truncate" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono, monospace)' }}>{displayUrl}</p>
      </div>
    </a>
  )
}