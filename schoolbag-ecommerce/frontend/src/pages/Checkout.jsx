import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CreditCard, Smartphone } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { orderService } from '../services/orders'
import Input from '../components/common/Input'
import Button from '../components/common/Button'
import toast from 'react-hot-toast'

const Checkout = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { items, subtotal, clearCart } = useCartStore()
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    shipping_name: user?.full_name || '',
    shipping_email: user?.email || '',
    shipping_phone: user?.phone || '',
    shipping_address: user?.address || '',
    shipping_city: user?.city || '',
    shipping_state: user?.state || '',
    shipping_zip_code: user?.zip_code || '',
    shipping_country: user?.country || 'India',
    payment_method: 'cod',
    notes: '',
  })

  const shippingCost = subtotal > 500 ? 0 : 50
  const tax = subtotal * 0.18
  const total = subtotal + shippingCost + tax

  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart')
    }
  }, [items, navigate])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const order = await orderService.createOrder(formData)
      await clearCart()
      toast.success('Order placed successfully!')
      navigate(`/orders`)
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        <h1 className="font-display text-5xl font-bold mb-8">
          <span className="text-gradient">Checkout</span>
        </h1>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Information */}
              <div className="card">
                <h2 className="font-display text-2xl font-bold mb-6">Shipping Information</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    name="shipping_name"
                    value={formData.shipping_name}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Email"
                    type="email"
                    name="shipping_email"
                    value={formData.shipping_email}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Phone"
                    type="tel"
                    name="shipping_phone"
                    value={formData.shipping_phone}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Country"
                    name="shipping_country"
                    value={formData.shipping_country}
                    onChange={handleChange}
                    required
                  />
                  <div className="md:col-span-2">
                    <Input
                      label="Address"
                      name="shipping_address"
                      value={formData.shipping_address}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <Input
                    label="City"
                    name="shipping_city"
                    value={formData.shipping_city}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="State"
                    name="shipping_state"
                    value={formData.shipping_state}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="ZIP Code"
                    name="shipping_zip_code"
                    value={formData.shipping_zip_code}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="card">
                <h2 className="font-display text-2xl font-bold mb-6">Payment Method</h2>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:border-primary transition-colors">
                    <input
                      type="radio"
                      name="payment_method"
                      value="cod"
                      checked={formData.payment_method === 'cod'}
                      onChange={handleChange}
                      className="w-5 h-5"
                    />
                    <Smartphone className="w-6 h-6 text-primary" />
                    <div>
                      <p className="font-bold">Cash on Delivery</p>
                      <p className="text-sm text-charcoal/70">Pay when you receive</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:border-primary transition-colors opacity-50">
                    <input
                      type="radio"
                      name="payment_method"
                      value="stripe"
                      checked={formData.payment_method === 'stripe'}
                      onChange={handleChange}
                      className="w-5 h-5"
                      disabled
                    />
                    <CreditCard className="w-6 h-6 text-accent" />
                    <div>
                      <p className="font-bold">Credit/Debit Card</p>
                      <p className="text-sm text-charcoal/70">Coming soon</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Order Notes */}
              <div className="card">
                <h2 className="font-display text-2xl font-bold mb-4">Order Notes (Optional)</h2>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Any special instructions for delivery..."
                  className="input min-h-[100px]"
                />
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div className="card sticky top-24">
                <h2 className="font-display text-2xl font-bold mb-6">Order Summary</h2>
                
                <div className="space-y-3 mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-grow">
                        <p className="font-medium text-sm">{item.product.name}</p>
                        <p className="text-xs text-charcoal/70">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold">₹{item.product.price * item.quantity}</p>
                    </div>
                  ))}
                </div>

                <div className="pencil-divider my-4"></div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-charcoal/70">Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-charcoal/70">Shipping</span>
                    <span>{shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-charcoal/70">Tax (18%)</span>
                    <span>₹{tax.toFixed(2)}</span>
                  </div>
                </div>

                <div className="pencil-divider my-4"></div>

                <div className="flex justify-between text-xl font-bold mb-6">
                  <span>Total</span>
                  <span className="text-primary">₹{total.toFixed(2)}</span>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  loading={loading}
                >
                  Place Order
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Checkout