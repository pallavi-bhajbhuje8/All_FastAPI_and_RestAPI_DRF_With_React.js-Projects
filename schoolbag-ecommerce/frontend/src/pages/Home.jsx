import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Star, Truck, Shield, HeadphonesIcon } from 'lucide-react'
import { productService } from '../services/products'
import LoadingSpinner from '../components/common/LoadingSpinner'

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const products = await productService.getProducts({ is_featured: true, limit: 4 })
        setFeaturedProducts(products)
      } catch (error) {
        console.error('Failed to fetch featured products:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  return (
    <div className="paper-texture">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-accent-light via-cream to-secondary-light overflow-hidden">
        <div className="absolute inset-0 notebook-lines opacity-10"></div>
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block mb-4">
                <span className="badge badge-secondary text-sm font-bold">New Collection 2024</span>
              </div>
              <h1 className="font-display text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                Carry Your
                <span className="text-gradient block">Dreams Daily</span>
              </h1>
              <p className="text-xl text-charcoal/70 mb-8 leading-relaxed">
                Premium school bags designed for comfort, durability, and style. 
                Make every school day an adventure!
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/products" className="btn btn-primary text-lg">
                  Shop Now
                  <ArrowRight className="w-5 h-5 ml-2 inline" />
                </Link>
                <Link to="/products?is_featured=true" className="btn btn-outline text-lg">
                  View Collection
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10">
                <img
                  src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop"
                  alt="School Bag"
                  className="w-full rounded-3xl shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500"
                />
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary rounded-full opacity-20 animate-bounce-slow"></div>
              <div className="absolute -bottom-6 -left-6 w-40 h-40 bg-secondary rounded-full opacity-20"></div>
            </motion.div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#FFF8E7"/>
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-cream">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-display font-bold text-lg mb-2">Free Shipping</h3>
              <p className="text-sm text-charcoal/70">On orders over ₹500</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-secondary-dark" />
              </div>
              <h3 className="font-display font-bold text-lg mb-2">Quality Guarantee</h3>
              <p className="text-sm text-charcoal/70">1 year warranty</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-display font-bold text-lg mb-2">Premium Quality</h3>
              <p className="text-sm text-charcoal/70">Durable materials</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <HeadphonesIcon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-display font-bold text-lg mb-2">24/7 Support</h3>
              <p className="text-sm text-charcoal/70">Always here to help</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-5xl font-bold mb-4">
              Featured <span className="text-gradient">Collection</span>
            </h2>
            <p className="text-xl text-charcoal/70 max-w-2xl mx-auto">
              Handpicked selection of our most popular school bags
            </p>
          </motion.div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={`/products/${product.slug}`} className="card group cursor-pointer h-full">
                    <div className="relative overflow-hidden rounded-xl mb-4">
                      <img
                        src={product.images[0] || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop'}
                        alt={product.name}
                        className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {product.original_price && (
                        <div className="absolute top-4 right-4">
                          <span className="badge badge-primary">
                            {Math.round((1 - product.price / product.original_price) * 100)}% OFF
                          </span>
                        </div>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-sm text-charcoal/70 mb-3 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold text-2xl text-primary">₹{product.price}</span>
                        {product.original_price && (
                          <span className="text-sm text-charcoal/50 line-through">
                            ₹{product.original_price}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-secondary text-secondary" />
                        <span className="font-medium">{product.average_rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link to="/products" className="btn btn-primary text-lg">
              View All Products
              <ArrowRight className="w-5 h-5 ml-2 inline" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-accent text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 border-4 border-white rounded-full"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 border-4 border-white rounded-full"></div>
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-5xl font-bold mb-6">
              Ready for the New School Year?
            </h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Get 20% off on your first order with code SCHOOL2024
            </p>
            <Link to="/register" className="btn bg-white text-primary hover:bg-cream text-lg">
              Sign Up Now
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default Home