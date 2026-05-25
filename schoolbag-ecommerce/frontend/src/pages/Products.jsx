import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Filter, SlidersHorizontal, X } from 'lucide-react'
import { productService } from '../services/products'
import ProductCard from '../components/products/ProductCard'
import ProductFilters from '../components/products/ProductFilters'
import LoadingSpinner from '../components/common/LoadingSpinner'

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const filters = {
    category: searchParams.get('category'),
    search: searchParams.get('search') || '',
    min_price: searchParams.get('min_price'),
    max_price: searchParams.get('max_price'),
    sort_by: searchParams.get('sort_by') || 'created_at',
    order: searchParams.get('order') || 'desc',
    is_featured: searchParams.get('is_featured'),
  }

  useEffect(() => {
    fetchProducts()
  }, [searchParams])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = {}
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params[key] = value
      })
      const data = await productService.getProducts(params)
      setProducts(data)
    } catch (error) {
      console.error('Failed to fetch products:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateFilters = (newFilters) => {
    const params = new URLSearchParams()
    Object.entries({ ...filters, ...newFilters }).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    setSearchParams(params)
  }

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-5xl font-bold mb-4">
            Our <span className="text-gradient">Products</span>
          </h1>
          <p className="text-xl text-charcoal/70">
            Discover the perfect school bag for every student
          </p>
        </div>

        {/* Active Category Badge - ADDED HERE */}
        {filters.category && (
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-lg">
              <span className="text-sm font-medium">
                Showing: <span className="text-primary font-bold capitalize">
                  {filters.category.replace(/-/g, ' ')}
                </span>
              </span>
              <button
                onClick={() => updateFilters({ category: null })}
                className="text-primary hover:text-primary-dark transition-colors"
                title="Clear category filter"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Active Search Badge */}
        {filters.search && (
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 bg-secondary/20 px-4 py-2 rounded-lg">
              <span className="text-sm font-medium">
                Search: <span className="text-secondary-dark font-bold">
                  "{filters.search}"
                </span>
              </span>
              <button
                onClick={() => updateFilters({ search: '' })}
                className="text-secondary-dark hover:text-secondary transition-colors"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Active Price Filter Badge */}
        {(filters.min_price || filters.max_price) && (
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 bg-accent/10 px-4 py-2 rounded-lg">
              <span className="text-sm font-medium">
                Price: <span className="text-accent font-bold">
                  {filters.min_price && `₹${filters.min_price}`}
                  {filters.min_price && filters.max_price && ' - '}
                  {filters.max_price && `₹${filters.max_price}`}
                  {!filters.min_price && filters.max_price && `Under ₹${filters.max_price}`}
                  {filters.min_price && !filters.max_price && `Above ₹${filters.min_price}`}
                </span>
              </span>
              <button
                onClick={() => updateFilters({ min_price: null, max_price: null })}
                className="text-accent hover:text-accent-dark transition-colors"
                title="Clear price filter"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Filters Toggle (Mobile) */}
        <div className="lg:hidden mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn btn-outline w-full"
          >
            <Filter className="w-5 h-5 mr-2" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className={`lg:block ${showFilters ? 'block' : 'hidden'}`}>
            <ProductFilters filters={filters} onFilterChange={updateFilters} />
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {/* Sort Options */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-charcoal/70">
                <span className="font-bold text-charcoal">{products.length}</span> {products.length === 1 ? 'product' : 'products'} found
              </p>
              <div className="flex items-center gap-4">
                <SlidersHorizontal className="w-5 h-5 text-charcoal/50" />
                <select
                  value={`${filters.sort_by}-${filters.order}`}
                  onChange={(e) => {
                    const [sort_by, order] = e.target.value.split('-')
                    updateFilters({ sort_by, order })
                  }}
                  className="input py-2"
                >
                  <option value="created_at-desc">Newest First</option>
                  <option value="created_at-asc">Oldest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                  <option value="rating-desc">Highest Rated</option>
                </select>
              </div>
            </div>

            {/* Products */}
            {loading ? (
              <LoadingSpinner />
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="mb-6">
                  <div className="w-24 h-24 bg-charcoal/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Filter className="w-12 h-12 text-charcoal/30" />
                  </div>
                  <p className="text-xl font-medium text-charcoal mb-2">No products found</p>
                  <p className="text-charcoal/70 mb-6">Try adjusting your filters or search terms</p>
                </div>
                <button
                  onClick={() => setSearchParams({})}
                  className="btn btn-primary"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Products