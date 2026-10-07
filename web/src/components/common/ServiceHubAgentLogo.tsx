import React from 'react';

interface ServiceHubAgentLogoProps {
  size?: number;
  className?: string;
  showStatusBadge?: boolean;
  status?: 'online' | 'busy' | 'offline';
}

export const ServiceHubAgentLogo: React.FC<ServiceHubAgentLogoProps> = ({
  size = 34,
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
      {/* Sleek Production Support Specialist Agent Emblem */}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.34),
          background: 'linear-gradient(140deg, #1E1B4B 0%, #0F172A 50%, #BE185D 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFFFFF',
          boxShadow: '0 4px 14px rgba(15, 23, 42, 0.35)',
          border: '1.5px solid rgba(255, 255, 255, 0.28)',
          overflow: 'hidden',
          transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <svg
          width={Math.round(size * 0.68)}
          height={Math.round(size * 0.68)}
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="agentHeadGlow" x1="8" y1="5" x2="20" y2="18" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="headsetGrad" x1="4" y1="3" x2="24" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#818CF8" />
            </linearGradient>
          </defs>

          {/* Support Specialist Head & Hair Contour */}
          <path
            d="M14 6C10.6863 6 8.5 8.2 8.5 11.5C8.5 14.5 10.5 16.8 14 16.8C17.5 16.8 19.5 14.5 19.5 11.5C19.5 8.2 17.3137 6 14 6Z"
            fill="url(#agentHeadGlow)"
          />

          {/* Professional Uniform / Shoulders */}
          <path
            d="M5.5 24C5.5 19.8 8.8 18.2 14 18.2C19.2 18.2 22.5 19.8 22.5 24C22.5 24.5 22 25 21.4 25H6.6C6 25 5.5 24.5 5.5 24Z"
            fill="#FFFFFF"
            fillOpacity="0.92"
          />

          {/* Elegant Tie / Uniform Notch */}
          <path
            d="M14 18.2L12.5 21L14 24.5L15.5 21L14 18.2Z"
            fill="#E91E63"
          />

          {/* Professional Customer Care Headset Band */}
          <path
            d="M7 12C7 7.5 9.8 4 14 4C18.2 4 21 7.5 21 12"
            stroke="url(#headsetGrad)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Left Headset Earpad */}
          <rect x="5.8" y="10.2" width="2.6" height="5" rx="1.3" fill="#38BDF8" />
          {/* Right Headset Earpad */}
          <rect x="19.6" y="10.2" width="2.6" height="5" rx="1.3" fill="#38BDF8" />

          {/* Microphone Boom Wire curving gracefully toward mouth */}
          <path
            d="M20.5 13.5C20.5 16.8 18 18.8 15.8 18.8H14.8"
            stroke="#38BDF8"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Active Microphone Boom Tip with Green Signal */}
          <circle cx="14" cy="18.8" r="1.5" fill="#10B981" />
          <circle cx="14" cy="18.8" r="0.8" fill="#FFFFFF" />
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
            border: '2px solid #0F172A',
            boxShadow: `0 0 8px ${statusColor}`,
          }}
        />
      )}
    </div>
  );
};
