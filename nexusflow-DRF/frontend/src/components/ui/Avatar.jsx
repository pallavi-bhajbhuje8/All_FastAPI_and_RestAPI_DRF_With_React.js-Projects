import React from 'react'

export default function Avatar({ user, size = 40, showRing = false, showOnline = false }) {
  const src = user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}`

  const img = (
    <div className="relative inline-flex flex-shrink-0">
      <img
        src={src}
        alt={user?.username}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
        onError={(e) => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username}` }}
      />
      {showOnline && user?.is_online && (
        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2"
          style={{ background: 'var(--neon)', borderColor: 'var(--void)' }} />
      )}
    </div>
  )

  if (showRing) {
    return (
      <div className="avatar-ring inline-flex" style={{ padding: '2px', borderRadius: '50%' }}>
        {img}
      </div>
    )
  }

  return img
}