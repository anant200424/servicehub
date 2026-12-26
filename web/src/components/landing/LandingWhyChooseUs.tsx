import React from 'react';
import {
  BadgeCheck,
  Lock,
  Zap,
  Headphones,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export interface LandingWhyChooseUsProps {
  language: string;
  onNavigate: (route: string, params?: any) => void;
}

export const LandingWhyChooseUs: React.FC<LandingWhyChooseUsProps> = ({
  language,
  onNavigate,
}) => {
  return (
    <section className="sh-container" id="about-why-us-section" style={{ marginTop: 76 }}>
      <div className="sh-why-us-grid">
        {/* Left Column: Heading, Subtitle, 2x2 Features Grid, CTA Button */}
        <div>
          <span className="sh-section-tag-pill">
            {language === 'hi' ? 'ServiceHub क्यों चुनें?' : 'Why Choose ServiceHub'}
          </span>
          <h2 style={{ fontSize: 'clamp(1.85rem, 2.9vw, 2.4rem)', fontWeight: 800, margin: '8px 0 12px 0', color: 'var(--sh-text-primary)', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            {language === 'hi' ? 'ServiceHub क्यों चुनें?' : 'Quality Services for a Better Tomorrow'}
          </h2>
          <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.96rem', lineHeight: 1.6, margin: 0, maxWidth: 540 }}>
            {language === 'hi'
              ? 'घर की सफाई से लेकर Repair और Personal Care तक, अपनी जरूरत की Service आसानी से पाएं।'
              : 'From urgent repairs to daily lifestyle care, ServiceHub connects you with background-verified professionals you can trust.'}
          </p>

          {/* 2x2 Feature Grid matching Mockup */}
          <div className="sh-features-2x2-grid">
            {/* Feature 1 */}
            <div className="sh-feature-item-v2">
              <div className="sh-feature-icon-box">
                <BadgeCheck size={22} strokeWidth={2.4} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, margin: '0 0 3px 0', color: 'var(--sh-text-primary)' }}>
                  Verified Professionals
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--sh-text-secondary)', margin: 0 }}>
                  {language === 'hi' ? 'हर Professional की जरूरी जानकारी और Profile की जांच की जाती है।' : '100% background checked'}
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="sh-feature-item-v2">
              <div className="sh-feature-icon-box">
                <Lock size={20} strokeWidth={2.4} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, margin: '0 0 3px 0', color: 'var(--sh-text-primary)' }}>
                  {language === 'hi' ? 'सुरक्षित Payment' : 'Secure Payments'}
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--sh-text-secondary)', margin: 0 }}>
                  {language === 'hi' ? 'आपका Payment सुरक्षित तरीके से Process किया जाता है।' : '100% Safe post-service pay'}
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="sh-feature-item-v2">
              <div className="sh-feature-icon-box">
                <Zap size={20} strokeWidth={2.4} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, margin: '0 0 3px 0', color: 'var(--sh-text-primary)' }}>
                  {language === 'hi' ? 'आसान और तेज़ Booking' : 'Instant Booking'}
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--sh-text-secondary)', margin: 0 }}>
                  {language === 'hi' ? 'कुछ ही Steps में Service Book करें और अपनी Booking Track करें।' : 'Instant slot & live tracking'}
                </p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="sh-feature-item-v2">
              <div className="sh-feature-icon-box">
                <Headphones size={20} strokeWidth={2.4} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, margin: '0 0 3px 0', color: 'var(--sh-text-primary)' }}>
                  {language === 'hi' ? '24/7 Customer Support' : '24/7 Dedicated Support'}
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--sh-text-secondary)', margin: 0 }}>
                  {language === 'hi' ? 'किसी भी समस्या में हमारी Support Team आपकी मदद के लिए तैयार है।' : "Instant chat & phone support"}
                </p>
              </div>
            </div>
          </div>

          {/* Explore Services CTA Button */}
          <button
            onClick={() => onNavigate('services')}
            style={{
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 9999,
              padding: '13px 32px',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 6px 18px rgba(225, 29, 72, 0.35)',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            id="explore-services-btn"
          >
            <span>{language === 'hi' ? 'सभी Services देखें' : 'Explore All Services'}</span>
            <ArrowRight size={17} />
          </button>
        </div>

        {/* Right Column: Enterprise Visual Showcase with High-End Architecture & Floating Badges */}
        <div className="sh-why-us-showcase-col">
          <div className="sh-visual-showcase-wrapper">
            {/* Organic Soft Rose Glow in Background */}
            <div
              style={{
                position: 'absolute',
                top: -20,
                left: -20,
                right: -20,
                bottom: -20,
                background: 'radial-gradient(ellipse at center, rgba(225, 29, 72, 0.14) 0%, rgba(254, 226, 234, 0.35) 60%, transparent 80%)',
                borderRadius: '50% 40% 60% 30% / 40% 50% 30% 60%',
                zIndex: 0,
                filter: 'blur(16px)',
              }}
            />

            {/* Floating Rating Badge (Top Left) */}
            <div className="sh-floating-rating-badge">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                  ★
                </div>
                <div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--sh-text-primary)', lineHeight: 1.15 }}>
                    4.9 / 5.0 Rating
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--sh-text-secondary)', fontWeight: 600 }}>
                    {language === 'hi' ? '50,000+ खुश Customers' : '50,000+ Happy Homes'}
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Dispatch Badge (Middle Right) */}
            <div className="sh-floating-dispatch-badge">
              <Zap size={16} fill="#FFFFFF" />
              <span>{language === 'hi' ? '30 मिनट तक के Quick Slots' : '30-Min Fast Dispatch'}</span>
            </div>

            {/* Rounded Luxury House Showcase Image Card */}
            <div className="sh-luxury-home-card">
              <img
                src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301708/servicehub/static/luxury-modern-home.jpg"
                alt="ServiceHub Luxury Modern Home"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                loading="lazy"
              />
            </div>

            {/* Floating Guarantee Badge (Bottom Right) */}
            <div className="sh-floating-guarantee-badge">
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  backgroundColor: '#EFF6FF',
                  color: '#2563EB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={20} strokeWidth={2.4} />
              </div>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--sh-text-primary)', lineHeight: 1.15 }}>
                  {language === 'hi' ? '₹10,000 तक Service Protection' : '₹10,000 Protection'}
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--sh-text-secondary)', fontWeight: 600 }}>
                  {language === 'hi' ? '100% Compensation Guarantee' : 'Doorstep Guarantee'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
