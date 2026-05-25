import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Eye, ChevronDown } from 'lucide-react'
import { adminService } from '../../services/admin'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    fetchOrders()
  }, [filterStatus])

  const fetchOrders = async () => {
    try {
      const params = filterStatus !== 'all' ? { status: filterStatus } : {}
      const data = await adminService.getAllOrders(params)
      setOrders(data)
    } catch (error) {
      toast.error('Failed to fetch orders')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await adminService.updateOrderStatus(orderId, { status: newStatus })
      toast.success('Order status updated!')
      fetchOrders()
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const filteredOrders = orders.filter(order =>
    order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.shipping_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        <h1 className="font-display text-5xl font-bold mb-8">
          Manage <span className="text-gradient">Orders</span>
        </h1>

        {/* Filters */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <Input
            placeholder="Search by order number or customer..."
            icon={Search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Orders Table */}
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left p-4">Order #</th>
                <th className="text-left p-4">Customer</th>
                <th className="text-left p-4">Date</th>
                <th className="text-left p-4">Items</th>
                <th className="text-left p-4">Total</th>
                <th className="text-left p-4">Payment</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-4 font-medium">{order.order_number}</td>
                  <td className="p-4">
                    <div>
                      <div className="font-medium">{order.shipping_name}</div>
                      <div className="text-sm text-charcoal/70">{order.shipping_email}</div>
                    </div>
                  </td>
                  <td className="p-4 text-sm">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">{order.items?.length || 0}</td>
                  <td className="p-4 font-bold">₹{order.total}</td>
                  <td className="p-4">
                    <div className="text-sm">
                      <div className="capitalize">{order.payment_method}</div>
                      <span className={`badge text-xs ${
                        order.payment_status === 'paid' ? 'badge-success' : 'badge-warning'
                      }`}>
                        {order.payment_status}
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                      className="input py-1 text-sm"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => {
                        setSelectedOrder(order)
                        setShowDetails(true)
                      }}
                      className="p-2 hover:bg-blue-50 rounded text-blue-600"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Order Details Modal */}
        {showDetails && selectedOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold">
                    Order Details - {selectedOrder.order_number}
                  </h2>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="text-2xl hover:bg-gray-100 rounded-full w-8 h-8"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Customer Info */}
                <div>
                  <h3 className="font-bold mb-3">Customer Information</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-charcoal/70">Name</p>
                      <p className="font-medium">{selectedOrder.shipping_name}</p>
                    </div>
                    <div>
                      <p className="text-charcoal/70">Email</p>
                      <p className="font-medium">{selectedOrder.shipping_email}</p>
                    </div>
                    <div>
                      <p className="text-charcoal/70">Phone</p>
                      <p className="font-medium">{selectedOrder.shipping_phone}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-charcoal/70">Address</p>
                      <p className="font-medium">
                        {selectedOrder.shipping_address}, {selectedOrder.shipping_city},<br />
                        {selectedOrder.shipping_state} - {selectedOrder.shipping_zip_code}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pencil-divider"></div>

                {/* Order Items */}
                <div>
                  <h3 className="font-bold mb-3">Order Items</h3>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item) => (
                      <div key={item.id} className="flex gap-4 p-3 bg-gray-50 rounded-lg">
                        <img
                          src={item.product_image || 'https://via.placeholder.com/80'}
                          alt={item.product_name}
                          className="w-20 h-20 object-cover rounded"
                        />
                        <div className="flex-grow">
                          <p className="font-medium">{item.product_name}</p>
                          <p className="text-sm text-charcoal/70">
                            Qty: {item.quantity} × ₹{item.price}
                          </p>
                        </div>
                        <p className="font-bold">₹{item.price * item.quantity}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pencil-divider"></div>

                {/* Order Summary */}
                <div>
                  <h3 className="font-bold mb-3">Order Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>₹{selectedOrder.subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>₹{selectedOrder.shipping_cost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span>₹{selectedOrder.tax}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold pt-2 border-t-2">
                      <span>Total</span>
                      <span className="text-primary">₹{selectedOrder.total}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminOrders