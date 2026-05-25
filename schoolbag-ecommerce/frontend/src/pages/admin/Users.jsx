import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Shield, Ban, Check } from 'lucide-react'
import { adminService } from '../../services/admin'
import Input from '../../components/common/Input'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const data = await adminService.getAllUsers()
      setUsers(data)
    } catch (error) {
      toast.error('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async (userId) => {
    try {
      await adminService.toggleUserActive(userId)
      toast.success('User status updated!')
      fetchUsers()
    } catch (error) {
      toast.error('Failed to update user status')
    }
  }

  const handleRoleChange = async (userId, newRole) => {
    if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return

    try {
      await adminService.updateUserRole(userId, newRole)
      toast.success('User role updated!')
      fetchUsers()
    } catch (error) {
      toast.error('Failed to update user role')
    }
  }

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        <h1 className="font-display text-5xl font-bold mb-8">
          Manage <span className="text-gradient">Users</span>
        </h1>

        <div className="mb-6">
          <Input
            placeholder="Search users..."
            icon={Search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left p-4">User</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Role</th>
                <th className="text-left p-4">Joined</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-4">
                    <div>
                      <div className="font-medium">{user.username}</div>
                      {user.full_name && (
                        <div className="text-sm text-charcoal/70">{user.full_name}</div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">{user.email}</td>
                  <td className="p-4">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="input py-1 text-sm"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="p-4 text-sm">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <span className={`badge ${user.is_active ? 'badge-success' : 'bg-red-500 text-white'}`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => handleToggleActive(user.id)}
                      className={`p-2 rounded ${
                        user.is_active 
                          ? 'hover:bg-red-50 text-red-600' 
                          : 'hover:bg-green-50 text-green-600'
                      }`}
                      title={user.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {user.is_active ? <Ban className="w-5 h-5" /> : <Check className="w-5 h-5" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <p className="text-center text-charcoal/70 py-8">No users found</p>
        )}
      </div>
    </div>
  )
}

export default AdminUsers