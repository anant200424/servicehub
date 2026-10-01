import React from 'react';
import { ArrowRight } from 'lucide-react';

export interface CustomerKpiCardProps {
  isDark: boolean;
  cardClassName: string;
  accentGradient: string;
  accentBorderColor: string;
  title: string;
  value: string | number;
  pulseColor: string;
  icon: React.ReactNode;
  iconContainerBg: string;
  iconContainerBorder: string;
  iconColor: string;
  badgeIcon: React.ReactNode;
  badgeText: string;
  badgeBg: string;
  badgeColor: string;
  badgeBorder: string;
  sparklineSvg: React.ReactNode;
  footerLeft: React.ReactNode;
  footerRightText: string;
  footerRightColor: string;
  onClick: () => void;
  tooltip: string;
}

export const CustomerKpiCard: React.FC<CustomerKpiCardProps> = ({
  isDark,
  cardClassName,
  accentGradient,
  accentBorderColor,
  title,
  value,
  pulseColor,
  icon,
  iconContainerBg,
  iconContainerBorder,
  iconColor,
  badgeIcon,
  badgeText,
  badgeBg,
  badgeColor,
  badgeBorder,
  sparklineSvg,
  footerLeft,
  footerRightText,
  footerRightColor,
  onClick,
  tooltip,
}) => {
  return (
    <div
      role="button"
      tabIndex={0}
      className={`sh-kpi-clickable-card ${cardClassName}`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      title={tooltip}
      style={{
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(12px)',
        borderRadius: 14,
        padding: '14px 20px 12px 20px',
        border: isDark ? `1px solid ${accentBorderColor}` : '1px solid rgba(226, 232, 240, 0.85)',
        boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.45)' : '0 2px 8px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.02)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 118,
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Top Accent Glow */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: accentGradient,
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
            <span className="sh-live-pulse-dot" style={{ backgroundColor: pulseColor, width: 6, height: 6 }} />
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 800,
                color: isDark ? '#94A3B8' : '#64748B',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              {title}
            </span>
          </div>
          <div
            style={{
              fontSize: '1.65rem',
              fontWeight: 800,
              color: isDark ? '#F8FAFC' : '#0F172A',
              margin: '2px 0 0 0',
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
            }}
          >
            {value}
          </div>
        </div>
        <div
          className="sh-kpi-icon-container"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: iconContainerBg,
            color: iconColor,
            border: iconContainerBorder,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 2px 6px ${iconColor}22`,
          }}
        >
          {icon}
        </div>
      </div>

      {/* Sparkline & Trend */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '8px 0 6px 0' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '2px 7px',
            borderRadius: 6,
            fontSize: '0.6875rem',
            fontWeight: 800,
            backgroundColor: badgeBg,
            color: badgeColor,
            border: badgeBorder,
          }}
        >
          {badgeIcon}
          <span>{badgeText}</span>
        </span>
        {sparklineSvg}
      </div>

      <div
        style={{
          paddingTop: 8,
          borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.71rem',
          color: isDark ? '#94A3B8' : '#64748B',
        }}
      >
        <span>{footerLeft}</span>
        <span className="sh-kpi-cta-link" style={{ color: footerRightColor, fontWeight: 800 }}>
          <span>{footerRightText}</span>
          <ArrowRight size={12} strokeWidth={2.5} />
        </span>
      </div>
    </div>
  );
};
