import React from 'react'

export function PostSkeleton() {
  return (
    <div className="card p-5 mb-4">
      <div className="flex items-start gap-3">
        <div className="skeleton w-10 h-10 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="flex gap-2">
            <div className="skeleton h-4 w-28 rounded-lg" />
            <div className="skeleton h-4 w-20 rounded-lg" />
          </div>
          <div className="skeleton h-4 w-full rounded-lg" />
          <div className="skeleton h-4 w-3/4 rounded-lg" />
          <div className="skeleton h-4 w-1/2 rounded-lg" />
          <div className="flex gap-4 mt-2">
            <div className="skeleton h-7 w-16 rounded-lg" />
            <div className="skeleton h-7 w-16 rounded-lg" />
            <div className="skeleton h-7 w-16 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function UserSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3">
      <div className="skeleton w-10 h-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton h-3 w-16 rounded" />
      </div>
    </div>
  )
}