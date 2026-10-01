import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  disabled = false,
  iconLeft,
  iconRight,
  className = '',
  style,
  ...props
}) => {
  const variantClass = `sh-btn-${variant}`;
  const sizeClass = size === 'sm' ? 'sh-btn-sm' : size === 'lg' ? 'sh-btn-lg' : '';

  return (
    <button
      className={`sh-btn ${variantClass} ${sizeClass} ${isLoading ? 'loading' : ''} ${className}`}
      disabled={disabled || isLoading}
      style={{ ...(fullWidth ? { width: '100%' } : {}), ...style }}
      {...props}
    >
      {isLoading ? (
        <>
          <span className={`sh-spinner ${variant !== 'primary' && variant !== 'danger' ? 'sh-spinner-primary' : ''}`} />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {iconLeft && <span className="sh-btn-icon-left">{iconLeft}</span>}
          <span>{children}</span>
          {iconRight && <span className="sh-btn-icon-right">{iconRight}</span>}
        </>
      )}
    </button>
  );
};
