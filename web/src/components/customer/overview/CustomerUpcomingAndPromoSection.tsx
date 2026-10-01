import React from 'react';
import {
  AirVent,
  Sparkles,
  Wrench,
  User,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  Lock,
  Award,
  Headphones,
  CheckCircle2,
} from 'lucide-react';

export interface CustomerUpcomingAndPromoSectionProps {
  isDark: boolean;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  bookings: any[];
  setActiveNav: (nav: any) => void;
  handleOpenPayment: (booking: any) => void;
}

export const CustomerUpcomingAndPromoSection: React.FC<CustomerUpcomingAndPromoSectionProps> = ({
  isDark,
  cardBg,
  subtleBg,
  borderColor,
  textPrimary,
  textSecondary,
  bookings,
  setActiveNav,
  handleOpenPayment,
}) => {
  return (
    <div className="sh-dashboard-split-grid">
      {/* Left Column: Upcoming Bookings Card */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 16,
          border: `1px solid ${borderColor}`,
          padding: '18px 20px',
          boxShadow: isDark
            ? '0 4px 16px -4px rgba(0, 0, 0, 0.45)'
            : '0 2px 8px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: textPrimary, margin: 0, letterSpacing: '-0.01em' }}>
              Upcoming Bookings
            </h3>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 9999,
                backgroundColor: isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2',
                color: '#E11D48',
                border: isDark ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid #FECDD3',
              }}
            >
              2 Scheduled
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveNav('bookings')}
            style={{
              background: 'none',
              border: 'none',
              color: '#E11D48',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 6px',
              borderRadius: 6,
              transition: 'background 0.15s ease',
            }}
          >
            <span>View All</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* Booking Rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Row 1: AC Service & Repair */}
          <div
            onClick={() => setActiveNav('bookings')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 12,
              backgroundColor: subtleBg,
              border: `1px solid ${borderColor}`,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = isDark ? '#475569' : '#CBD5E1';
              e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = borderColor;
              e.currentTarget.style.backgroundColor = subtleBg;
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: isDark ? 'rgba(37,99,235,0.2)' : '#EFF6FF',
                  color: '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <AirVent size={19} />
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: textPrimary, marginBottom: 2 }}>
                  AC Service &amp; Repair
                </div>
                <div style={{ fontSize: '0.74rem', color: textSecondary, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span>22 Oct 2026 • 10:30 AM</span>
                  <span>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <User size={11} color="#94A3B8" /> Rajesh Kumar
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '0.92rem', fontWeight: 800, color: textPrimary }}>
                ₹799
              </span>
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 9999,
                  backgroundColor: isDark ? 'rgba(22,163,74,0.2)' : '#DCFCE7',
                  color: '#16A34A',
                }}
              >
                Confirmed
              </span>
              <ChevronRight size={16} color="#94A3B8" />
            </div>
          </div>

          {/* Row 2: Home Cleaning */}
          <div
            onClick={() => handleOpenPayment(bookings[0] || { id: 'BK-CLN', serviceName: 'Home Cleaning', price: 499 })}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 12,
              backgroundColor: subtleBg,
              border: `1px solid ${borderColor}`,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = isDark ? '#475569' : '#CBD5E1';
              e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = borderColor;
              e.currentTarget.style.backgroundColor = subtleBg;
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: isDark ? 'rgba(234,88,12,0.2)' : '#FFF7ED',
                  color: '#F97316',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Sparkles size={19} />
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: textPrimary, marginBottom: 2 }}>
                  Home Deep Sanitization
                </div>
                <div style={{ fontSize: '0.74rem', color: textSecondary, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span>24 Oct 2026 • 02:00 PM</span>
                  <span>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <User size={11} color="#94A3B8" /> Priya Sharma
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '0.92rem', fontWeight: 800, color: textPrimary }}>
                ₹499
              </span>
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 9999,
                  backgroundColor: isDark ? 'rgba(217,119,6,0.2)' : '#FEF3C7',
                  color: '#F59E0B',
                }}
              >
                Pending
              </span>
              <ChevronRight size={16} color="#94A3B8" />
            </div>
          </div>

          {/* Row 3: Electrical Repair */}
          <div
            onClick={() => setActiveNav('bookings')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 12,
              backgroundColor: subtleBg,
              border: `1px solid ${borderColor}`,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = isDark ? '#475569' : '#CBD5E1';
              e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = borderColor;
              e.currentTarget.style.backgroundColor = subtleBg;
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: isDark ? 'rgba(202,138,4,0.2)' : '#FEFCE8',
                  color: '#EAB308',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Wrench size={19} />
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: textPrimary, marginBottom: 2 }}>
                  Electrical Safety Inspection
                </div>
                <div style={{ fontSize: '0.74rem', color: textSecondary, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span>28 Oct 2026 • 11:00 AM</span>
                  <span>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <User size={11} color="#94A3B8" /> Amit Singh
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '0.92rem', fontWeight: 800, color: textPrimary }}>
                ₹549
              </span>
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 9999,
                  backgroundColor: isDark ? 'rgba(22,163,74,0.2)' : '#DCFCE7',
                  color: '#16A34A',
                }}
              >
                Confirmed
              </span>
              <ChevronRight size={16} color="#94A3B8" />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Executive VIP Assurance & SLA Protection Vault */}
      <div
        style={{
          borderRadius: 16,
          background: isDark
            ? 'linear-gradient(145deg, #0F172A 0%, #162032 100%)'
            : 'linear-gradient(145deg, #FFFFFF 0%, #FFF5F7 100%)',
          border: isDark ? '1px solid rgba(225, 29, 72, 0.28)' : '1px solid rgba(225, 29, 72, 0.18)',
          color: textPrimary,
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: isDark
            ? '0 8px 24px -6px rgba(0, 0, 0, 0.45)'
            : '0 4px 16px -4px rgba(225, 29, 72, 0.06)',
        }}
      >
        {/* Subtle Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: -40,
            right: -40,
            width: 140,
            height: 140,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(225, 29, 72, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
                  border: isDark ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid #FECDD3',
                  color: '#E11D48',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={20} strokeWidth={2.4} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.94rem', fontWeight: 800, margin: 0, color: textPrimary, letterSpacing: '-0.01em' }}>
                  VIP Service Assurance &amp; SLA
                </h4>
                <p style={{ fontSize: '0.72rem', color: textSecondary, margin: '2px 0 0 0' }}>
                  Enterprise Doorstep Protection
                </p>
              </div>
            </div>

            <span
              style={{
                fontSize: '0.65rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 9999,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                color: '#10B981',
                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <CheckCircle2 size={11} strokeWidth={2.5} />
              Protected
            </span>
          </div>

          {/* 3 Enterprise Pillars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Pillar 1 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.8)',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(226, 232, 240, 0.8)',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                  color: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                <Lock size={14} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: textPrimary }}>
                  100% Milestone Escrow Vault
                </div>
                <div style={{ fontSize: '0.71rem', color: textSecondary, marginTop: 1, lineHeight: 1.3 }}>
                  Payments released to specialist only after verified OTP completion.
                </div>
              </div>
            </div>

            {/* Pillar 2 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.8)',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(226, 232, 240, 0.8)',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF',
                  color: '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                <Award size={14} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: textPrimary }}>
                  Biometric &amp; Police Verified
                </div>
                <div style={{ fontSize: '0.71rem', color: textSecondary, marginTop: 1, lineHeight: 1.3 }}>
                  Certified background-checked specialists with ₹2L accidental insurance.
                </div>
              </div>
            </div>

            {/* Pillar 3 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.8)',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(226, 232, 240, 0.8)',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(225, 29, 72, 0.12)' : '#FFF1F2',
                  color: '#E11D48',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                <ShieldCheck size={14} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: textPrimary }}>
                  30-Day Doorstep Guarantee
                </div>
                <div style={{ fontSize: '0.71rem', color: textSecondary, marginTop: 1, lineHeight: 1.3 }}>
                  Free revisit and rework warranty for complete service satisfaction.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
          <button
            type="button"
            onClick={() => setActiveNav('messages')}
            style={{
              flex: 1,
              padding: '9px 14px',
              borderRadius: 10,
              border: isDark ? '1px solid rgba(225, 29, 72, 0.35)' : '1px solid #FECDD3',
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
              color: '#E11D48',
              fontWeight: 700,
              fontSize: '0.78rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transition: 'all 0.15s ease',
            }}
          >
            <Headphones size={13} />
            <span>VIP Concierge</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveNav('services')}
            style={{
              flex: 1,
              padding: '9px 14px',
              borderRadius: 10,
              border: 'none',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.78rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              boxShadow: '0 2px 8px rgba(225, 29, 72, 0.25)',
              transition: 'all 0.15s ease',
            }}
          >
            <span>Book Service</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
