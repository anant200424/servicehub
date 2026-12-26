import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CleaningIconSvg,
  PlumbingPipeSvg,
  ElectricalBulbSvg,
  AcUnitExactSvg,
  BeautySalonSvg,
  ApplianceMachineSvg,
} from './LandingIcons.js';

export interface LandingPopularServicesProps {
  language: string;
  onNavigate: (route: string, params?: any) => void;
}

export const LandingPopularServices: React.FC<LandingPopularServicesProps> = ({
  language,
  onNavigate,
}) => {
  return (
    <section className="sh-container" style={{ marginTop: 36, marginBottom: 8 }}>
      <div className="sh-popular-services-container">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <span className="sh-section-tag-pill" style={{ marginBottom: 8 }}>
            Popular Services
          </span>
          <h2 style={{ fontSize: 'clamp(1.6rem, 2.6vw, 2.2rem)', fontWeight: 800, margin: '2px 0 6px 0', color: 'var(--sh-text-primary)', letterSpacing: '-0.02em' }}>
            Popular Services
          </h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--sh-text-secondary)', margin: 0 }}>
            {language === 'hi' ? 'अपने घर की जरूरत के हिसाब से सही Service चुनें।' : 'Choose the right service based on your home needs.'}
          </p>
        </div>
        <button
          onClick={() => onNavigate('services')}
          className="sh-view-all-pill-btn"
          id="exact-view-all-services-link"
        >
          <span>{language === 'hi' ? 'सभी Services देखें' : 'View All Services'}</span>
          <ArrowRight size={15} />
        </button>
      </div>

      {/* 6 Category Cards Grid with High-Definition Service Imagery */}
      <div className="sh-category-grid-6">
        {/* 1. Cleaning */}
        <div
          className="sh-popular-card-rich"
          onClick={() => onNavigate('services', { category: 'cleaning' })}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('services', { category: 'cleaning' })}
        >
          <div className="sh-popular-card-media">
            <img
              src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg"
              alt="Cleaning Service"
              className="sh-popular-card-img"
              style={{ objectPosition: '60% 8%' }}
              loading="eager"
            />
            <div className="sh-popular-card-icon-pill" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
              <CleaningIconSvg size={18} color="#2563EB" />
            </div>
          </div>
          <div className="sh-popular-card-body">
            <div className="sh-popular-card-title">
              {language === 'hi' ? 'सफाई' : 'Cleaning'}
            </div>
            <div className="sh-popular-card-price-row">
              <span className="sh-popular-card-price">From ₹299</span>
              <span className="sh-popular-card-arrow-badge">
                <ArrowRight size={13} strokeWidth={2.5} />
              </span>
            </div>
          </div>
        </div>

        {/* 2. Plumbing */}
        <div
          className="sh-popular-card-rich"
          onClick={() => onNavigate('services', { category: 'plumbing' })}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('services', { category: 'plumbing' })}
        >
          <div className="sh-popular-card-media">
            <img
              src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301753/servicehub/static/services/plumbing.jpg"
              alt="Plumbing Service"
              className="sh-popular-card-img"
              style={{ objectPosition: '75% 15%' }}
              loading="eager"
            />
            <div className="sh-popular-card-icon-pill" style={{ backgroundColor: '#FDF2F8', color: '#E11D48' }}>
              <PlumbingPipeSvg size={18} color="#E11D48" />
            </div>
          </div>
          <div className="sh-popular-card-body">
            <div className="sh-popular-card-title">
              {language === 'hi' ? 'नलसाज़ी' : 'Plumbing'}
            </div>
            <div className="sh-popular-card-price-row">
              <span className="sh-popular-card-price">From ₹299</span>
              <span className="sh-popular-card-arrow-badge">
                <ArrowRight size={13} strokeWidth={2.5} />
              </span>
            </div>
          </div>
        </div>

        {/* 3. Electrical */}
        <div
          className="sh-popular-card-rich"
          onClick={() => onNavigate('services', { category: 'electrician' })}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('services', { category: 'electrician' })}
        >
          <div className="sh-popular-card-media">
            <img
              src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301746/servicehub/static/services/electrical.jpg"
              alt="Electrical Service"
              className="sh-popular-card-img"
              style={{ objectPosition: '68% 12%' }}
              loading="eager"
            />
            <div className="sh-popular-card-icon-pill" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}>
              <ElectricalBulbSvg size={18} color="#D97706" />
            </div>
          </div>
          <div className="sh-popular-card-body">
            <div className="sh-popular-card-title">
              {language === 'hi' ? 'इलेक्ट्रिकल' : 'Electrical'}
            </div>
            <div className="sh-popular-card-price-row">
              <span className="sh-popular-card-price">From ₹349</span>
              <span className="sh-popular-card-arrow-badge">
                <ArrowRight size={13} strokeWidth={2.5} />
              </span>
            </div>
          </div>
        </div>

        {/* 4. AC Repair */}
        <div
          className="sh-popular-card-rich"
          onClick={() => onNavigate('services', { category: 'ac-repair' })}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('services', { category: 'ac-repair' })}
        >
          <div className="sh-popular-card-media">
            <img
              src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301717/servicehub/static/services/ac-repair.jpg"
              alt="AC Repair Service"
              className="sh-popular-card-img"
              style={{ objectPosition: '48% 10%' }}
              loading="eager"
            />
            <div className="sh-popular-card-icon-pill" style={{ backgroundColor: '#EFF6FF', color: '#0284C7' }}>
              <AcUnitExactSvg size={18} color="#0284C7" />
            </div>
          </div>
          <div className="sh-popular-card-body">
            <div className="sh-popular-card-title">
              {language === 'hi' ? 'एसी रिपेयर' : 'AC Repair'}
            </div>
            <div className="sh-popular-card-price-row">
              <span className="sh-popular-card-price">From ₹499</span>
              <span className="sh-popular-card-arrow-badge">
                <ArrowRight size={13} strokeWidth={2.5} />
              </span>
            </div>
          </div>
        </div>

        {/* 5. Beauty & Wellness */}
        <div
          className="sh-popular-card-rich"
          onClick={() => onNavigate('services', { category: 'salon' })}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('services', { category: 'salon' })}
        >
          <div className="sh-popular-card-media">
            <img
              src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301722/servicehub/static/services/beauty.jpg"
              alt="Beauty and Wellness"
              className="sh-popular-card-img"
              style={{ objectPosition: '65% 8%' }}
              loading="eager"
            />
            <div className="sh-popular-card-icon-pill" style={{ backgroundColor: '#FFF1F2', color: '#E11D48' }}>
              <BeautySalonSvg size={18} color="#E11D48" />
            </div>
          </div>
          <div className="sh-popular-card-body">
            <div className="sh-popular-card-title">
              {language === 'hi' ? 'ब्यूटी व वेलनेस' : 'Beauty & Wellness'}
            </div>
            <div className="sh-popular-card-price-row">
              <span className="sh-popular-card-price">From ₹399</span>
              <span className="sh-popular-card-arrow-badge">
                <ArrowRight size={13} strokeWidth={2.5} />
              </span>
            </div>
          </div>
        </div>

        {/* 6. Appliance Repair */}
        <div
          className="sh-popular-card-rich"
          onClick={() => onNavigate('services', { category: 'appliances' })}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('services', { category: 'appliances' })}
        >
          <div className="sh-popular-card-media">
            <img
              src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301721/servicehub/static/services/appliance.jpg"
              alt="Appliance Repair Service"
              className="sh-popular-card-img"
              style={{ objectPosition: '48% 18%' }}
              loading="eager"
            />
            <div className="sh-popular-card-icon-pill" style={{ backgroundColor: '#FFF7ED', color: '#EA580C' }}>
              <ApplianceMachineSvg size={18} color="#EA580C" />
            </div>
          </div>
          <div className="sh-popular-card-body">
            <div className="sh-popular-card-title">
              {language === 'hi' ? 'उपकरण मरम्मत' : 'Appliance Repair'}
            </div>
            <div className="sh-popular-card-price-row">
              <span className="sh-popular-card-price">From ₹449</span>
              <span className="sh-popular-card-arrow-badge">
                <ArrowRight size={13} strokeWidth={2.5} />
              </span>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
};
