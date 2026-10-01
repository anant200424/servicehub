import React from 'react';
import {
  ShieldCheck,
  Wrench,
  Award,
} from 'lucide-react';

export interface CustomerWarrantyVaultSectionProps {
  isDark: boolean;
  subtleBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
}

export const CustomerWarrantyVaultSection: React.FC<CustomerWarrantyVaultSectionProps> = ({
  isDark,
  subtleBg,
  borderColor,
  textPrimary,
  textSecondary,
}) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
        gap: 14,
      }}
    >
      <div
        style={{
          backgroundColor: subtleBg,
          borderRadius: 16,
          border: `1px solid ${borderColor}`,
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
            color: '#10B981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ShieldCheck size={20} strokeWidth={2.4} />
        </div>
        <div>
          <span style={{ fontSize: '0.84rem', fontWeight: 800, color: textPrimary, display: 'block' }}>
            30-Day AC Coolant Guarantee
          </span>
          <span style={{ fontSize: '0.72rem', color: textSecondary, display: 'block', marginTop: 2 }}>
            100% Free technician revisit &amp; gas pressure check if cooling drops
          </span>
          <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#10B981', display: 'inline-block', marginTop: 4 }}>
            ✓ Active until 24 Oct 2026
          </span>
        </div>
      </div>

      <div
        style={{
          backgroundColor: subtleBg,
          borderRadius: 16,
          border: `1px solid ${borderColor}`,
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : '#EEF2FF',
            color: '#6366F1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Wrench size={20} strokeWidth={2.4} />
        </div>
        <div>
          <span style={{ fontSize: '0.84rem', fontWeight: 800, color: textPrimary, display: 'block' }}>
            90-Day Electrical Spare Parts
          </span>
          <span style={{ fontSize: '0.72rem', color: textSecondary, display: 'block', marginTop: 2 }}>
            Replacement coverage for installed MCBs, isolators, and wiring
          </span>
          <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#6366F1', display: 'inline-block', marginTop: 4 }}>
            ✓ Active until 15 Nov 2026
          </span>
        </div>
      </div>

      <div
        style={{
          backgroundColor: subtleBg,
          borderRadius: 16,
          border: `1px solid ${borderColor}`,
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
            color: '#F59E0B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Award size={20} strokeWidth={2.4} />
        </div>
        <div>
          <span style={{ fontSize: '0.84rem', fontWeight: 800, color: textPrimary, display: 'block' }}>
            ₹10,000 Property Damage Cover
          </span>
          <span style={{ fontSize: '0.72rem', color: textSecondary, display: 'block', marginTop: 2 }}>
            Zero-deductible insurance protection on all verified doorstep appointments
          </span>
          <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#F59E0B', display: 'inline-block', marginTop: 4 }}>
            ✓ Enforced on Every Visit
          </span>
        </div>
      </div>
    </div>
  );
};
