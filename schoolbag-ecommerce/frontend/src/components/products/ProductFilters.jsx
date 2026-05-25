import { useState } from 'react'
import { X } from 'lucide-react'

const categories = [
  { value: 'backpacks', label: 'Backpacks' },
  { value: 'lunch-bags', label: 'Lunch Bags' },
  { value: 'pencil-cases', label: 'Pencil Cases' },
  { value: 'water-bottles', label: 'Water Bottles' },
  { value: 'school-supplies', label: 'School Supplies' }
]

const ProductFilters = ({ filters, onFilterChange }) => {
  const [priceRange, setPriceRange] = useState({
    min: filters.min_price || '',
    max: filters.max_price || ''
  })

  const handlePriceChange = () => {
    onFilterChange({
      min_price: priceRange.min || null,
      max_price: priceRange.max || null
    })
  }

  const clearFilters = () => {
    setPriceRange({ min: '', max: '' })
    onFilterChange({
      category: null,
      min_price: null,
      max_price: null,
      search: ''
    })
  }

  return (
    <div className="card sticky top-24">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-xl font-bold">Filters</h3>
        <button
          onClick={clearFilters}
          className="text-sm text-primary hover:underline flex items-center gap-1"
        >
          <X className="w-4 h-4" />
          Clear All
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <label className="block font-medium mb-2">Search</label>
        <input
          type="text"
          placeholder="Search products..."
          value={filters.search}
          onChange={(e) => onFilterChange({ search: e.target.value })}
          className="input"
        />
      </div>

      <div className="pencil-divider my-6"></div>

      {/* Categories */}
      <div className="mb-6">
        <label className="block font-medium mb-3">Category</label>
        <div className="space-y-2">
          <button
            onClick={() => onFilterChange({ category: null })}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
              !filters.category
                ? 'bg-primary text-white'
                : 'hover:bg-cream'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => onFilterChange({ category: cat.value })}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                filters.category === cat.value
                  ? 'bg-primary text-white'
                  : 'hover:bg-cream'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pencil-divider my-6"></div>

      {/* Price Range */}
      <div className="mb-6">
        <label className="block font-medium mb-3">Price Range</label>
        <div className="flex gap-2 mb-2">
          <input
            type="number"
            placeholder="Min"
            value={priceRange.min}
            onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
            className="input flex-1"
          />
          <span className="self-center">-</span>
          <input
            type="number"
            placeholder="Max"
            value={priceRange.max}
            onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
            className="input flex-1"
          />
        </div>
        <button
          onClick={handlePriceChange}
          className="btn btn-outline w-full text-sm"
        >
          Apply
        </button>
      </div>

      {/* Quick Price Filters */}
      <div className="mb-6">
        <label className="block font-medium mb-3">Quick Price</label>
        <div className="space-y-2">
          <button
            onClick={() => onFilterChange({ min_price: null, max_price: 500 })}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-cream text-sm"
          >
            Under ₹500
          </button>
          <button
            onClick={() => onFilterChange({ min_price: 500, max_price: 1000 })}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-cream text-sm"
          >
            ₹500 - ₹1000
          </button>
          <button
            onClick={() => onFilterChange({ min_price: 1000, max_price: null })}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-cream text-sm"
          >
            Above ₹1000
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductFilters