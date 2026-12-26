import React from 'react';
import { ArrowRight } from 'lucide-react';

export interface LandingBottomCtaProps {
  language: string;
  onNavigate: (route: string, params?: any) => void;
}

export const LandingBottomCta: React.FC<LandingBottomCtaProps> = ({
  language,
  onNavigate,
}) => {
  return (
    <section className="sh-container" style={{ marginTop: 40, marginBottom: 48 }}>
      <div className="sh-bottom-cta-banner-exact">
        {/* Left Content */}
        <div style={{ padding: '36px 44px', maxWidth: 540, zIndex: 2 }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 800,
              color: '#FDA4AF',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              display: 'block',
              marginBottom: 8,
            }}
          >
            {language === 'hi' ? 'आज ही Service चाहिए?' : 'Need a service today?'}
          </span>
          <h2
            style={{
              fontSize: 'clamp(1.6rem, 2.5vw, 2.2rem)',
              fontWeight: 800,
              color: '#FFFFFF',
              lineHeight: 1.25,
              margin: '0 0 10px 0',
            }}
          >
            {language === 'hi'
              ? 'अपने पास एक भरोसेमंद Professional खोजें।'
              : 'Find a trusted professional near you.'}
          </h2>
          <p
            style={{
              color: '#CBD5E1',
              fontSize: '0.9rem',
              margin: '0 0 24px 0',
              lineHeight: 1.5,
            }}
          >
            {language === 'hi'
              ? 'तेज़, आसान और भरोसेमंद Home Services — सीधे आपके घर पर।'
              : 'Fast, easy and reliable home services — right at your doorstep.'}
          </p>
          <button
            onClick={() => onNavigate('services')}
            style={{
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 9999,
              padding: '12px 30px',
              fontWeight: 700,
              fontSize: '0.9375rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 4px 14px rgba(225, 29, 72, 0.4)',
              transition: 'all 0.18s ease',
            }}
            id="bottom-cta-explore-services-btn"
          >
            <span>{language === 'hi' ? 'Services देखें' : 'View Services'}</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Right Image: Technician Thumbs Up with Subtle House Silhouette & Seamless Blend */}
        <div
          style={{
            position: 'relative',
            height: 280,
            width: 380,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            overflow: 'hidden',
            flexShrink: 0,
          }}
          className="sh-btn-desktop-only"
        >
          {/* Subtle Pink House Graphic Silhouette */}
          <div
            style={{
              position: 'absolute',
              right: 30,
              bottom: 10,
              width: 120,
              height: 120,
              borderRadius: 24,
              backgroundColor: 'rgba(225, 29, 72, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1,
            }}
          >
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FB7185"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 9.5L12 3l9 6.5v10.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20V9.5z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>

          <img
            src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301754/servicehub/static/technician-thumbs-up.jpg"
            alt="Friendly Technician Thumbs Up"
            style={{
              position: 'relative',
              zIndex: 2,
              height: '100%',
              width: '100%',
              objectFit: 'cover',
              objectPosition: '55% 10%',
              transform: 'scale(1.15)',
              maskImage: 'linear-gradient(to right, transparent 0%, black 18%)',
              WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 18%)',
            }}
          />
        </div>
      </div>
    </section>
  );
};
