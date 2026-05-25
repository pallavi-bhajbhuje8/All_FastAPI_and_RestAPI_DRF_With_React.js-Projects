import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import LoadingSpinner from '../components/common/LoadingSpinner'

const Cart = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { items, subtotal, totalItems, loading, fetchCart, updateCartItem, removeFromCart } = useCartStore()

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart()
    } else {
      navigate('/login')
    }
  }, [isAuthenticated, fetchCart, navigate])

  const handleQuantityChange = async (item, newQuantity) => {
    if (newQuantity < 1) return
    try {
      await updateCartItem(item.id, { quantity: newQuantity })
    } catch (error) {
      console.error('Failed to update quantity:', error)
    }
  }

  const handleRemove = async (itemId) => {
    try {
      await removeFromCart(itemId)
    } catch (error) {
      console.error('Failed to remove item:', error)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center py-20">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 text-charcoal/20 mx-auto mb-6" />
          <h2 className="font-display text-3xl font-bold mb-4">Your cart is empty</h2>
          <p className="text-charcoal/70 mb-8">Start shopping to add items to your cart</p>
          <Link to="/products" className="btn btn-primary">
            Shop Now
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        <h1 className="font-display text-5xl font-bold mb-8">
          Shopping <span className="text-gradient">Cart</span>
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card"
              >
                <div className="flex gap-4">
                  <img
                    src={item.product.images[0] || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200&h=200&fit=crop'}
                    alt={item.product.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                  
                  <div className="flex-grow">
                    <Link to={`/products/${item.product.slug}`}>
                      <h3 className="font-display text-xl font-bold mb-1 hover:text-primary transition-colors">
                        {item.product.name}
                      </h3>
                    </Link>
                    <p className="text-sm text-charcoal/70 mb-2">
                      {item.color && <span>Color: {item.color}</span>}
                      {item.size && <span className="ml-4">Size: {item.size}</span>}
                    </p>
                    <p className="font-bold text-primary text-xl">₹{item.product.price}</p>
                  </div>

                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuantityChange(item, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg border-2 border-gray-300 hover:border-primary transition-colors flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-bold w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg border-2 border-gray-300 hover:border-primary transition-colors flex items-center justify-center"
                        disabled={item.quantity >= item.product.stock}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Cart Summary */}
          <div>
            <div className="card sticky top-24">
              <h2 className="font-display text-2xl font-bold mb-6">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-charcoal/70">Subtotal ({totalItems} items)</span>
                  <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal/70">Shipping</span>
                  <span className="font-medium">{subtotal > 500 ? 'FREE' : '₹50'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal/70">Tax (18%)</span>
                  <span className="font-medium">₹{(subtotal * 0.18).toFixed(2)}</span>
                </div>
                
                <div className="pencil-divider my-4"></div>
                
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-primary">
                    ₹{(subtotal + (subtotal > 500 ? 0 : 50) + subtotal * 0.18).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="btn btn-primary w-full mb-4"
              >
                Proceed to Checkout
              </button>
              
              <Link to="/products" className="btn btn-outline w-full">
                Continue Shopping
              </Link>

              {subtotal < 500 && (
                <div className="mt-4 p-4 bg-secondary/10 rounded-lg text-sm">
                  <p className="font-medium text-secondary-dark">
                    Add ₹{(500 - subtotal).toFixed(2)} more to get FREE shipping!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart