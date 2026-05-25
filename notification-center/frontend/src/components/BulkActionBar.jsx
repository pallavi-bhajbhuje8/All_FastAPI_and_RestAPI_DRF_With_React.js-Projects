import { CheckCheck, Trash2, X, Archive, Tag } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

export default function BulkActionBar() {
  const { selectedIds, isSelectMode, clearSelection, toggleSelectMode, selectAll, notifications, bulkMarkRead, bulkDelete } = useNotificationStore()

  if (!isSelectMode) return null

  return (
    <div
      className="flex items-center justify-between gap-4 px-5 py-3 mx-4 rounded-2xl animate-slide-down"
      style={{ background: 'linear-gradient(135deg, #6c47ff 0%, #4f2fe0 100%)', boxShadow: '0 8px 24px rgba(108,71,255,0.35)', marginBottom: 8 }}
    >
      <div className="flex items-center gap-3">
        <span className="text-sm font-700 text-white" style={{ fontWeight: 700 }}>
          {selectedIds.size} selected
        </span>
        <button onClick={selectAll} className="text-xs text-white/70 hover:text-white transition-colors underline">
          Select all {notifications.length}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={bulkMarkRead}
          disabled={selectedIds.size === 0}
          className="btn text-xs text-white"
          style={{ background: 'rgba(255,255,255,0.2)', fontWeight: 600 }}
        >
          <CheckCheck size={13} />
          Mark read
        </button>

        <button
          onClick={bulkDelete}
          disabled={selectedIds.size === 0}
          className="btn text-xs text-white"
          style={{ background: 'rgba(244,63,94,0.4)', fontWeight: 600 }}
        >
          <Trash2 size={13} />
          Delete
        </button>

        <button
          onClick={() => { clearSelection(); toggleSelectMode() }}
          className="btn btn-ghost text-xs text-white/70 hover:text-white"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  )
}