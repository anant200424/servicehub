import React from 'react';
import {
  ShieldCheck,
  CreditCard,
  Headphones,
  Calendar,
  X,
  CheckCircle2,
  PhoneCall,
  ArrowRight,
} from 'lucide-react';

export type TrustModalTab = 'VERIFICATION' | 'PAYMENT' | 'SUPPORT' | 'BOOKING' | null;

export interface LandingTrustModalProps {
  activeTrustModalTab: TrustModalTab;
  setActiveTrustModalTab: (tab: TrustModalTab) => void;
  language: string;
  onNavigate: (route: string, params?: any) => void;
}

export const LandingTrustModal: React.FC<LandingTrustModalProps> = ({
  activeTrustModalTab,
  setActiveTrustModalTab,
  language,
  onNavigate,
}) => {
  if (!activeTrustModalTab) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: 20,
      }}
      onClick={() => setActiveTrustModalTab(null)}
    >
      <div
        style={{
          backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
          color: 'var(--sh-text-primary, #0F172A)',
          borderRadius: 20,
          width: '100%',
          maxWidth: 620,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          border: '1px solid var(--sh-border, #E2E8F0)',
          padding: 28,
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Close */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: 'var(--sh-primary-light, #FFF1F2)',
                color: 'var(--sh-primary, #E11D48)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--sh-primary-border, #FECDD3)',
              }}
            >
              {activeTrustModalTab === 'VERIFICATION' && <ShieldCheck size={24} />}
              {activeTrustModalTab === 'PAYMENT' && <CreditCard size={24} />}
              {activeTrustModalTab === 'SUPPORT' && <Headphones size={24} />}
              {activeTrustModalTab === 'BOOKING' && <Calendar size={24} />}
            </div>
            <div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', fontWeight: 800 }}>
                {activeTrustModalTab === 'VERIFICATION' && (language === 'hi' ? '5-स्तरीय विशेषज्ञ सत्यापन मानक' : '5-Tier Specialist Verification Standard')}
                {activeTrustModalTab === 'PAYMENT' && (language === 'hi' ? '100% एस्क्रो सुरक्षित डिजिटल भुगतान' : '100% Escrow Protected Digital Payments')}
                {activeTrustModalTab === 'SUPPORT' && (language === 'hi' ? '24/7 समर्पित ग्राहक हेल्पलाइन और कंसीयर्ज' : 'Dedicated 24/7 Concierge & Emergency Helpline')}
                {activeTrustModalTab === 'BOOKING' && (language === 'hi' ? '60-सेकंड एक्सप्रेस बुकिंग मानक' : '60-Second Express Booking SOP')}
              </h3>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--sh-text-secondary, #64748B)' }}>
                ServiceHub Enterprise Quality & Safety Guarantee
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTrustModalTab(null)}
            style={{
              background: 'none',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: 4,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body Content */}
        {activeTrustModalTab === 'VERIFICATION' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary, #475569)', lineHeight: 1.5, margin: 0 }}>
              Every technician entering your home is an accredited professional who has cleared all 5 levels of our strict national onboarding filter:
            </p>
            {[
              { title: 'Government ID & Biometric KYC', desc: 'Aadhaar, PAN card, and residential background vetted against official UIDAI databases.' },
              { title: 'Police Criminal Record Clearance', desc: 'Zero tolerance background check ensuring no pending litigation or criminal records.' },
              { title: '3+ Years Certified Trade Experience', desc: 'Practical trade skill vetting and tool inspections conducted by senior technical examiners.' },
              { title: 'Sanitized Uniform & Inspected Toolkits', desc: 'Standardized industrial-grade tools, calibrated testing kits, and protective uniforms.' },
              { title: 'Strict 4.8★ Rating Floor', desc: 'Customer ratings are tracked continuously. Technicians falling below 4.7★ undergo immediate retraining.' },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
                  border: '1px solid var(--sh-border, #E2E8F0)',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                <CheckCircle2 size={18} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--sh-text-primary, #0F172A)' }}>
                    {idx + 1}. {item.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-secondary, #64748B)', marginTop: 2 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTrustModalTab === 'PAYMENT' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary, #475569)', lineHeight: 1.5, margin: 0 }}>
              Funds are secured via Razorpay and held in escrow. The specialist is paid only after you are 100% satisfied:
            </p>
            {[
              { title: 'Zero Upfront Payment Risk', desc: 'Your money is authorized into a regulated escrow account and never paid to the provider ahead of service.' },
              { title: '4-Digit Completion OTP Authorization', desc: 'Payment is released only when the job is done and you share your private 4-digit OTP.' },
              { title: '100% Instant Refund Policy', desc: 'Cancel with zero cancellation penalty up to 2 hours before the appointment for an instant refund.' },
              { title: '₹10,000 In-Home Protection Guarantee', desc: 'Accidental damage or component failures within 30 days are covered up to ₹10,000 by ServiceHub.' },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
                  border: '1px solid var(--sh-border, #E2E8F0)',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                <CheckCircle2 size={18} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--sh-text-primary, #0F172A)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-secondary, #64748B)', marginTop: 2 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTrustModalTab === 'SUPPORT' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary, #475569)', lineHeight: 1.5, margin: 0 }}>
              Direct access to dedicated human concierge agents and our verified AI assistant 24 hours a day, 7 days a week:
            </p>
            <div style={{ padding: 16, borderRadius: 12, backgroundColor: '#FFF1F2', border: '1px solid #FECDD3' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#E11D48', textTransform: 'uppercase', marginBottom: 4 }}>
                Toll-Free National Helpline
              </div>
              <a
                href="tel:18007378423"
                style={{ fontSize: '1.25rem', fontWeight: 800, color: '#9F1239', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <PhoneCall size={20} color="#E11D48" />
                <span>1800-SERVICE-HUB (1800-737-8423)</span>
              </a>
              <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 4 }}>
                Free from any mobile or landline across India. Priority routing for active service bookings.
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 10, backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)', border: '1px solid var(--sh-border, #E2E8F0)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--sh-text-primary, #0F172A)' }}>
                ⚡ 15-Minute Emergency Ticket SLA
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-secondary, #64748B)', marginTop: 2 }}>
                For critical emergencies like water pipe bursts or major electrical short-circuits, master technicians are dispatched within 15 minutes.
              </div>
            </div>
          </div>
        )}

        {activeTrustModalTab === 'BOOKING' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary, #475569)', lineHeight: 1.5, margin: 0 }}>
              Book any verified home service in under 60 seconds with complete transparency:
            </p>
            {[
              { step: '1', title: 'Select Service & View Fixed Pricing', desc: 'Browse our catalog of 50+ services with itemized upfront pricing and zero hidden fees.' },
              { step: '2', title: 'Pick Guaranteed 2-Hour Arrival Slot', desc: 'Choose a date and hourly window that suits your schedule. Same-day appointments available.' },
              { step: '3', title: 'Confirm Address & Escrow Payment', desc: 'Pay securely via UPI, Card, or Netbanking. Funds stay in escrow until job completion.' },
              { step: '4', title: 'Specialist Arrival & 4-Digit Security OTP', desc: 'Verify technician photo ID badge upon arrival and share OTP only when satisfied.' },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
                  border: '1px solid var(--sh-border, #E2E8F0)',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    backgroundColor: '#E11D48',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {item.step}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--sh-text-primary, #0F172A)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--sh-text-secondary, #64748B)', marginTop: 2 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Footer Actions */}
        <div style={{ display: 'flex', gap: 10, marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--sh-border, #E2E8F0)' }}>
          <button
            type="button"
            onClick={() => setActiveTrustModalTab(null)}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: 10,
              border: '1px solid var(--sh-border, #E2E8F0)',
              backgroundColor: 'transparent',
              color: 'var(--sh-text-secondary, #64748B)',
              fontWeight: 600,
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              const currentTab = activeTrustModalTab;
              setActiveTrustModalTab(null);
              if (currentTab === 'SUPPORT') {
                window.dispatchEvent(new CustomEvent('open-servicehub-chatbot', { detail: { query: 'I need customer support' } }));
              } else {
                onNavigate('services');
              }
            }}
            style={{
              flex: 1.5,
              padding: '10px 16px',
              borderRadius: 10,
              border: 'none',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.84rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <span>{activeTrustModalTab === 'SUPPORT' ? 'Chat with AI Concierge' : 'Browse Verified Services'}</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
