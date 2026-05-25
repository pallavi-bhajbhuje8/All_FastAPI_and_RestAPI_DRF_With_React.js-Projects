import React from 'react'

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-full min-h-[300px]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
        <p className="text-xs text-white/30 font-mono">Loading...</p>
      </div>
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="glass-card p-4 space-y-3 animate-pulse">
      <div className="h-4 w-3/4 rounded shimmer" />
      <div className="h-3 w-1/2 rounded shimmer" />
      <div className="flex gap-2 pt-1">
        <div className="h-5 w-16 rounded-lg shimmer" />
        <div className="h-5 w-20 rounded-lg shimmer" />
      </div>
    </div>
  )
}