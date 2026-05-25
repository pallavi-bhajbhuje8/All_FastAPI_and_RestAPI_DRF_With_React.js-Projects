import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Package, Truck, CheckCircle, XCircle } from 'lucide-react'
import { orderService } from '../services/orders'
import LoadingSpinner from '../components/common/LoadingSpinner'

const statusIcons = {
  pending: Package,
  confirmed: CheckCircle,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle,
  cancelled: XCircle,
}

const statusColors = {
  pending: 'text-yellow-500',
  confirmed: 'text-blue-500',
  processing: 'text-blue-500',
  shipped: 'text-purple-500',
  delivered: 'text-green-500',
  cancelled: 'text-red-500',
}

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const data = await orderService.getOrders()
      setOrders(data)
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        <h1 className="font-display text-5xl font-bold mb-8">
          My <span className="text-gradient">Orders</span>
        </h1>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-24 h-24 text-charcoal/20 mx-auto mb-6" />
            <h2 className="font-display text-3xl font-bold mb-4">No orders yet</h2>
            <p className="text-charcoal/70 mb-8">Start shopping to see your orders here</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order, index) => {
              const StatusIcon = statusIcons[order.status]
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="card"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold mb-1">
                        Order #{order.order_number}
                      </h3>
                      <p className="text-sm text-charcoal/70">
                        Placed on {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className={`flex items-center gap-2 ${statusColors[order.status]}`}>
                      <StatusIcon className="w-5 h-5" />
                      <span className="font-medium capitalize">{order.status}</span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <img
                          src={item.product_image || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=100&h=100&fit=crop'}
                          alt={item.product_name}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div>
                          <p className="font-medium text-sm">{item.product_name}</p>
                          <p className="text-xs text-charcoal/70">Qty: {item.quantity}</p>
                          <p className="text-sm font-bold">₹{item.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pencil-divider my-4"></div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-charcoal/70">Total Amount</p>
                      <p className="font-bold text-2xl text-primary">₹{order.total}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-charcoal/70">Payment</p>
                      <p className="font-medium capitalize">{order.payment_method}</p>
                      <span className={`badge ${order.payment_status === 'paid' ? 'badge-success' : 'badge-warning'} text-xs mt-1`}>
                        {order.payment_status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Orders