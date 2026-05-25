import React, { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuthStore }  from './store/authStore'
import { useThemeStore } from './store/themeStore'

import Login        from './pages/Auth/Login'
import Register     from './pages/Auth/Register'
import Feed         from './pages/Feed'
import Profile      from './pages/Profile'
import Chat         from './pages/Chat'
import Explore      from './pages/Explore'
import Dashboard    from './pages/Dashboard'
import FeaturesPage from './pages/Features'
import NotFound     from './pages/NotFound'
import MainLayout   from './components/layout/MainLayout'

/* ── Route Guards ─────────────────────────────────── */
function RequireAuth({ children }) {
  const { isAuthenticated } = useAuthStore()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}

function RequireGuest({ children }) {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) {
    return <Navigate to="/feed" replace />
  }
  return children
}

/* ── App ──────────────────────────────────────────── */
export default function App() {
  const { initAuth }  = useAuthStore()
  const { initTheme } = useThemeStore()
  const location      = useLocation()

  useEffect(() => {
    initAuth()
    initTheme()
  }, [])

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>

        {/* ── Public routes ─────────────────────── */}
        <Route path="/login"    element={<RequireGuest><Login    /></RequireGuest>} />
        <Route path="/register" element={<RequireGuest><Register /></RequireGuest>} />

        {/* ── Protected routes ──────────────────── */}
        <Route path="/" element={<RequireAuth><MainLayout /></RequireAuth>}>
          <Route index                      element={<Navigate to="/feed" replace />} />
          <Route path="feed"                element={<Feed />} />
          <Route path="explore"             element={<Explore />} />
          <Route path="profile/:username"   element={<Profile />} />
          <Route path="chat"                element={<Chat />} />
          <Route path="chat/:conversationId" element={<Chat />} />
          <Route path="dashboard"           element={<Dashboard />} />
          <Route path="features"            element={<FeaturesPage />} />
          <Route path="bookmarks"           element={<Feed />} />
          {/* Catch unknown nested routes */}
          <Route path="*"                   element={<NotFound />} />
        </Route>

        {/* ── Global 404 ────────────────────────── */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </AnimatePresence>
  )
}