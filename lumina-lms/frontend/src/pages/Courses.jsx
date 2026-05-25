import React, { useState, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiFilter, FiX, FiGrid, FiList } from 'react-icons/fi';
import CourseCard from '@/components/courses/CourseCard';
import courseService from '@/services/course.service';
import toast from 'react-hot-toast';

const Courses = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    level: '',
    is_free: '',
    min_price: '',
    max_price: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const { ref, inView } = useInView();

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Get categories
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => courseService.getCategories(),
  });

  // Get courses with infinite scroll
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['courses', debouncedSearch, filters],
    queryFn: ({ pageParam = 1 }) => 
      courseService.getCourses({ 
        page: pageParam, 
        search: debouncedSearch,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== '')
        )
      }),
    getNextPageParam: (lastPage) => {
      if (lastPage.next) {
        const url = new URL(lastPage.next);
        return url.searchParams.get('page');
      }
      return undefined;
    },
  });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      level: '',
      is_free: '',
      min_price: '',
      max_price: '',
    });
    setSearchQuery('');
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '') || searchQuery !== '';

  const courses = data?.pages.flatMap(page => page.results) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 py-12">
      <div className="container mx-auto px-4">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl md:text-6xl font-display font-bold mb-4">
            <span className="text-gradient">Explore Courses</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Discover world-class courses taught by industry experts. Start learning today!
          </p>
          <div className="mt-6 flex items-center justify-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span>{data?.pages[0]?.count || 0} courses available</span>
            </div>
          </div>
        </motion.div>

        {/* Search & Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="card-glass p-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search Bar */}
              <div className="flex-1 relative">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search for courses, topics, or instructors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field pl-12 pr-12"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Filter Toggle */}
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowFilters(!showFilters)}
                  className={`btn-secondary flex items-center space-x-2 ${
                    showFilters ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-500' : ''
                  }`}
                >
                  <FiFilter />
                  <span>Filters</span>
                  {hasActiveFilters && (
                    <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">
                      {Object.values(filters).filter(v => v !== '').length}
                    </span>
                  )}
                </motion.button>

                {/* View Mode Toggle */}
                <div className="hidden md:flex bg-gray-200 dark:bg-gray-800 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded ${
                      viewMode === 'grid' 
                        ? 'bg-white dark:bg-gray-700 shadow' 
                        : 'text-gray-500'
                    }`}
                  >
                    <FiGrid />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded ${
                      viewMode === 'list' 
                        ? 'bg-white dark:bg-gray-700 shadow' 
                        : 'text-gray-500'
                    }`}
                  >
                    <FiList />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div className="mt-4 flex items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-500">Active filters:</span>
                {searchQuery && (
                  <FilterBadge label={`Search: ${searchQuery}`} onRemove={() => setSearchQuery('')} />
                )}
                {filters.category && (
                  <FilterBadge label={`Category: ${filters.category}`} onRemove={() => handleFilterChange('category', '')} />
                )}
                {filters.level && (
                  <FilterBadge label={`Level: ${filters.level}`} onRemove={() => handleFilterChange('level', '')} />
                )}
                {filters.is_free !== '' && (
                  <FilterBadge label={filters.is_free === 'true' ? 'Free only' : 'Paid only'} onRemove={() => handleFilterChange('is_free', '')} />
                )}
                <button
                  onClick={clearFilters}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="card-glass p-6 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Category Filter */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">Category</label>
                      <select
                        value={filters.category}
                        onChange={(e) => handleFilterChange('category', e.target.value)}
                        className="input-field"
                      >
                        <option value="">All Categories</option>
                        {categories?.results?.map((cat) => (
                          <option key={cat.id} value={cat.slug}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Level Filter */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">Level</label>
                      <select
                        value={filters.level}
                        onChange={(e) => handleFilterChange('level', e.target.value)}
                        className="input-field"
                      >
                        <option value="">All Levels</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                        <option value="all">All Levels</option>
                      </select>
                    </div>

                    {/* Price Filter */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">Price</label>
                      <select
                        value={filters.is_free}
                        onChange={(e) => handleFilterChange('is_free', e.target.value)}
                        className="input-field"
                      >
                        <option value="">All Courses</option>
                        <option value="true">Free Only</option>
                        <option value="false">Paid Only</option>
                      </select>
                    </div>

                    {/* Price Range */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">Price Range</label>
                      <div className="flex space-x-2">
                        <input
                          type="number"
                          placeholder="Min"
                          value={filters.min_price}
                          onChange={(e) => handleFilterChange('min_price', e.target.value)}
                          className="input-field text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Max"
                          value={filters.max_price}
                          onChange={(e) => handleFilterChange('max_price', e.target.value)}
                          className="input-field text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Course Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState onClear={clearFilters} />
        ) : (
          <>
            <div className={`grid gap-8 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {courses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.05, 0.3) }}
                >
                  <CourseCard course={course} viewMode={viewMode} />
                </motion.div>
              ))}
            </div>

            {/* Infinite Scroll Trigger */}
            <div ref={ref} className="mt-12 flex justify-center">
              {isFetchingNextPage && (
                <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                  <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span className="font-medium">Loading more courses...</span>
                </div>
              )}
              {!hasNextPage && courses.length > 0 && (
                <p className="text-gray-500 dark:text-gray-400">
                  You've reached the end! 🎉
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Helper Components
const FilterBadge = ({ label, onRemove }) => (
  <motion.div
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm"
  >
    <span>{label}</span>
    <button onClick={onRemove} className="hover:text-blue-800 dark:hover:text-blue-200">
      <FiX className="w-3 h-3" />
    </button>
  </motion.div>
);

const SkeletonCard = () => (
  <div className="card-glass p-6 animate-pulse">
    <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-xl mb-4"></div>
    <div className="space-y-3">
      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-full"></div>
      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-5/6"></div>
    </div>
  </div>
);

const EmptyState = ({ onClear }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center py-20"
  >
    <div className="text-8xl mb-6">🔍</div>
    <h3 className="text-3xl font-bold mb-3">No courses found</h3>
    <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
      We couldn't find any courses matching your criteria. Try adjusting your filters or search terms.
    </p>
    <button onClick={onClear} className="btn-primary">
      Clear all filters
    </button>
  </motion.div>
);

export default Courses;