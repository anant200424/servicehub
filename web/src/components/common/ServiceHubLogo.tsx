import React from 'react';

interface ServiceHubLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  iconOnly?: boolean;
  animated?: boolean;
  variant?: 'default' | 'enterprise';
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
  const iconSize = size === 'xs' ? 24 : size === 'sm' ? 28 : size === 'lg' ? 36 : 30;
  const fontSize = size === 'xs' ? '1.02rem' : size === 'sm' ? '1.12rem' : size === 'lg' ? '1.45rem' : '1.24rem';
  const logoGap = size === 'xs' ? 7 : size === 'sm' ? 8 : 10;
  const displayWordmark = iconOnly ? false : showWordmark;

  return (
    <div
      onClick={onClick}
      className={`sh-brand-logo ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: logoGap,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
      }}
    >
      {/* Production Brand Icon Tile: Crisp solid rose square with clean hub glyph */}
      <div
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: size === 'xs' ? 6 : 8,
          backgroundColor: '#E11D48',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 5px rgba(225, 29, 72, 0.22)',
        }}
      >
        <svg
          width={iconSize - 12}
          height={iconSize - 12}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>

      {/* Brand Wordmark matching modern SaaS reference with accent dot */}
      {displayWordmark && (
        <span
          style={{
            fontFamily: 'var(--sh-font-heading, "Plus Jakarta Sans", sans-serif)',
            fontSize: fontSize,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--sh-text-primary, #0F172A)',
            lineHeight: 1,
            display: 'inline-flex',
            alignItems: 'baseline',
          }}
        >
          ServiceHub
          <span style={{ color: '#E11D48', fontWeight: 900 }}>.</span>
        </span>
      )}
    </div>
  );
};

export default ServiceHubLogo;

