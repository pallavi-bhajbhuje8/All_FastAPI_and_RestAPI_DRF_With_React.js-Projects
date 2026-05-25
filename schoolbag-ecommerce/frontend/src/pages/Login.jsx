import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, ShoppingBag } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import Input from '../components/common/Input'
import Button from '../components/common/Button'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, loading } = useAuthStore()
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })

  const from = location.state?.from?.pathname || '/'

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await login(formData.username, formData.password)
      navigate(from, { replace: true })
    } catch (error) {
      // Error handled in store
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent-light via-cream to-secondary-light flex items-center justify-center py-12 px-4">
      <div className="absolute inset-0 notebook-lines opacity-5"></div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card max-w-md w-full relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <ShoppingBag className="w-10 h-10 text-primary" />
            <span className="font-display text-3xl font-bold">
              School<span className="text-primary">Bag</span>
            </span>
          </div>
          <h1 className="font-display text-4xl font-bold mb-2">Welcome Back!</h1>
          <p className="text-charcoal/70">Login to continue shopping</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username or Email"
            name="username"
            value={formData.username}
            onChange={handleChange}
            icon={Mail}
            required
          />
          
          <Input
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            icon={Lock}
            required
          />

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>Remember me</span>
            </label>
            <a href="#" className="text-primary hover:underline">
              Forgot password?
            </a>
          </div>

          <Button type="submit" variant="primary" className="w-full" loading={loading}>
            Login
          </Button>
        </form>

        <div className="pencil-divider my-6"></div>

        <p className="text-center text-charcoal/70">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </motion.div>
    </div>
  )
}

export default Login