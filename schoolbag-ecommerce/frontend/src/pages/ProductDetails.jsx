import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, ShoppingCart, Heart, Truck, Shield, Package } from 'lucide-react'
import { productService } from '../services/products'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import LoadingSpinner from '../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const ProductDetails = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { addToCart } = useCartStore()
  
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    fetchProduct()
  }, [slug])

  const fetchProduct = async () => {
    try {
      const data = await productService.getProductBySlug(slug)
      setProduct(data)
      if (data.colors?.length) setSelectedColor(data.colors[0])
      if (data.sizes?.length) setSelectedSize(data.sizes[0])
    } catch (error) {
      console.error('Failed to fetch product:', error)
      navigate('/products')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart')
      navigate('/login')
      return
    }

    try {
      await addToCart({
        product_id: product.id,
        quantity,
        color: selectedColor,
        size: selectedSize,
      })
    } catch (error) {
      console.error('Failed to add to cart:', error)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />
  if (!product) return null

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            {/* Main Image */}
            <div className="card mb-4 overflow-hidden">
              <motion.img
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                src={
                  product.images[selectedImage] || 
                  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop'
                }
                alt={product.name}
                className="w-full h-[500px] object-cover rounded-xl"
              />
            </div>
            {/* Thumbnail Gallery */}
            {product.images?.length > 1 && (
              <div className="grid grid-cols-5 gap-3">
                {product.images.map((image, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedImage(index)}
                    className={`relative border-2 rounded-lg overflow-hidden transition-all ${
                      selectedImage === index 
                        ? 'border-primary ring-2 ring-primary ring-offset-2' 
                        : 'border-gray-200 hover:border-primary/50'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-20 object-cover"
                    />
                    {selectedImage === index && (
                      <div className="absolute inset-0 bg-primary/10"></div>
                    )}
                  </motion.button>
                ))}
              </div>
            )}

            {/* Image Counter */}
            {product.images?.length > 1 && (
              <div className="text-center mt-3">
                <span className="text-sm text-charcoal/70">
                  {selectedImage + 1} / {product.images.length}
                </span>
              </div>
            )}
          </div>


          {/* Details */}
          <div>
            <div className="mb-4">
              <span className="badge badge-secondary">{product.category}</span>
            </div>
            
            <h1 className="font-display text-4xl font-bold mb-4">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(product.average_rating)
                        ? 'fill-secondary text-secondary'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-charcoal/70">
                ({product.review_count} reviews)
              </span>
            </div>

            <div className="flex items-baseline gap-4 mb-6">
              <span className="font-display text-4xl font-bold text-primary">
                ₹{product.price}
              </span>
              {product.original_price && (
                <>
                  <span className="text-xl text-charcoal/50 line-through">
                    ₹{product.original_price}
                  </span>
                  <span className="badge badge-primary">
                    {Math.round((1 - product.price / product.original_price) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="text-charcoal/70 mb-6 leading-relaxed">
              {product.description}
            </p>

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mb-6">
                <label className="block font-medium mb-3">Color</label>
                <div className="flex gap-3">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-lg border-2 transition-all ${
                        selectedColor === color
                          ? 'border-primary bg-primary/10'
                          : 'border-gray-300 hover:border-primary/50'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <label className="block font-medium mb-3">Size</label>
                <div className="flex gap-3">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-lg border-2 transition-all ${
                        selectedSize === size
                          ? 'border-primary bg-primary/10'
                          : 'border-gray-300 hover:border-primary/50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-6">
              <label className="block font-medium mb-3">Quantity</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-primary transition-colors"
                >
                  -
                </button>
                <span className="font-bold text-xl w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-primary transition-colors"
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
                <span className="text-sm text-charcoal/70">
                  {product.stock} available
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="btn btn-primary flex-1"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button className="btn btn-outline">
                <Heart className="w-5 h-5" />
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 p-6 bg-white rounded-xl">
              <div className="text-center">
                <Truck className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium">Free Delivery</p>
              </div>
              <div className="text-center">
                <Shield className="w-8 h-8 text-secondary-dark mx-auto mb-2" />
                <p className="text-sm font-medium">1 Year Warranty</p>
              </div>
              <div className="text-center">
                <Package className="w-8 h-8 text-accent mx-auto mb-2" />
                <p className="text-sm font-medium">Easy Returns</p>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <div className="card">
            <h2 className="font-display text-2xl font-bold mb-4">Product Details</h2>
            {product.features?.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bold mb-2">Features:</h3>
                <ul className="list-disc list-inside space-y-1">
                  {product.features.map((feature, index) => (
                    <li key={index} className="text-charcoal/70">{feature}</li>
                  ))}
                </ul>
              </div>
            )}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div>
                <h3 className="font-bold mb-2">Specifications:</h3>
                <dl className="grid grid-cols-2 gap-2">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex gap-2">
                      <dt className="font-medium">{key}:</dt>
                      <dd className="text-charcoal/70">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetails