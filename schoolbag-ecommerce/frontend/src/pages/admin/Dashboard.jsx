import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Package,
  TrendingUp,
  AlertCircle
} from 'lucide-react'
import { adminService } from '../../services/admin'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="card"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-charcoal/70 mb-1">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
        {trend && (
          <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            {trend}
          </p>
        )}
      </div>
      <div className={`w-16 h-16 rounded-full flex items-center justify-center ${color}`}>
        <Icon className="w-8 h-8 text-white" />
      </div>
    </div>
  </motion.div>
)

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const data = await adminService.getDashboardStats()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="font-display text-5xl font-bold mb-2">
            Admin <span className="text-gradient">Dashboard</span>
          </h1>
          <p className="text-xl text-charcoal/70">
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Sales"
            value={`₹${stats?.total_sales?.toFixed(2) || '0.00'}`}
            icon={DollarSign}
            color="bg-gradient-to-br from-green-500 to-green-600"
            trend="+12.5% from last month"
          />
          <StatCard
            title="Total Orders"
            value={stats?.total_orders || 0}
            icon={ShoppingBag}
            color="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StatCard
            title="Total Users"
            value={stats?.total_users || 0}
            icon={Users}
            color="bg-gradient-to-br from-purple-500 to-purple-600"
          />
          <StatCard
            title="Total Products"
            value={stats?.total_products || 0}
            icon={Package}
            color="bg-gradient-to-br from-orange-500 to-orange-600"
          />
        </div>

        {/* Quick Stats */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <h3 className="font-display text-xl font-bold mb-4">Pending Orders</h3>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-orange-600">
                {stats?.pending_orders || 0}
              </span>
              <Link to="/admin/orders" className="btn btn-outline text-sm">
                View All
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <h3 className="font-display text-xl font-bold mb-4">Monthly Sales</h3>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-green-600">
                ₹{stats?.monthly_sales?.toFixed(2) || '0.00'}
              </span>
              <span className="text-sm text-charcoal/70">This month</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <h3 className="font-display text-xl font-bold mb-4">Low Stock Alert</h3>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-red-600">
                {stats?.low_stock_products || 0}
              </span>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </motion.div>
        </div>

        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-2xl font-bold">Recent Orders</h3>
            <Link to="/admin/orders" className="text-primary hover:underline">
              View All
            </Link>
          </div>

          {stats?.recent_orders?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left p-3">Order #</th>
                    <th className="text-left p-3">Customer</th>
                    <th className="text-left p-3">Date</th>
                    <th className="text-left p-3">Total</th>
                    <th className="text-left p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_orders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-3 font-medium">{order.order_number}</td>
                      <td className="p-3">{order.shipping_name}</td>
                      <td className="p-3">{new Date(order.created_at).toLocaleDateString()}</td>
                      <td className="p-3 font-bold">₹{order.total}</td>
                      <td className="p-3">
                        <span className={`badge ${
                          order.status === 'delivered' ? 'badge-success' :
                          order.status === 'cancelled' ? 'bg-red-500 text-white' :
                          'badge-warning'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-charcoal/70 py-8">No recent orders</p>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid md:grid-cols-3 gap-6 mt-8"
        >
          <Link to="/admin/products" className="card hover:shadow-xl transition-shadow group">
            <Package className="w-12 h-12 text-primary mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="font-display text-xl font-bold mb-2">Manage Products</h3>
            <p className="text-sm text-charcoal/70">Add, edit, or remove products</p>
          </Link>

          <Link to="/admin/orders" className="card hover:shadow-xl transition-shadow group">
            <ShoppingBag className="w-12 h-12 text-secondary-dark mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="font-display text-xl font-bold mb-2">Manage Orders</h3>
            <p className="text-sm text-charcoal/70">Process and track orders</p>
          </Link>

          <Link to="/admin/users" className="card hover:shadow-xl transition-shadow group">
            <Users className="w-12 h-12 text-accent mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="font-display text-xl font-bold mb-2">Manage Users</h3>
            <p className="text-sm text-charcoal/70">View and manage user accounts</p>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}

export default AdminDashboard