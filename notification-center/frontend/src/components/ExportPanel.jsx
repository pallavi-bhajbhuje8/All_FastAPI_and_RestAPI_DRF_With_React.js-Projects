import { useState } from 'react'
import { Download, FileJson, FileText, X, Check } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

export default function ExportPanel() {
  const { exportOpen, setExportOpen, notifications, addToast } = useNotificationStore()
  const [format, setFormat] = useState('json')
  const [filter, setFilter] = useState('all')
  const [done, setDone] = useState(false)

  if (!exportOpen) return null

  const exportData = () => {
    let data = notifications
    if (filter === 'unread') data = data.filter(n => !n.read_status)
    if (filter === 'read')   data = data.filter(n =>  n.read_status)

    let content, type, ext
    if (format === 'json') {
      content = JSON.stringify(data, null, 2)
      type = 'application/json'; ext = 'json'
    } else {
      const headers = ['id','title','message','type','priority','read_status','source','created_at']
      const rows = data.map(n => headers.map(h => `"${(n[h] ?? '').toString().replace(/"/g,'""')}"`).join(','))
      content = [headers.join(','), ...rows].join('\n')
      type = 'text/csv'; ext = 'csv'
    }

    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `notifications_${Date.now()}.${ext}`
    a.click(); URL.revokeObjectURL(url)

    setDone(true)
    addToast({ type: 'success', title: 'Exported!', message: `${data.length} notifications as .${ext}` })
    setTimeout(() => { setDone(false); setExportOpen(false) }, 1500)
  }

  return (
    <div className="fixed inset-0 z-[9980] flex items-center justify-center p-4"
      style={{ background: 'rgba(15,15,20,0.35)', backdropFilter: 'blur(6px)' }}
      onClick={() => setExportOpen(false)}>
      <div className="w-full max-w-sm animate-scale-in"
        style={{ background: 'white', borderRadius: 24, boxShadow: '0 24px 80px rgba(108,71,255,0.2)', border: '1px solid rgba(108,71,255,0.12)' }}
        onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid #f0f0f7' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#ede9ff' }}>
              <Download size={16} style={{ color: '#6c47ff' }} />
            </div>
            <h3 className="font-body font-700 text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>Export Notifications</h3>
          </div>
          <button onClick={() => setExportOpen(false)} className="btn btn-ghost p-2"><X size={16} /></button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: '#8f8fa8' }}>Format</p>
            <div className="grid grid-cols-2 gap-2">
              {[{ v: 'json', icon: FileJson, label: 'JSON' }, { v: 'csv', icon: FileText, label: 'CSV' }].map(({ v, icon: Icon, label }) => (
                <button key={v} onClick={() => setFormat(v)}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all"
                  style={{ borderColor: format === v ? '#6c47ff' : '#e8e8f0', background: format === v ? '#f4f1ff' : 'white' }}>
                  <Icon size={20} style={{ color: format === v ? '#6c47ff' : '#8f8fa8' }} />
                  <span className="text-xs font-mono font-600" style={{ color: format === v ? '#6c47ff' : '#4a4a60' }}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: '#8f8fa8' }}>Include</p>
            <div className="space-y-2">
              {[['all','All notifications'], ['unread','Unread only'], ['read','Read only']].map(([v, label]) => (
                <label key={v} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors" style={{ background: filter === v ? '#f4f1ff' : '#f8f8fc' }}>
                  <input type="radio" name="filter" value={v} checked={filter === v} onChange={() => setFilter(v)} style={{ accentColor: '#6c47ff' }} />
                  <span className="text-sm font-500" style={{ color: '#4a4a60' }}>{label}</span>
                  <span className="ml-auto text-xs font-mono" style={{ color: '#b4b4c8' }}>
                    {v === 'all' ? notifications.length : v === 'unread' ? notifications.filter(n => !n.read_status).length : notifications.filter(n => n.read_status).length}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button onClick={exportData} className="btn btn-violet w-full justify-center py-3" style={{ fontSize: 14 }}>
            {done ? <><Check size={15} /> Exported!</> : <><Download size={15} /> Export {format.toUpperCase()}</>}
          </button>
        </div>
      </div>
    </div>
  )
}