import React from 'react';

interface ServiceHubLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  iconOnly?: boolean;
  animated?: boolean;
  className?: string;
  onClick?: () => void;
}

export const ServiceHubLogo: React.FC<ServiceHubLogoProps> = ({
  size = 'md',
  showWordmark = true,
  iconOnly = false,
  className = '',
  onClick,
}) => {
  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 32 : 28;
  const fontSize = size === 'sm' ? '1.15rem' : size === 'lg' ? '1.5rem' : '1.35rem';
  const displayWordmark = iconOnly ? false : showWordmark;

  return (
    <div
      onClick={onClick}
      className={`sh-brand-logo ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
      }}
    >
      {/* Pink Outlined House Emblem Matching Reference Image 1 */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#E11D48"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
      >
        <path d="M3 9.5L12 3l9 6.5v10.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20V9.5z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>

      {/* Brand Wordmark Matching Reference Image 1 */}
      {displayWordmark && (
        <span
          style={{
            fontFamily: 'var(--sh-font-heading)',
            fontSize: fontSize,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            color: 'var(--sh-text-primary)',
            lineHeight: 1,
          }}
        >
          ServiceHub
        </span>
      )}
    </div>
  );
};
