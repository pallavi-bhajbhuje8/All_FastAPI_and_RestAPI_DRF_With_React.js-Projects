# Create pages directory structure
New-Item -ItemType Directory -Force -Path "src\pages\auth" | Out-Null

# LandingPage.jsx
@'
import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="p-6 flex justify-between items-center border-b border-gray-800">
        <h1 className="text-2xl font-bold">OMEGA</h1>
        <div className="space-x-4">
          <Link to="/login" className="btn btn-ghost">Sign In</Link>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>
      <div className="container mx-auto px-6 py-20 text-center">
        <h1 className="text-6xl font-bold mb-6">Project Management Reimagined</h1>
        <p className="text-xl text-gray-400 mb-10">The ultimate SaaS platform for modern teams</p>
        <Link to="/register" className="btn btn-primary text-lg px-8 py-4">Start Free Trial</Link>
      </div>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\LandingPage.jsx" -Encoding UTF8

# DashboardPage.jsx
@'
export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-4">Dashboard</h1>
      <p className="text-gray-400">Your workspace overview</p>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\DashboardPage.jsx" -Encoding UTF8

# WorkspacePage.jsx
@'
export default function WorkspacePage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-4">Workspace</h1>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\WorkspacePage.jsx" -Encoding UTF8

# ProjectPage.jsx
@'
export default function ProjectPage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-4">Project</h1>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\ProjectPage.jsx" -Encoding UTF8

# BoardPage.jsx
@'
export default function BoardPage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-4">Board</h1>
      <div className="grid grid-cols-3 gap-4 mt-8">
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="font-semibold mb-3">To Do</h3>
        </div>
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="font-semibold mb-3">In Progress</h3>
        </div>
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="font-semibold mb-3">Done</h3>
        </div>
      </div>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\BoardPage.jsx" -Encoding UTF8

# AnalyticsPage.jsx
@'
export default function AnalyticsPage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-4">Analytics</h1>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\AnalyticsPage.jsx" -Encoding UTF8

# SettingsPage.jsx
@'
export default function SettingsPage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-4">Settings</h1>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\SettingsPage.jsx" -Encoding UTF8

# ProfilePage.jsx
@'
export default function ProfilePage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-4">Profile</h1>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\ProfilePage.jsx" -Encoding UTF8

# NotificationsPage.jsx
@'
export default function NotificationsPage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-4">Notifications</h1>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\NotificationsPage.jsx" -Encoding UTF8

# PricingPage.jsx
@'
import { Link } from "react-router-dom"

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">Simple, Transparent Pricing</h1>
          <p className="text-xl text-gray-400">Choose the plan that fits your team</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Starter</h3>
            <div className="text-5xl font-bold text-blue-500 mb-6">$9</div>
            <Link to="/register" className="btn btn-primary w-full">Get Started</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\PricingPage.jsx" -Encoding UTF8

# LoginPage.jsx
@'
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import toast from "react-hot-toast"
import { setCredentials } from "../../store/slices/authSlice"
import { authService } from "../../services/authService"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await authService.login({ email, password })
      dispatch(setCredentials({ user: data.user, token: data.access }))
      localStorage.setItem("refreshToken", data.refresh)
      toast.success("Welcome back!")
      navigate("/dashboard")
    } catch (error) {
      toast.error(error.response?.data?.detail || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-gray-400">Sign in to continue to Omega</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" required />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Don't have an account? <Link to="/register" className="text-blue-500">Sign up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\auth\LoginPage.jsx" -Encoding UTF8

# RegisterPage.jsx
@'
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { authService } from "../../services/authService"

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: "", username: "", password: "", password_confirm: "", first_name: "", last_name: ""
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (formData.password !== formData.password_confirm) {
      toast.error("Passwords do not match")
      return
    }
    setLoading(true)
    try {
      await authService.register(formData)
      toast.success("Account created! Please sign in.")
      navigate("/login")
    } catch (error) {
      toast.error(error.response?.data?.email?.[0] || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Create Account</h1>
          <p className="text-gray-400">Start your 14-day free trial</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-300 mb-2">First Name</label><input type="text" name="first_name" value={formData.first_name} onChange={handleChange} className="input" required /></div>
              <div><label className="block text-sm font-medium text-gray-300 mb-2">Last Name</label><input type="text" name="last_name" value={formData.last_name} onChange={handleChange} className="input" required /></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-300 mb-2">Email</label><input type="email" name="email" value={formData.email} onChange={handleChange} className="input" required /></div>
            <div><label className="block text-sm font-medium text-gray-300 mb-2">Username</label><input type="text" name="username" value={formData.username} onChange={handleChange} className="input" required /></div>
            <div><label className="block text-sm font-medium text-gray-300 mb-2">Password</label><input type="password" name="password" value={formData.password} onChange={handleChange} className="input" required /></div>
            <div><label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label><input type="password" name="password_confirm" value={formData.password_confirm} onChange={handleChange} className="input" required /></div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full mt-6">
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-gray-400">Already have an account? <Link to="/login" className="text-blue-500">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
'@ | Out-File -FilePath "src\pages\auth\RegisterPage.jsx" -Encoding UTF8

Write-Host "✅ All page files created successfully!" -ForegroundColor Green