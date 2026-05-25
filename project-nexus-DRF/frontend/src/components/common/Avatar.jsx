import React from 'react';
import { cn, getInitials } from '@utils/helpers';

const Avatar = ({
  user,
  size = 'md',
  className,
  showStatus = false,
  status = 'offline',
}) => {
  const sizes = {
    sm: 'avatar-sm',
    md: 'avatar-md',
    lg: 'avatar-lg',
    xl: 'avatar-xl',
  };

  const statusColors = {
    online: 'status-online',
    busy: 'status-busy',
    away: 'status-away',
    offline: 'status-offline',
  };

  return (
    <div className="relative inline-block">
      <div
        className={cn(
          'avatar bg-gradient-to-br from-primary-600 to-pink-600',
          sizes[size],
          className
        )}
      >
        {user?.avatar ? (
          <img
            src={user.avatar}
            alt={user.full_name || user.username}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-semibold text-white">
            {getInitials(user?.full_name || user?.username || user?.email)}
          </span>
        )}
      </div>
      {showStatus && (
        <span
          className={cn(
            'absolute bottom-0 right-0 ring-2 ring-dark-900',
            statusColors[status]
          )}
        />
      )}
    </div>
  );
};

export default Avatar;