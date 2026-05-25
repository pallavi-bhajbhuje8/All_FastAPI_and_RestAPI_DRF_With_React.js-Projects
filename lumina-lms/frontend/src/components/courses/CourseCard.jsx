import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FiStar, 
  FiUsers, 
  FiClock, 
  FiHeart, 
  FiPlay, 
  FiTrendingUp,
  FiShoppingCart,
  FiBookOpen
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const CourseCard = ({ course, viewMode = 'grid' }) => {
  const navigate = useNavigate();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Handle Add to Cart
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsAddingToCart(true);
    
    // Simulate API call
    setTimeout(() => {
      toast.success(
        <div className="flex items-center gap-2">
          <FiShoppingCart className="text-green-500" />
          <span><strong>{course.title}</strong> added to cart!</span>
        </div>,
        {
          duration: 3000,
          position: 'top-center',
        }
      );
      setIsAddingToCart(false);
    }, 500);
  };

  // Handle Wishlist
  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsWishlisted(!isWishlisted);
    
    toast.success(
      <div className="flex items-center gap-2">
        <FiHeart className={isWishlisted ? 'text-gray-500' : 'text-red-500 fill-red-500'} />
        <span>
          {isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!'}
        </span>
      </div>,
      {
        duration: 2000,
        position: 'top-center',
      }
    );
  };

  // Handle Enroll (Free courses or navigate to cart)
  const handleEnroll = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (course.is_free) {
      toast.success(
        <div className="flex items-center gap-2">
          <FiBookOpen className="text-green-500" />
          <span>Successfully enrolled in <strong>{course.title}</strong>!</span>
        </div>,
        {
          duration: 3000,
          position: 'top-center',
        }
      );
      setTimeout(() => {
        navigate(`/learn/${course.slug}`);
      }, 1000);
    } else {
      handleAddToCart(e);
    }
  };

  // Format duration
  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  if (viewMode === 'list') {
    return <CourseListView course={course} />;
  }

  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
      className="group relative bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-800"
    >
      {/* Image Container */}
      <Link to={`/courses/${course.slug}`} className="block relative overflow-hidden">
        <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-500">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              loading="lazy"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white text-5xl">
              📚
            </div>
          )}
          
          {/* Overlay on Hover */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0 }}
              whileHover={{ scale: 1 }}
              className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl"
            >
              <FiPlay className="w-8 h-8 text-blue-600 ml-1" />
            </motion.div>
          </div>

          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {course.is_free && (
              <span className="px-3 py-1 bg-emerald-500 text-white rounded-full text-xs font-bold shadow-lg">
                FREE
              </span>
            )}
            {course.bestseller && (
              <span className="px-3 py-1 bg-amber-500 text-white rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                <FiTrendingUp className="w-3 h-3" />
                Bestseller
              </span>
            )}
            {course.featured && !course.bestseller && (
              <span className="px-3 py-1 bg-purple-500 text-white rounded-full text-xs font-bold shadow-lg">
                Featured
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleWishlist}
            className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
          >
            <FiHeart
              className={`w-5 h-5 transition-colors ${
                isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-700'
              }`}
            />
          </motion.button>
        </div>
      </Link>

      {/* Content */}
      <div className="p-6">
        {/* Category & Level */}
        <div className="flex items-center justify-between mb-3">
          <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold">
            {course.category_name}
          </span>
          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded text-xs font-medium capitalize">
            {course.level}
          </span>
        </div>

        {/* Title */}
        <Link to={`/courses/${course.slug}`}>
          <h3 className="text-xl font-bold mb-2 line-clamp-2 text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {course.title}
          </h3>
        </Link>

        {/* Subtitle */}
        {course.subtitle && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
            {course.subtitle}
          </p>
        )}

        {/* Instructor */}
        <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
          by <span className="font-semibold text-gray-700 dark:text-gray-300">{course.instructor_name}</span>
        </p>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-1">
            <FiStar className="text-amber-500 fill-amber-500 w-4 h-4" />
            <span className="font-semibold text-gray-900 dark:text-white">
              {course.average_rating}
            </span>
            <span className="text-xs">({course.total_reviews})</span>
          </div>
          <div className="flex items-center gap-1">
            <FiUsers className="w-4 h-4" />
            <span>{course.total_students?.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <FiClock className="w-4 h-4" />
            <span>{formatDuration(course.total_duration)}</span>
          </div>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between">
          <div>
            {course.is_free ? (
              <span className="text-2xl font-bold text-emerald-600">Free</span>
            ) : course.discount_price ? (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  ${course.discount_price}
                </span>
                <span className="text-sm text-gray-500 line-through">
                  ${course.price}
                </span>
              </div>
            ) : (
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                ${course.price}
              </span>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleEnroll}
            disabled={isAddingToCart}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isAddingToCart ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Adding...
              </>
            ) : (
              <>
                {course.is_free ? (
                  <>
                    <FiBookOpen className="w-4 h-4" />
                    Enroll Free
                  </>
                ) : (
                  <>
                    <FiShoppingCart className="w-4 h-4" />
                    Add to Cart
                  </>
                )}
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

// List View Component
const CourseListView = ({ course }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-6 bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all p-6 border border-gray-100 dark:border-gray-800"
    >
      {/* Thumbnail */}
      <Link to={`/courses/${course.slug}`} className="flex-shrink-0">
        <div className="w-64 h-40 rounded-xl overflow-hidden">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-4xl">
              📚
            </div>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="flex-1">
        <Link to={`/courses/${course.slug}`}>
          <h3 className="text-2xl font-bold mb-2 hover:text-blue-600 transition-colors">
            {course.title}
          </h3>
        </Link>
        <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
          {course.subtitle}
        </p>
        
        {/* Stats */}
        <div className="flex items-center gap-6 mb-4">
          <div className="flex items-center gap-1">
            <FiStar className="text-amber-500 fill-amber-500" />
            <span className="font-semibold">{course.average_rating}</span>
            <span className="text-sm text-gray-500">({course.total_reviews})</span>
          </div>
          <div className="flex items-center gap-1 text-gray-600">
            <FiUsers />
            <span>{course.total_students?.toLocaleString()} students</span>
          </div>
          <div className="flex items-center gap-1 text-gray-600">
            <FiClock />
            <span>{Math.floor(course.total_duration / 60)}h total</span>
          </div>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div>
            {course.is_free ? (
              <span className="text-2xl font-bold text-emerald-600">Free</span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">
                  ${course.discount_price || course.price}
                </span>
                {course.discount_price && (
                  <span className="text-gray-500 line-through">
                    ${course.price}
                  </span>
                )}
              </div>
            )}
          </div>
          <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            {course.is_free ? 'Enroll Free' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default CourseCard;