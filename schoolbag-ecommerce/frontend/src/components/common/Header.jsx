import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, User, Menu, X, ShoppingCart, Search, Heart } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  
  const { isAuthenticated, user, logout } = useAuthStore()
  const { totalItems } = useCartStore()
  const navigate = useNavigate() // ✅ ONLY ONE DECLARATION

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm)}`)
      setSearchOpen(false)
      setSearchTerm('')
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      {/* Top Banner */}
      <div className="bg-primary text-white py-2 text-center text-sm font-medium">
        🎒 Free Shipping on Orders Over ₹500 | Use Code: SCHOOL2024
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <ShoppingBag className="w-8 h-8 text-primary group-hover:rotate-12 transition-transform duration-300" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-secondary rounded-full"></div>
            </div>
            <span className="font-display text-2xl font-bold text-charcoal">
              School<span className="text-primary">Bag</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <Link to="/" className="nav-link font-medium hover:text-primary transition-colors">
              Home
            </Link>
            <Link to="/products" className="nav-link font-medium hover:text-primary transition-colors">
              Products
            </Link>
            <Link to="/products?category=backpacks" className="nav-link font-medium hover:text-primary transition-colors">
              Backpacks
            </Link>
            <Link to="/products?category=lunch-bags" className="nav-link font-medium hover:text-primary transition-colors">
              Lunch Bags
            </Link>
            <Link to="/products?is_featured=true" className="nav-link font-medium hover:text-primary transition-colors">
              New Arrivals
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <button 
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 hover:bg-cream rounded-full transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist */}
            {isAuthenticated && (
              <Link to="/wishlist" className="p-2 hover:bg-cream rounded-full transition-colors relative">
                <Heart className="w-5 h-5" />
              </Link>
            )}

            {/* Cart */}
            <Link to="/cart" className="p-2 hover:bg-cream rounded-full transition-colors relative">
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="hidden lg:flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 hover:text-primary transition-colors">
                  <User className="w-5 h-5" />
                  <span className="font-medium">{user?.username}</span>
                </Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="btn btn-secondary text-sm py-2">
                    Admin
                  </Link>
                )}
                <button onClick={handleLogout} className="text-sm hover:text-primary transition-colors">
                  Logout
                </button>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-4">
                <Link to="/login" className="font-medium hover:text-primary transition-colors">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary text-sm py-2">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-cream rounded-full transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <form onSubmit={handleSearch} className="pb-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search for school bags, lunch boxes..."
                    className="input pr-12"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-primary hover:bg-primary/10 p-2 rounded-full transition-colors"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="lg:hidden overflow-hidden bg-cream"
          >
            <nav className="container mx-auto px-4 py-6 flex flex-col gap-4">


  <Link to="/" className="nav-link font-medium hover:text-primary transition-colors">
    Home
  </Link>
  <Link to="/products" className="nav-link font-medium hover:text-primary transition-colors">
    Products
  </Link>
  <Link to="/products?category=backpacks" className="nav-link font-medium hover:text-primary transition-colors">
    Backpacks
  </Link>
  <Link to="/products?category=lunch-bags" className="nav-link font-medium hover:text-primary transition-colors">
    Lunch Bags
  </Link>
  <Link to="/products?is_featured=true" className="nav-link font-medium hover:text-primary transition-colors">
    New Arrivals
  </Link>

              
              <div className="pencil-divider my-2"></div>
              
              {isAuthenticated ? (
                <>
                  <Link to="/profile" className="py-2 font-medium hover:text-primary transition-colors">
                    Profile
                  </Link>
                  <Link to="/orders" className="py-2 font-medium hover:text-primary transition-colors">
                    Orders
                  </Link>
                  {user?.role === 'admin' && (
                    <Link to="/admin" className="py-2 font-medium hover:text-primary transition-colors">
                      Admin Dashboard
                    </Link>
                  )}
                  <button onClick={handleLogout} className="py-2 font-medium text-left hover:text-primary transition-colors">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="py-2 font-medium hover:text-primary transition-colors">
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary">
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header