import React from 'react';

interface ServiceHubAgentLogoProps {
  size?: number;
  className?: string;
  showStatusBadge?: boolean;
  status?: 'online' | 'busy' | 'offline';
}

export const ServiceHubAgentLogo: React.FC<ServiceHubAgentLogoProps> = ({
  size = 32,
  className = '',
  showStatusBadge = false,
  status = 'online',
}) => {
  const statusColor = status === 'online' ? '#10B981' : status === 'busy' ? '#F59E0B' : '#94A3B8';

  return (
    <div
      className={`sh-agent-avatar-wrapper ${className}`}
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {/* Sleek Enterprise AI Concierge Emblem */}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.32), // Modern squirclish-round curvature
          background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 55%, #06B6D4 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFFFFF',
          boxShadow: '0 3px 12px rgba(79, 70, 229, 0.35)',
          border: '1.5px solid rgba(255, 255, 255, 0.32)',
          overflow: 'hidden',
          transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <svg
          width={Math.round(size * 0.6)}
          height={Math.round(size * 0.6)}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="aiCoreGlow" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.7" stopColor="#E0E7FF" />
              <stop offset="1" stopColor="#A5B4FC" />
            </linearGradient>
          </defs>

          {/* Intelligent AI Concierge Capsule / Spark Geometry */}
          {/* Main Intelligent Spark Core */}
          <path
            d="M12 2.5C12 7.5 16 11.5 21 12C16 12.5 12 16.5 12 21.5C12 16.5 8 12.5 3 12C8 11.5 12 7.5 12 2.5Z"
            fill="url(#aiCoreGlow)"
          />
          {/* Subtle orbiting neural nodes for depth */}
          <circle cx="18.5" cy="5.5" r="1.5" fill="#FFFFFF" fillOpacity="0.9" />
          <circle cx="5.5" cy="18.5" r="1.2" fill="#FFFFFF" fillOpacity="0.8" />
          {/* Ambient inner nucleus */}
          <circle cx="12" cy="12" r="1.8" fill="#4F46E5" fillOpacity="0.6" />
        </svg>
      </div>

      {/* Online Status Glowing Indicator Badge with Radar Ping */}
      {showStatusBadge && (
        <span
          style={{
            position: 'absolute',
            bottom: -1,
            right: -1,
            width: Math.max(9, Math.round(size * 0.28)),
            height: Math.max(9, Math.round(size * 0.28)),
            borderRadius: '50%',
            backgroundColor: statusColor,
            border: '2px solid #FFFFFF',
            boxShadow: `0 0 8px ${statusColor}`,
          }}
        />
      )}
    </div>
  );
};
