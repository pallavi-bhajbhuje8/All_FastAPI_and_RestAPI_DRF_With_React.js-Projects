import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bookmark, FolderPlus, Folder, ChevronRight, Plus } from 'lucide-react'

const COLLECTIONS = [
  { id: 1, name: 'Design Inspiration', count: 24, color: '#7c3aed', emoji: '🎨' },
  { id: 2, name: 'Tech Articles', count: 18, color: '#0ea5e9', emoji: '💻' },
  { id: 3, name: 'Business Ideas', count: 9, color: '#d97706', emoji: '💡' },
  { id: 4, name: 'Read Later', count: 41, color: '#16a34a', emoji: '📚' },
]

export default function BookmarkCollections({ onSave }) {
  const [collections, setCollections] = useState(COLLECTIONS)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [saved, setSaved] = useState(null)

  const saveToCollection = (col) => {
    setSaved(col.id)
    onSave?.(col)
    setCollections(prev => prev.map(c => c.id === col.id ? { ...c, count: c.count + 1 } : c))
  }

  const createCollection = () => {
    if (!newName.trim()) return
    const newCol = { id: Date.now(), name: newName.trim(), count: 0, color: 'var(--accent)', emoji: '📁' }
    setCollections([...collections, newCol])
    setNewName('')
    setCreating(false)
  }

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)', boxShadow: 'var(--shadow-md)' }}>
      <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <div className="flex items-center gap-2">
          <Bookmark size={14} style={{ color: 'var(--accent)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Save to Collection</span>
        </div>
        <button onClick={() => setCreating(!creating)}
          className="p-1.5 rounded-lg transition-all" style={{ color: 'var(--accent)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <Plus size={14} />
        </button>
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="border-b overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            <div className="p-3 flex gap-2">
              <input value={newName} onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && createCollection()}
                placeholder="Collection name..." className="input-field text-sm py-2 flex-1" autoFocus />
              <button onClick={createCollection}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white flex-shrink-0"
                style={{ background: 'var(--accent)' }}>Create</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-2 max-h-64 overflow-y-auto">
        {collections.map((col, i) => (
          <motion.button key={col.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }} onClick={() => saveToCollection(col)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left"
            style={{ background: saved === col.id ? col.color + '15' : 'transparent' }}
            onMouseEnter={e => { if (saved !== col.id) e.currentTarget.style.background = 'var(--surface)' }}
            onMouseLeave={e => { if (saved !== col.id) e.currentTarget.style.background = 'transparent' }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
              style={{ background: col.color + '20', border: `1.5px solid ${col.color}30` }}>
              {col.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{col.name}</p>
              <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{col.count} items</p>
            </div>
            {saved === col.id
              ? <span className="text-xs font-bold" style={{ color: col.color }}>Saved ✓</span>
              : <ChevronRight size={14} style={{ color: 'var(--text-tertiary)' }} />}
          </motion.button>
        ))}
      </div>
    </div>
  )
}