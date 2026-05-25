import React from 'react';
import { cn } from '@utils/helpers';

const Badge = ({ children, variant = 'primary', className }) => {
  const variants = {
    primary: 'badge-primary',
    warning: 'badge-warning',
    danger: 'badge-danger',
    success: 'badge-success',
    purple: 'badge-purple',
    pink: 'badge-pink',
  };

  return (
    <span className={cn(variants[variant], className)}>
      {children}
    </span>
  );
};

export default Badge;