import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, MapPin, Phone, Mail } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import Input from '../components/common/Input'
import Button from '../components/common/Button'
import toast from 'react-hot-toast'

const Profile = () => {
  const { user, updateProfile } = useAuthStore()
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    zip_code: user?.zip_code || '',
    country: user?.country || 'India',
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateProfile(formData)
    } catch (error) {
      // Error handled in store
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-display text-5xl font-bold mb-8">
            My <span className="text-gradient">Profile</span>
          </h1>

          <div className="card mb-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-white" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold">{user?.username}</h2>
                <p className="text-charcoal/70">{user?.email}</p>
                <span className="badge badge-secondary text-xs mt-1">{user?.role}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card">
            <h3 className="font-display text-2xl font-bold mb-6">Personal Information</h3>
            
            <div className="space-y-4">
              <Input
                label="Full Name"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                icon={User}
              />

              <Input
                label="Phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                icon={Phone}
              />

              <Input
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                icon={MapPin}
              />

              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="City"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                />

                <Input
                  label="State"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                />

                <Input
                  label="ZIP Code"
                  name="zip_code"
                  value={formData.zip_code}
                  onChange={handleChange}
                />

                <Input
                  label="Country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                />
              </div>

              <Button type="submit" variant="primary" className="w-full" loading={loading}>
                Update Profile
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}

export default Profile