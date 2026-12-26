import React from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';

export interface LandingTestimonialsProps {
  language: string;
  onNavigate: (route: string, params?: any) => void;
  testimonialIndex: number;
  setTestimonialIndex: React.Dispatch<React.SetStateAction<number>>;
}

export const LandingTestimonials: React.FC<LandingTestimonialsProps> = ({
  language,
  onNavigate,
  testimonialIndex,
  setTestimonialIndex,
}) => {
  return (
    <>
      {/* 5. What Our Customers Say / Trusted by Thousands matching Mockup */}
      <section className="sh-container" style={{ marginTop: 76 }}>
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
          <span className="sh-section-tag-pill">
            {language === 'hi' ? 'हमारे Customers क्या कहते हैं?' : 'What Our Customers Say'}
          </span>
          <h2 style={{ fontSize: 'clamp(1.75rem, 2.7vw, 2.3rem)', fontWeight: 800, margin: '4px 0 8px 0', color: 'var(--sh-text-primary)', letterSpacing: '-0.02em' }}>
            {language === 'hi' ? 'हमारे Customers क्या कहते हैं?' : 'Trusted by Thousands'}
          </h2>
          <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.96rem', margin: 0 }}>
            {language === 'hi' ? 'हमारे Customers ने ServiceHub के साथ अपने अनुभव साझा किए हैं।' : 'Real verified stories from homeowners across the country.'}
          </p>
        </div>

        {/* 3 Review Cards matching Mockup */}
        <div className="sh-testimonials-row">
          {/* Card 1 */}
          <div className="sh-testimonial-exact-card">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src="https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_120/v1798301797/servicehub/catalog/photo-1573496359142-b8d87734a5a2.jpg"
                    alt="Priya Sharma"
                    style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--sh-text-primary)' }}>Priya Sharma</span>
                      <span className="sh-verified-badge">
                        <Check size={10} strokeWidth={3} /> {language === 'hi' ? 'Verified Customer' : 'Verified'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-muted)', marginTop: 2 }}>📍 Bangalore</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#F59E0B', fontSize: '0.88rem', fontWeight: 800 }}>
                  <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
                  <span style={{ marginLeft: 4, color: 'var(--sh-text-primary)' }}>5.0</span>
                </div>
              </div>
              <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, fontStyle: 'italic', margin: 0 }}>
                {language === 'hi'
                  ? '“बहुत अच्छी Service मिली। Electrician समय पर आए और समस्या जल्दी ठीक कर दी। मैं ServiceHub को जरूर दोबारा इस्तेमाल करूंगी।”'
                  : '“Excellent service! The electrician arrived right on time and fixed the short-circuit issue cleanly. Highly recommended!”'}
              </p>
            </div>
            <div style={{ marginTop: 20 }}>
              <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 9999, backgroundColor: '#F5F3FF', color: '#7C3AED', fontSize: '0.76rem', fontWeight: 700, border: '1px solid #EDE9FE' }}>
                Electrical Repair
              </span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="sh-testimonial-exact-card">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src="https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_120/v1798301775/servicehub/catalog/photo-1507003211169-0a1dd7228f2d.jpg"
                    alt="Rahul Verma"
                    style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--sh-text-primary)' }}>Rahul Verma</span>
                      <span className="sh-verified-badge">
                        <Check size={10} strokeWidth={3} /> {language === 'hi' ? 'Verified Customer' : 'Verified'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-muted)', marginTop: 2 }}>📍 Delhi NCR</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#F59E0B', fontSize: '0.88rem', fontWeight: 800 }}>
                  <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
                  <span style={{ marginLeft: 4, color: 'var(--sh-text-primary)' }}>4.9</span>
                </div>
              </div>
              <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, fontStyle: 'italic', margin: 0 }}>
                {language === 'hi'
                  ? '“Plumber बहुत Professional थे और उन्होंने काम अच्छी तरह किया। Service से मैं काफी खुश हूं।”'
                  : '“Very professional and polite plumbing technician. Arrived with full tool set and fixed the concealed leak.”'}
              </p>
            </div>
            <div style={{ marginTop: 20 }}>
              <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 9999, backgroundColor: '#FFF1F2', color: '#E11D48', fontSize: '0.76rem', fontWeight: 700, border: '1px solid #FFE4E8' }}>
                Plumbing Service
              </span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="sh-testimonial-exact-card">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src="https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_120/v1798301784/servicehub/catalog/photo-1534528741775-53994a69daeb.jpg"
                    alt="Sneha Patel"
                    style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--sh-text-primary)' }}>Sneha Patel</span>
                      <span className="sh-verified-badge">
                        <Check size={10} strokeWidth={3} /> {language === 'hi' ? 'Verified Customer' : 'Verified'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-muted)', marginTop: 2 }}>📍 Mumbai</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#F59E0B', fontSize: '0.88rem', fontWeight: 800 }}>
                  <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
                  <span style={{ marginLeft: 4, color: 'var(--sh-text-primary)' }}>4.9</span>
                </div>
              </div>
              <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, fontStyle: 'italic', margin: 0 }}>
                {language === 'hi'
                  ? '“Cleaning Service बहुत अच्छी थी। मेरा घर बिल्कुल साफ हो गया। मेरा अनुभव बहुत अच्छा रहा।”'
                  : '“The deep cleaning team was phenomenal. Every corner was sanitized thoroughly. Seamless experience!”'}
              </p>
            </div>
            <div style={{ marginTop: 20 }}>
              <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 9999, backgroundColor: '#EFF6FF', color: '#2563EB', fontSize: '0.76rem', fontWeight: 700, border: '1px solid #DBEAFE' }}>
                Deep Home Cleaning
              </span>
            </div>
          </div>
        </div>

        {/* Carousel Indicators / Navigation Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 24 }}>
          <button
            onClick={() => setTestimonialIndex((prev) => (prev > 0 ? prev - 1 : 2))}
            style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid #E5E7EB', background: 'var(--sh-bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--sh-text-secondary)' }}
            aria-label="Previous Testimonials"
          >
            <ChevronLeft size={16} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                onClick={() => setTestimonialIndex(idx)}
                style={{
                  width: testimonialIndex === idx ? 20 : 6,
                  height: 6,
                  borderRadius: 9999,
                  backgroundColor: testimonialIndex === idx ? '#E11D48' : '#CBD5E1',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              />
            ))}
          </div>
          <button
            onClick={() => setTestimonialIndex((prev) => (prev < 2 ? prev + 1 : 0))}
            style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid #E5E7EB', background: 'var(--sh-bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--sh-text-secondary)' }}
            aria-label="Next Testimonials"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
};

export { LandingBottomCta } from './LandingBottomCta.js';

