import { Link } from 'react-router-dom'
import { Star, ShoppingCart } from 'lucide-react'
import { motion } from 'framer-motion'

const ProductCard = ({ product }) => {
  return (
    <Link to={`/products/${product.slug}`} className="card group cursor-pointer h-full flex flex-col">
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
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="badge bg-charcoal text-white px-4 py-2">Out of Stock</span>
          </div>
        )}
      </div>
      
      <div className="flex-grow">
        <div className="mb-2">
          <span className="text-xs text-charcoal/50 uppercase tracking-wider">{product.category}</span>
        </div>
        <h3 className="font-display text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-1">
          {product.name}
        </h3>
        <p className="text-sm text-charcoal/70 mb-3 line-clamp-2">
          {product.description}
        </p>
      </div>
      
      <div className="flex items-center justify-between mt-auto">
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
          <span className="text-xs text-charcoal/50">({product.review_count})</span>
        </div>
      </div>
    </Link>
  )
}

export default ProductCard