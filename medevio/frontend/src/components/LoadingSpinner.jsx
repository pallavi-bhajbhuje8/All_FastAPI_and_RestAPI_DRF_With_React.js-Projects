import React from 'react';

function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`${sizes[size]} ${className}`}>
      <div className="w-full h-full border-2 border-surface-border border-t-brand-500 rounded-full animate-spin"></div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <LoadingSpinner size="lg" className="mx-auto mb-4" />
        <p className="text-secondary text-sm">Loading...</p>
      </div>
    </div>
  );
}

export default LoadingSpinner;