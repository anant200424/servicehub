import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'pending' | 'accepted' | 'progress' | 'completed' | 'cancelled' | 'rose' | 'default';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className = '',
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'pending': return 'sh-badge-pending';
      case 'accepted': return 'sh-badge-accepted';
      case 'progress': return 'sh-badge-progress';
      case 'completed': return 'sh-badge-completed';
      case 'cancelled': return 'sh-badge-cancelled';
      case 'rose': return 'sh-badge-rose';
      default: return 'sh-badge-rose';
    }
  };

  return <span className={`sh-badge ${getVariantClass()} ${className}`}>{children}</span>;
};
