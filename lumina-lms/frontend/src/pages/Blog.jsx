import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import { FiClock, FiUser, FiCalendar, FiTrendingUp, FiSearch, FiX, FiTag } from 'react-icons/fi';
import api from '@/services/api';
import { formatDistanceToNow } from 'date-fns';

const Blog = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const { ref, inView } = useInView();

  const categories = [
    { id: 'all', name: 'All Posts', icon: '📚', color: 'from-blue-500 to-purple-500' },
    { id: 'Technology', name: 'Technology', icon: '💻', color: 'from-blue-500 to-cyan-500' },
    { id: 'Design', name: 'Design', icon: '🎨', color: 'from-pink-500 to-purple-500' },
    { id: 'Business', name: 'Business', icon: '💼', color: 'from-emerald-500 to-teal-500' },
    { id: 'Education', name: 'Education', icon: '🎓', color: 'from-amber-500 to-orange-500' },
    { id: 'Marketing', name: 'Marketing', icon: '📢', color: 'from-red-500 to-pink-500' },
  ];

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ['blog-posts', selectedCategory, searchQuery],
    queryFn: async ({ pageParam = 1 }) => {
      const params = {
        page: pageParam,
        ...(selectedCategory !== 'all' && { category: selectedCategory }),
        ...(searchQuery && { search: searchQuery }),
      };
      const response = await api.get('/blog/posts/', { params });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.next) {
        const url = new URL(lastPage.next);
        return url.searchParams.get('page');
      }
      return undefined;
    },
  });

  React.useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const posts = data?.pages.flatMap(page => page.results) || [];
  const totalPosts = data?.pages[0]?.count || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50/30 to-pink-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 py-12">
      <div className="container mx-auto px-4">
        {/* Header with Search */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl md:text-6xl font-display font-bold mb-4">
            <span className="text-gradient">Blog & Insights</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8">
            Discover the latest trends, tips, and stories from our community
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-12 py-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm focus:outline-none focus:border-blue-500 transition-colors text-lg"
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
            {searchQuery && (
              <p className="text-sm text-gray-500 mt-2">
                Found {totalPosts} article{totalPosts !== 1 ? 's' : ''} matching "{searchQuery}"
              </p>
            )}
          </div>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <motion.button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`px-6 py-3 rounded-2xl font-semibold transition-all shadow-lg ${
                  selectedCategory === category.id
                    ? `bg-gradient-to-r ${category.color} text-white scale-105`
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-xl'
                }`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.name}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Featured Posts */}
        {selectedCategory === 'all' && !searchQuery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-16"
          >
            <h2 className="text-3xl font-bold mb-8 flex items-center">
              <FiTrendingUp className="mr-2 text-blue-500" />
              Featured Articles
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              {posts.filter(p => p.featured).slice(0, 2).map((post, index) => (
                <FeaturedPostCard key={post.id} post={post} index={index} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Blog Posts Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <EmptyState query={searchQuery} onClear={() => setSearchQuery('')} />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, index) => (
                <BlogPostCard key={post.id} post={post} index={index} />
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
                  <span className="font-medium">Loading more articles...</span>
                </div>
              )}
              {!hasNextPage && posts.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <p className="text-gray-500 dark:text-gray-400 mb-2">
                    You've reached the end! 🎉
                  </p>
                  <p className="text-sm text-gray-400">
                    {totalPosts} article{totalPosts !== 1 ? 's' : ''} total
                  </p>
                </motion.div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Featured Post Card Component
const FeaturedPostCard = ({ post, index }) => (
  <motion.article
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    className="relative group overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-purple-500 p-1"
  >
    <div className="bg-white dark:bg-gray-900 rounded-[22px] p-8 h-full">
      <div className="flex items-center space-x-2 mb-4">
        <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full text-xs font-bold flex items-center space-x-1">
          <FiTrendingUp className="w-3 h-3" />
          <span>Featured</span>
        </span>
        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold">
          {post.category}
        </span>
      </div>

      <h3 className="text-2xl font-bold mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        {post.title}
      </h3>

      <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
        {post.excerpt}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {post.tags?.slice(0, 3).map((tag) => (
          <span key={tag} className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center space-x-1">
            <FiTag className="w-3 h-3" />
            <span>{tag}</span>
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <FiClock className="w-4 h-4" />
            <span>{post.read_time} min</span>
          </div>
          <div className="flex items-center space-x-1">
            <FiUser className="w-4 h-4" />
            <span>{post.author_name}</span>
          </div>
        </div>
        <div className="flex items-center text-xs">
          <FiCalendar className="w-3 h-3 mr-1" />
          {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
        </div>
      </div>
    </div>
  </motion.article>
);

// Regular Post Card Component
const BlogPostCard = ({ post, index }) => (
  <motion.article
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: Math.min(index * 0.05, 0.3) }}
    className="card-glass overflow-hidden hover-lift group cursor-pointer"
  >
    {/* Category Badge */}
    <div className="p-6 pb-4">
      <div className="flex items-center justify-between mb-3">
        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold">
          {post.category}
        </span>
        {post.featured && (
          <span className="text-amber-500">⭐</span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-xl font-bold mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
        {post.title}
      </h3>

      {/* Excerpt */}
      <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3 text-sm">
        {post.excerpt}
      </p>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-gray-600 dark:text-gray-400">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Meta Info */}
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <FiClock className="w-3 h-3" />
            <span>{post.read_time} min</span>
          </div>
          <div className="flex items-center space-x-1">
            <FiUser className="w-3 h-3" />
            <span>{post.author_name}</span>
          </div>
        </div>
        <div className="flex items-center">
          👁️ {post.views}
        </div>
      </div>

      {/* Date */}
      <div className="mt-2 flex items-center text-xs text-gray-400">
        <FiCalendar className="w-3 h-3 mr-1" />
        {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
      </div>
    </div>
  </motion.article>
);

// Skeleton Loader
const SkeletonCard = () => (
  <div className="card-glass p-6 animate-pulse">
    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-20 mb-4"></div>
    <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded mb-3"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded mb-2"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4 mb-4"></div>
    <div className="flex gap-2 mb-4">
      <div className="h-6 w-16 bg-gray-200 dark:bg-gray-800 rounded"></div>
      <div className="h-6 w-16 bg-gray-200 dark:bg-gray-800 rounded"></div>
    </div>
    <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded"></div>
  </div>
);

// Empty State
const EmptyState = ({ query, onClear }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center py-20"
  >
    <div className="text-8xl mb-6">🔍</div>
    <h3 className="text-3xl font-bold mb-3">No articles found</h3>
    <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
      {query 
        ? `We couldn't find any articles matching "${query}"`
        : "No articles available in this category"}
    </p>
    {query && (
      <button onClick={onClear} className="btn-primary">
        Clear Search
      </button>
    )}
  </motion.div>
);

export default Blog;