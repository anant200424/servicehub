import React from 'react';
import {
  Award,
  ArrowRight,
  Star,
  RefreshCw,
} from 'lucide-react';

export interface CustomerFrequentSpecialistsSectionProps {
  isDark: boolean;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  language: string;
  setActiveNav: (nav: any) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const CustomerFrequentSpecialistsSection: React.FC<CustomerFrequentSpecialistsSectionProps> = ({
  isDark,
  cardBg,
  subtleBg,
  borderColor,
  textPrimary,
  textSecondary,
  language,
  setActiveNav,
  showToast,
}) => {
  const specialists = [
    {
      name: 'Rajesh Kumar',
      role: 'Master AC & Climate Engineer',
      rating: 4.92,
      reviews: 148,
      lastJob: 'Cleaned 2 Split ACs on 12 Sep',
      badge: 'Top Rated Expert',
      avatar: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301787/servicehub/catalog/photo-1540569014015-19a7be504e3a.jpg',
      category: 'ac',
    },
    {
      name: 'Priya Sharma',
      role: 'Deep Cleaning & Sanitization Lead',
      rating: 4.96,
      reviews: 215,
      lastJob: 'Full Kitchen Sanitization on 28 Aug',
      badge: 'Hygiene Champion',
      avatar: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301797/servicehub/catalog/photo-1573496359142-b8d87734a5a2.jpg',
      category: 'cleaning',
    },
    {
      name: 'Amit Singh',
      role: 'Certified Master Electrician',
      rating: 4.89,
      reviews: 92,
      lastJob: 'Main DB Box & Inverter audit on 15 Jul',
      badge: 'Electrical Pro',
      avatar: 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301775/servicehub/catalog/photo-1507003211169-0a1dd7228f2d.jpg',
      category: 'electrician',
    },
  ];

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 20,
        border: `1px solid ${borderColor}`,
        padding: '22px 24px',
        boxShadow: isDark
          ? '0 10px 25px -5px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)'
          : '0 4px 16px -2px rgba(15,23,42,0.05), 0 1px 3px rgba(15,23,42,0.03)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
              color: '#E11D48',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: isDark ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid #FECDD3',
            }}
          >
            <Award size={20} strokeWidth={2.4} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
              {language === 'hi' ? 'आपके पसंदीदा सर्विस प्रोफेशनल्स' : 'Your Preferred Specialists (1-Tap Rebook)'}
            </h3>
            <span style={{ fontSize: '0.76rem', color: textSecondary }}>
              {language === 'hi'
                ? 'सीधे उन तकनीशियनों को दोबारा बुक करें जिन्होंने आपके घर पर 5★ सेवा दी है'
                : 'Top-rated specialists who previously completed verified 5-star jobs at your residence'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveNav('map')}
          style={{
            background: 'none',
            border: 'none',
            color: '#E11D48',
            fontSize: '0.8rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <span>View Specialist Radar</span>
          <ArrowRight size={13} />
        </button>
      </div>

      {/* 3 Specialist Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 14 }}>
        {specialists.map((spec, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: subtleBg,
              borderRadius: 14,
              border: `1px solid ${borderColor}`,
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
              transition: 'transform 0.15s ease, border-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = isDark ? '#475569' : '#CBD5E1';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = borderColor;
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ position: 'relative', width: 44, height: 44, flexShrink: 0 }}>
                <img
                  src={spec.avatar}
                  alt={spec.name}
                  style={{ width: '100%', height: '100%', borderRadius: 12, objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: -2,
                    right: -2,
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: '#10B981',
                    border: `2px solid ${cardBg}`,
                  }}
                />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: textPrimary }}>
                    {spec.name}
                  </span>
                </div>
                <span style={{ fontSize: '0.72rem', color: textSecondary, display: 'block', marginTop: 1 }}>
                  {spec.role}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
                  <Star size={11} fill="#F59E0B" color="#F59E0B" />
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: textPrimary }}>
                    {spec.rating}
                  </span>
                  <span style={{ fontSize: '0.6875rem', color: textSecondary }}>
                    ({spec.reviews} verified)
                  </span>
                </div>
              </div>
            </div>

            <div
              style={{
                fontSize: '0.7rem',
                color: textSecondary,
                backgroundColor: cardBg,
                padding: '6px 10px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
              }}
            >
              🕒 {spec.lastJob}
            </div>

            <button
              type="button"
              onClick={() => {
                showToast(`Opening priority doorstep rebook with ${spec.name}...`, 'success');
                setActiveNav('services');
              }}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
                color: '#E11D48',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                borderTop: isDark ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid #FECDD3',
                transition: 'all 0.15s ease',
              }}
            >
              <RefreshCw size={12} />
              <span>Rebook in 1-Click</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
