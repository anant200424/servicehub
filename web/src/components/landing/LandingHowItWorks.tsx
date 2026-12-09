import React from 'react';
import {
  ShieldCheck,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Search,
  User,
  Calendar,
} from 'lucide-react';

export interface LandingHowItWorksProps {
  language: string;
}

export const LandingHowItWorks: React.FC<LandingHowItWorksProps> = ({ language }) => {
  return (
    <>
      {/* 2.5 Platform Assurance & Guarantees Strip - Enterprise Trust Bar */}
      <section className="sh-container" style={{ marginTop: 40, marginBottom: 24 }}>
        <div className="sh-assurance-strip-v2">
          {/* Pillar 1 */}
          <div className="sh-assurance-item-v2">
            <div className="sh-assurance-icon-box" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', color: '#2563EB', border: '1px solid #BFDBFE' }}>
              <ShieldCheck size={24} strokeWidth={2.2} />
            </div>
            <div className="sh-assurance-text">
              <h4 className="sh-assurance-title">
                {language === 'hi' ? 'Verified Professionals' : '100% Verified Specialists'}
              </h4>
              <p className="sh-assurance-sub">
                {language === 'hi' ? 'हर Professional की जरूरी जांच की जाती है।' : 'Biometric & police verified pros'}
              </p>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="sh-assurance-item-v2">
            <div className="sh-assurance-icon-box" style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)', color: '#059669', border: '1px solid #A7F3D0' }}>
              <BadgeCheck size={24} strokeWidth={2.2} />
            </div>
            <div className="sh-assurance-text">
              <h4 className="sh-assurance-title">
                {language === 'hi' ? '30 दिन की Service Warranty' : '30-Day Service Warranty'}
              </h4>
              <p className="sh-assurance-sub">
                {language === 'hi' ? 'Service में कोई समस्या होने पर दोबारा Service या Refund का विकल्प।' : 'Free rework or 100% refund'}
              </p>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="sh-assurance-item-v2">
            <div className="sh-assurance-icon-box" style={{ background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)', color: '#EA580C', border: '1px solid #FED7AA' }}>
              <CheckCircle2 size={24} strokeWidth={2.2} />
            </div>
            <div className="sh-assurance-text">
              <h4 className="sh-assurance-title">
                {language === 'hi' ? 'साफ और तय कीमत' : 'Upfront Fixed Pricing'}
              </h4>
              <p className="sh-assurance-sub">
                {language === 'hi' ? 'पहले से कीमत देखें। कोई छुपा हुआ Charge नहीं।' : 'No surge or hidden charges'}
              </p>
            </div>
          </div>

          {/* Pillar 4 */}
          <div className="sh-assurance-item-v2">
            <div className="sh-assurance-icon-box" style={{ background: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)', color: '#7C3AED', border: '1px solid #DDD6FE' }}>
              <Clock size={24} strokeWidth={2.2} />
            </div>
            <div className="sh-assurance-text">
              <h4 className="sh-assurance-title">
                {language === 'hi' ? '60 मिनट तक Express Service' : '60-Min Express Arrival'}
              </h4>
              <p className="sh-assurance-sub">
                {language === 'hi' ? 'जरूरत पड़ने पर जल्दी Service पाएं।' : 'On-time guarantee & live tracking'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works (4 Clean Modern Steps with Watermark Numbers) */}
      <section className="sh-container" id="how-it-works-section" style={{ marginTop: 48, paddingTop: 16 }}>
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
          <span className="sh-section-tag-pill">
            {language === 'hi' ? 'सरल 4 Steps' : 'Easy 4 Steps'}
          </span>
          <h2 style={{ fontSize: 'clamp(1.75rem, 2.7vw, 2.3rem)', fontWeight: 800, margin: '4px 0 10px 0', color: 'var(--sh-text-primary)', letterSpacing: '-0.02em' }}>
            {language === 'hi' ? 'ServiceHub कैसे काम करता है?' : 'How It Works'}
          </h2>
          <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.96rem', margin: 0, lineHeight: 1.5 }}>
            {language === 'hi' ? 'सिर्फ 4 आसान Steps में अपनी Service Book करें।' : 'Get your home service done with total peace of mind in just 4 simple steps.'}
          </p>
        </div>

        <div className="sh-how-it-works-flow">
          {/* Step 1 */}
          <div className="sh-step-card-v2">
            <span className="sh-step-watermark-num">01</span>
            <div className="sh-step-icon-circle-v2">
              <Search size={24} strokeWidth={2.4} />
            </div>
            <h3 className="sh-step-title-v2">
              {language === 'hi' ? 'Service चुनें' : 'Choose a Service'}
            </h3>
            <p className="sh-step-desc-v2">
              {language === 'hi' ? 'अपनी जरूरत के अनुसार Service चुनें।' : 'Browse from 50+ verified home services and select what you need.'}
            </p>
          </div>

          {/* Step 2 */}
          <div className="sh-step-card-v2">
            <span className="sh-step-watermark-num">02</span>
            <div className="sh-step-icon-circle-v2">
              <User size={24} strokeWidth={2.4} />
            </div>
            <h3 className="sh-step-title-v2">
              {language === 'hi' ? 'Professional चुनें' : 'Select a Specialist'}
            </h3>
            <p className="sh-step-desc-v2">
              {language === 'hi' ? 'Professional की Profile, Rating और Reviews देखकर अपनी पसंद का Professional चुनें।' : 'Inspect verified profiles, transparent badges, and high user ratings.'}
            </p>
          </div>

          {/* Step 3 */}
          <div className="sh-step-card-v2">
            <span className="sh-step-watermark-num">03</span>
            <div className="sh-step-icon-circle-v2">
              <Calendar size={24} strokeWidth={2.4} />
            </div>
            <h3 className="sh-step-title-v2">
              {language === 'hi' ? 'Date और Time चुनें' : 'Pick Date & Time'}
            </h3>
            <p className="sh-step-desc-v2">
              {language === 'hi' ? 'अपने हिसाब से Date और Time चुनें या Express Service Book करें।' : 'Select an instant 60-minute express slot or schedule for your convenience.'}
            </p>
          </div>

          {/* Step 4 */}
          <div className="sh-step-card-v2">
            <span className="sh-step-watermark-num">04</span>
            <div className="sh-step-icon-circle-v2">
              <ShieldCheck size={24} strokeWidth={2.4} />
            </div>
            <h3 className="sh-step-title-v2">
              {language === 'hi' ? 'Booking Confirm करें' : 'Confirm & Enjoy'}
            </h3>
            <p className="sh-step-desc-v2">
              {language === 'hi' ? 'Payment करें और अपनी Booking Confirm करें। आपकी Service पर उपलब्ध Warranty का लाभ भी पाएं।' : 'Pay securely after job completion backed by our 30-day rework warranty.'}
            </p>
          </div>
        </div>
      </section>
    </>
  );
};
