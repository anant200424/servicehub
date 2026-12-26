import React, { useState } from 'react';
import {
  X,
  Clock,
  ShieldCheck,
  CheckCircle,
  Star,
  Sparkles,
  ArrowRight,
  Info,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { Button } from './Button.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';

export interface ServiceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: any;
  onBookNow: (serviceId: string) => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  isOpen,
  onClose,
  service,
  onBookNow,
}) => {
  const { language, t } = useThemeLanguage();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PROCESS' | 'PRICING'>('OVERVIEW');

  if (!isOpen || !service) return null;

  const price = service.basePrice || service.price || 499;
  const duration = service.durationMinutes || service.duration || 60;
  const name = service.name || service.title || 'Professional Doorstep Service';
  const description = service.description || service.subtitle || 'Expert technician dispatched to your doorstep with guaranteed quality.';
  const image = service.imageUrl || service.image || 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1000/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(6px)',
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'sh-fade-in 200ms ease',
      }}
      onClick={onClose}
    >
      <div
        className="sh-card"
        style={{
          width: '100%',
          maxWidth: 720,
          maxHeight: '92vh',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--sh-radius-xl)',
          overflow: 'hidden',
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--sh-shadow-xl)',
          border: '1px solid var(--sh-border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Hero Image with Dark Gradient & Badges */}
        <div style={{ position: 'relative', height: 230, width: '100%', overflow: 'hidden' }}>
          <img
            src={image}
            alt={name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1000/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg';
            }}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.3) 60%, rgba(15, 23, 42, 0.6) 100%)',
            }}
          />

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 14,
              right: 14,
              background: 'rgba(15, 23, 42, 0.65)',
              border: 'none',
              color: '#FFFFFF',
              width: 36,
              height: 36,
              borderRadius: 'var(--sh-radius-full)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(4px)',
              transition: 'background 200ms ease',
            }}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

          {/* Top Badges */}
          <div style={{ position: 'absolute', top: 14, left: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                backgroundColor: 'rgba(233, 30, 99, 0.95)',
                color: '#FFFFFF',
                padding: '4px 12px',
                borderRadius: 'var(--sh-radius-full)',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Sparkles size={13} />
              <span>Verified Guarantee</span>
            </span>

            <span
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.75)',
                color: '#FFFFFF',
                padding: '4px 10px',
                borderRadius: 'var(--sh-radius-full)',
                fontSize: '0.75rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                backdropFilter: 'blur(4px)',
              }}
            >
              <Clock size={13} />
              <span>{duration} Mins Duration</span>
            </span>
          </div>

          {/* Bottom Title & Price Overlay */}
          <div style={{ position: 'absolute', bottom: 16, left: 20, right: 20, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Star size={15} color="#F59E0B" fill="#F59E0B" />
                <span style={{ color: '#FFFFFF', fontSize: '0.8125rem', fontWeight: 700 }}>4.92 / 5.0 (1,840+ verified reviews)</span>
              </div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#FFFFFF', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                {name}
              </h2>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <span style={{ fontSize: '0.75rem', color: '#E2E8F0', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Fixed Total
              </span>
              <span style={{ fontSize: '1.65rem', fontWeight: 800, color: '#FFFFFF' }}>
                ₹{price}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid var(--sh-border)',
            backgroundColor: 'var(--sh-bg-subtle)',
            padding: '0 16px',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('OVERVIEW')}
            style={{
              padding: '12px 18px',
              border: 'none',
              background: 'none',
              fontSize: '0.875rem',
              fontWeight: activeTab === 'OVERVIEW' ? 700 : 500,
              color: activeTab === 'OVERVIEW' ? 'var(--sh-primary)' : 'var(--sh-text-secondary)',
              borderBottom: activeTab === 'OVERVIEW' ? '2px solid var(--sh-primary)' : '2px solid transparent',
              cursor: 'pointer',
            }}
          >
            📋 {language === 'hi' ? 'इस Service के बारे में' : 'Overview & Scope'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PROCESS')}
            style={{
              padding: '12px 18px',
              border: 'none',
              background: 'none',
              fontSize: '0.875rem',
              fontWeight: activeTab === 'PROCESS' ? 700 : 500,
              color: activeTab === 'PROCESS' ? 'var(--sh-primary)' : 'var(--sh-text-secondary)',
              borderBottom: activeTab === 'PROCESS' ? '2px solid var(--sh-primary)' : '2px solid transparent',
              cursor: 'pointer',
            }}
          >
            🛠️ {language === 'hi' ? 'इस Service में क्या मिलेगा' : '3-Stage Execution Plan'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PRICING')}
            style={{
              padding: '12px 18px',
              border: 'none',
              background: 'none',
              fontSize: '0.875rem',
              fontWeight: activeTab === 'PRICING' ? 700 : 500,
              color: activeTab === 'PRICING' ? 'var(--sh-primary)' : 'var(--sh-text-secondary)',
              borderBottom: activeTab === 'PRICING' ? '2px solid var(--sh-primary)' : '2px solid transparent',
              cursor: 'pointer',
            }}
          >
            💰 {language === 'hi' ? 'कीमत की जानकारी' : 'Upfront Pricing'}
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {activeTab === 'OVERVIEW' && (
            <>
              <div>
                <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: 8, color: 'var(--sh-text-primary)' }}>
                  Service Description
                </h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  {description}
                </p>
              </div>

              {/* Key Inclusions Card */}
              <div
                style={{
                  backgroundColor: 'var(--sh-bg-subtle)',
                  borderRadius: 'var(--sh-radius-lg)',
                  padding: 16,
                  border: '1px solid var(--sh-border)',
                }}
              >
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle size={16} color="#059669" />
                  <span>What is Included in This Appointment</span>
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: 'var(--sh-text-secondary)' }}>
                    <CheckCircle size={14} color="#059669" /> Certified Specialist with ID Badge
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: 'var(--sh-text-secondary)' }}>
                    <CheckCircle size={14} color="#059669" /> Professional Tool Kit & Consumables
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: 'var(--sh-text-secondary)' }}>
                    <CheckCircle size={14} color="#059669" /> Complete Post-Service Cleanup
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: 'var(--sh-text-secondary)' }}>
                    <CheckCircle size={14} color="#059669" /> 7-Day Free Rework Warranty
                  </div>
                </div>
              </div>

              {/* Trust & Guarantee Banner */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  backgroundColor: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  borderRadius: 'var(--sh-radius-lg)',
                  padding: '14px 16px',
                }}
              >
                <ShieldCheck size={28} color="#2563EB" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1E40AF' }}>
                    ₹10,000 In-Home Damage Protection Policy
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#3B82F6', marginTop: 2 }}>
                    Every active booking on ServiceHub is automatically insured against accidental damage with zero paperwork.
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'PROCESS' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                {
                  step: '01',
                  title: 'Pre-Service Diagnostic & Safety Setup',
                  desc: 'Specialist arrives on time, displays biometric ID badge, sets up protective floor mats, and performs a 5-minute pre-work inspection.',
                },
                {
                  step: '02',
                  title: 'Authoritative Service Execution',
                  desc: 'High-precision execution using standardized industrial tools (high-pressure jet pumps, digital multimeters, or sanitized shears).',
                },
                {
                  step: '03',
                  title: 'Inspection, Cleanup & OTP Verification',
                  desc: 'Specialist cleans up the workstation, conducts performance testing in front of you, and concludes the job with OTP completion.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  style={{
                    display: 'flex',
                    gap: 14,
                    padding: 14,
                    borderRadius: 'var(--sh-radius-lg)',
                    border: '1px solid var(--sh-border)',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 'var(--sh-radius-md)',
                      backgroundColor: 'var(--sh-primary-light)',
                      color: 'var(--sh-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.9375rem',
                      flexShrink: 0,
                    }}
                  >
                    {item.step}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--sh-text-primary)' }}>
                      {item.title}
                    </h4>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--sh-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'PRICING' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  border: '1px solid var(--sh-border)',
                  borderRadius: 'var(--sh-radius-lg)',
                  padding: 16,
                  backgroundColor: '#FFFFFF',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--sh-border)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--sh-text-secondary)' }}>Base Professional Charge:</span>
                  <span style={{ fontWeight: 600 }}>₹{price}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--sh-border)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--sh-text-secondary)' }}>Consumables & Tool Sanitization:</span>
                  <span style={{ color: '#059669', fontWeight: 600 }}>Included (FREE)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--sh-border)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--sh-text-secondary)' }}>Damage Protection Cover (₹10,000):</span>
                  <span style={{ color: '#059669', fontWeight: 600 }}>Included (FREE)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--sh-border)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--sh-text-secondary)' }}>Safety & Convenience Fee:</span>
                  <span style={{ fontWeight: 600 }}>₹29</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, fontSize: '1.125rem', fontWeight: 800 }}>
                  <span style={{ color: 'var(--sh-text-primary)' }}>Authoritative Total:</span>
                  <span style={{ color: 'var(--sh-primary)' }}>₹{price + 29}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: 'var(--sh-text-muted)' }}>
                <Info size={14} />
                <span>Zero surge pricing guarantee. The price shown is the final authoritative amount payable.</span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--sh-border)',
            backgroundColor: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)', display: 'block' }}>
              {language === 'hi' ? 'कुल कीमत' : 'Payable Amount'}
            </span>
            <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--sh-primary)' }}>
              ₹{price}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" size="md" onClick={onClose}>
              {language === 'hi' ? 'बंद करें' : 'Close'}
            </Button>
            <Button
              variant="primary"
              size="md"
              iconRight={<ArrowRight size={16} />}
              onClick={() => {
                onClose();
                onBookNow(service.id || service._id);
              }}
            >
              {language === 'hi' ? 'अभी Book करें' : 'Book Now'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
