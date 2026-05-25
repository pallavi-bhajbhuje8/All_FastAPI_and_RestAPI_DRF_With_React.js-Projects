import React, { Suspense, lazy, useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { TaskProvider } from './context/TaskContext'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Layout from './components/layout/Layout'
import { PageLoader } from './components/ui/Loader'

// Lazy loaded pages for performance
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Board = lazy(() => import('./pages/Board'))
const Tasks = lazy(() => import('./pages/Tasks'))
const Calendar = lazy(() => import('./pages/Calendar'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Profile = lazy(() => import('./pages/Profile'))

// Page transition wrapper
function PageWrapper({ children }) {
  const location = useLocation()
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(false)
    const t = setTimeout(() => setShow(true), 50)
    return () => clearTimeout(t)
  }, [location.pathname])

  return (
    <div style={{
      opacity: show ? 1 : 0,
      transform: show ? 'translateY(0)' : 'translateY(8px)',
      transition: 'opacity 0.3s ease, transform 0.3s ease',
    }}>
      {children}
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <TaskProvider>
          <Suspense fallback={
            <div className="min-h-screen bg-dark-950 flex items-center justify-center">
              <PageLoader />
            </div>
          }>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={
                <PageWrapper><Login /></PageWrapper>
              } />
              <Route path="/register" element={
                <PageWrapper><Register /></PageWrapper>
              } />

              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={
                    <PageWrapper><Dashboard /></PageWrapper>
                  } />
                  <Route path="/board" element={
                    <PageWrapper><Board /></PageWrapper>
                  } />
                  <Route path="/tasks" element={
                    <PageWrapper><Tasks /></PageWrapper>
                  } />
                  <Route path="/calendar" element={
                    <PageWrapper><Calendar /></PageWrapper>
                  } />
                  <Route path="/analytics" element={
                    <PageWrapper><Analytics /></PageWrapper>
                  } />
                  <Route path="/profile" element={
                    <PageWrapper><Profile /></PageWrapper>
                  } />
                </Route>
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>

          {/* Global Toast Notifications */}
          <Toaster
            position="bottom-right"
            gutter={8}
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1A1A2E',
                color: '#F8F8FF',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '14px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '0.875rem',
                padding: '12px 16px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              },
              success: {
                iconTheme: { primary: '#34D399', secondary: '#1A1A2E' },
              },
              error: {
                iconTheme: { primary: '#FB7185', secondary: '#1A1A2E' },
              },
              loading: {
                iconTheme: { primary: '#8B5CF6', secondary: '#1A1A2E' },
              },
            }}
          />
        </TaskProvider>
      </AuthProvider>
    </Router>
  )
}