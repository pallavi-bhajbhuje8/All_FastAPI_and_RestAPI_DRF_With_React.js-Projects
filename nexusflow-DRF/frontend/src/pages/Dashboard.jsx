import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts'
import { TrendingUp, Users, Heart, Eye, MessageCircle, ArrowUpRight } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'

const mockEngagement = [
  { day: 'Mon', likes: 24, comments: 8, views: 120 },
  { day: 'Tue', likes: 45, comments: 15, views: 200 },
  { day: 'Wed', likes: 32, comments: 12, views: 160 },
  { day: 'Thu', likes: 67, comments: 22, views: 310 },
  { day: 'Fri', likes: 89, comments: 31, views: 420 },
  { day: 'Sat', likes: 54, comments: 18, views: 280 },
  { day: 'Sun', likes: 76, comments: 25, views: 350 },
]

const mockGrowth = [
  { month: 'Jul', followers: 100 },
  { month: 'Aug', followers: 180 },
  { month: 'Sep', followers: 290 },
  { month: 'Oct', followers: 410 },
  { month: 'Nov', followers: 520 },
  { month: 'Dec', followers: 680 },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-strong neon-border rounded-xl p-3 text-xs">
      <p className="text-text-secondary mb-1 font-medium">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuthStore()

  const stats = [
    { icon: Users, label: 'Followers', value: user?.followers_count || 0, change: '+12%', color: 'var(--accent)' },
    { icon: Heart, label: 'Total Likes', value: 1248, change: '+8%', color: 'var(--ember)' },
    { icon: Eye, label: 'Profile Views', value: 5420, change: '+23%', color: 'var(--plasma)' },
    { icon: MessageCircle, label: 'Comments', value: 342, change: '+5%', color: 'var(--neon)' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-text-primary">Analytics</h1>
        <p className="text-text-secondary text-sm mt-1">Track your growth and engagement</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="card p-5 hover:border-accent/30 transition-all duration-300">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${stat.color}20`, border: `1px solid ${stat.color}40` }}>
                <stat.icon size={18} style={{ color: stat.color }} />
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--neon)' }}>
                <ArrowUpRight size={12} />{stat.change}
              </span>
            </div>
            <p className="font-display text-2xl font-bold text-text-primary">{stat.value.toLocaleString()}</p>
            <p className="text-text-secondary text-xs mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Engagement chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="card p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp size={16} style={{ color: 'var(--accent-glow)' }} />
          <h3 className="font-display font-semibold text-text-primary">Weekly Engagement</h3>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={mockEngagement}>
            <defs>
              <linearGradient id="likesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--ember)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--ember)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--plasma)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--plasma)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="day" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="views" stroke="var(--plasma)" fill="url(#viewsGrad)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="likes" stroke="var(--ember)" fill="url(#likesGrad)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Follower growth */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="card p-6">
        <div className="flex items-center gap-2 mb-6">
          <Users size={16} style={{ color: 'var(--neon)' }} />
          <h3 className="font-display font-semibold text-text-primary">Follower Growth</h3>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={mockGrowth}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="followers" stroke="var(--accent)" strokeWidth={2.5}
              dot={{ fill: 'var(--accent)', strokeWidth: 0, r: 4 }} activeDot={{ r: 6, fill: 'var(--accent-glow)' }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </motion.div>
  )
}