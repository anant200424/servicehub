import React from 'react';

// Custom Precision Icons Matching Reference Mockup Image 1
export const CleaningIconSvg: React.FC<{ size?: number; color?: string }> = ({ size = 24, color = '#2563EB' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H10v4h4V2z" />
    <path d="M7 6h10l-1.5 8h-7L7 6z" />
    <path d="M8.5 14L7 21h10l-1.5-7" />
    <circle cx="12" cy="17.5" r="1.2" fill={color} />
  </svg>
);

export const PlumbingPipeSvg: React.FC<{ size?: number; color?: string }> = ({ size = 24, color = '#E11D48' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V3" />
    <line x1="4.5" y1="3" x2="7.5" y2="3" strokeWidth="3" />
    <line x1="16.5" y1="3" x2="19.5" y2="3" strokeWidth="3" />
    <path d="M12 12v9" />
    <line x1="10" y1="21" x2="14" y2="21" strokeWidth="3" />
  </svg>
);

export const ElectricalBulbSvg: React.FC<{ size?: number; color?: string }> = ({ size = 24, color = '#D97706' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0-6 6c0 2.4 1.4 4.5 3.5 5.5v2.5h5v-2.5C16.6 13.5 18 11.4 18 9a6 6 0 0 0-6-6z" />
    <line x1="10" y1="20" x2="14" y2="20" />
    <line x1="12" y1="8" x2="12" y2="11" />
  </svg>
);

export const AcUnitExactSvg: React.FC<{ size?: number; color?: string }> = ({ size = 24, color = '#0284C7' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="6" width="18" height="9" rx="2" />
    <line x1="6" y1="11" x2="18" y2="11" />
    <path d="M7 18c1-.8 2-.8 3 0" />
    <path d="M14 18c1-.8 2-.8 3 0" />
  </svg>
);

export const BeautySalonSvg: React.FC<{ size?: number; color?: string }> = ({ size = 24, color = '#E11D48' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3c-1.5 3.5-1.5 6 0 9 1.5-3 1.5-5.5 0-9z" />
    <path d="M7 8c1.2 2.5 3 4 5 4.5-2.5 0-4.5-1.5-5-4.5z" />
    <path d="M17 8c-1.2 2.5-3 4-5 4.5 2.5 0 4.5-1.5 5-4.5z" />
    <path d="M6 18c3-1 6-1 6 0 0-1 3-1 6 0" />
  </svg>
);

export const ApplianceMachineSvg: React.FC<{ size?: number; color?: string }> = ({ size = 24, color = '#EA580C' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="3" width="16" height="18" rx="2.5" />
    <circle cx="12" cy="13" r="4" />
    <circle cx="8" cy="6.5" r="1" fill={color} />
    <line x1="12" y1="6.5" x2="16" y2="6.5" />
  </svg>
);
