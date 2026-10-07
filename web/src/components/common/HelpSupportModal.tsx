import React, { useState, useEffect } from 'react';
import { Modal } from './Modal.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { CreateTicketModal } from '../support/CreateTicketModal.js';
import {
  PhoneCall,
  MessageCircle,
  ShieldCheck,
  FileText,
  Search,
  HelpCircle,
  BookOpen,
  Scale,
  RotateCcw,
  CreditCard,
  Cookie,
  Lock,
  Headphones,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';

export type HelpTopicType =
  | 'FAQS'
  | 'HOW_TO_BOOK'
  | 'GUARANTEE_SOP'
  | 'CONCIERGE'
  | 'PRIVACY'
  | 'TERMS'
  | 'CANCELLATION'
  | 'REFUNDS_ESCROW'
  | 'COOKIES';

interface HelpSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (route: string, params?: any) => void;
  initialTopic?: HelpTopicType;
}

export const HelpSupportModal: React.FC<HelpSupportModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  initialTopic = 'FAQS',
}) => {
  const { theme, language } = useThemeLanguage();
  const isDark = theme === 'dark';
  const [activeTopic, setActiveTopic] = useState<HelpTopicType>(initialTopic);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);

  useEffect(() => {
    if (initialTopic) {
      setActiveTopic(initialTopic);
    }
  }, [initialTopic, isOpen]);

  const topicsList: { id: HelpTopicType; label: string; icon: React.ReactNode }[] = [
    { id: 'FAQS', label: 'FAQs', icon: <HelpCircle size={15} /> },
    { id: 'HOW_TO_BOOK', label: 'How to Book', icon: <BookOpen size={15} /> },
    { id: 'GUARANTEE_SOP', label: '₹10,000 Guarantee', icon: <ShieldCheck size={15} /> },
    { id: 'CONCIERGE', label: 'Concierge Desk', icon: <Headphones size={15} /> },
    { id: 'PRIVACY', label: 'Privacy Policy', icon: <Lock size={15} /> },
    { id: 'TERMS', label: 'Terms of Service', icon: <Scale size={15} /> },
    { id: 'CANCELLATION', label: 'Cancellation Policy', icon: <RotateCcw size={15} /> },
    { id: 'REFUNDS_ESCROW', label: 'Refunds & Escrow', icon: <CreditCard size={15} /> },
    { id: 'COOKIES', label: 'Cookie Policy', icon: <Cookie size={15} /> },
  ];

  const quickFaqs = [
    {
      q: 'How does ServiceHub guarantee technician reliability?',
      a: 'Every specialist undergoes government Aadhaar/PAN KYC verification, police criminal background checks, and a rigorous 3-stage practical trade audit before being assigned to bookings.',
    },
    {
      q: 'What is covered under the ₹10,000 Damage Protection Cover?',
      a: 'In the rare event of accidental property damage during an active service booking, ServiceHub covers genuine repair or replacement costs up to ₹10,000 with zero deductible and a 48-hour resolution turnaround.',
    },
    {
      q: 'How do automated refunds work for cancellations?',
      a: 'If you cancel up to 2 hours before your scheduled appointment, 100% of your booking amount is instantly released from escrow and credited to your original payment method or wallet within 2-4 hours.',
    },
    {
      q: 'Can I reschedule an appointment without penalty?',
      a: 'Yes! You can reschedule up to 2 hours prior to your scheduled slot directly from your Bookings tab with zero rescheduling fee.',
    },
    {
      q: 'How does the 4-digit Service Completion OTP work?',
      a: 'Technicians can only mark a service completed once you provide your personal 4-digit OTP. Never share your OTP until you are 100% satisfied with the work executed.',
    },
    {
      q: 'What payment modes are supported on ServiceHub?',
      a: 'We support UPI (Google Pay, PhonePe, Paytm), Visa/Mastercard/RuPay credit & debit cards, NetBanking from all major Indian banks, and ServiceHub Wallet Escrow.',
    },
  ];

  const filteredFaqs = searchTerm
    ? quickFaqs.filter(
        (f) =>
          f.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
          f.a.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : quickFaqs;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        activeTopic === 'FAQS'
          ? 'Frequently Asked Questions & Answers'
          : activeTopic === 'HOW_TO_BOOK'
          ? 'How ServiceHub Works: Doorstep Booking Guide'
          : activeTopic === 'GUARANTEE_SOP'
          ? '₹10,000 Property Protection Guarantee SOP'
          : activeTopic === 'CONCIERGE'
          ? '24/7 Priority Support & Concierge Desk'
          : activeTopic === 'PRIVACY'
          ? 'ServiceHub Privacy Charter & DPDPA Compliance'
          : activeTopic === 'TERMS'
          ? 'Terms of Service & Platform Governance'
          : activeTopic === 'CANCELLATION'
          ? 'Cancellation & Rescheduling Fair Policy'
          : activeTopic === 'REFUNDS_ESCROW'
          ? '100% Escrow Protection & Automatic Refund Matrix'
          : 'Cookie Policy & Data Transparency'
      }
      maxWidth="780px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Horizontal Scrollable Category / Topic Navigation Pills */}
        <div
          style={{
            display: 'flex',
            gap: 6,
            overflowX: 'auto',
            paddingBottom: 8,
            borderBottom: '1px solid var(--sh-border)',
            scrollbarWidth: 'none',
          }}
        >
          {topicsList.map((t) => {
            const isActive = activeTopic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTopic(t.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 13px',
                  borderRadius: 20,
                  fontSize: '0.78rem',
                  fontWeight: isActive ? 800 : 600,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  border: isActive ? '1px solid #E11D48' : '1px solid var(--sh-border)',
                  backgroundColor: isActive ? '#FFF1F2' : 'var(--sh-bg-canvas)',
                  color: isActive ? '#E11D48' : 'var(--sh-text-secondary)',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* ===================================================================
            TOPIC 1: FAQS
            =================================================================== */}
        {activeTopic === 'FAQS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 12px',
                backgroundColor: 'var(--sh-bg-subtle, #F8FAFC)',
                borderRadius: 10,
                border: '1px solid var(--sh-border, #E2E8F0)',
              }}
            >
              <Search size={16} color="var(--sh-text-muted, #94A3B8)" />
              <input
                type="text"
                placeholder="Search FAQs (e.g. refund, insurance, technician, cancel)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  background: 'none',
                  outline: 'none',
                  width: '100%',
                  fontSize: '0.84rem',
                  color: 'var(--sh-text-primary, #0F172A)',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 360, overflowY: 'auto', paddingRight: 4 }}>
              {filteredFaqs.map((faq, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '14px 16px',
                    backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
                    border: '1px solid var(--sh-border, #E2E8F0)',
                    borderRadius: 12,
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--sh-text-primary, #0F172A)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <HelpCircle size={16} color="#E11D48" style={{ flexShrink: 0 }} />
                    <span>{faq.q}</span>
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--sh-text-secondary, #475569)', lineHeight: 1.6, paddingLeft: 24 }}>
                    {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            TOPIC 2: HOW TO BOOK
            =================================================================== */}
        {activeTopic === 'HOW_TO_BOOK' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--sh-text-secondary)', lineHeight: 1.5 }}>
              Booking a certified technician on ServiceHub takes less than 60 seconds with our seamless 4-step guaranteed flow:
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #FECDD3', backgroundColor: '#FFF1F2' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#BE123C', fontSize: '0.88rem', marginBottom: 4 }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#E11D48', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem' }}>1</span>
                  Select Service & Specialty
                </div>
                <div style={{ fontSize: '0.78rem', color: '#881337', lineHeight: 1.5 }}>
                  Choose from 50+ categories including plumbing, electrical, salon, cleaning, and appliance repair with clear fixed rate cards.
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #BBF7D0', backgroundColor: '#F0FDF4' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#15803D', fontSize: '0.88rem', marginBottom: 4 }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#10B981', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem' }}>2</span>
                  Select Time Slot & Address
                </div>
                <div style={{ fontSize: '0.78rem', color: '#14532D', lineHeight: 1.5 }}>
                  Pick your preferred 2-hour window (from 8:00 AM to 9:00 PM) and set your delivery address or live GPS location.
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #BFDBFE', backgroundColor: '#EFF6FF' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#1D4ED8', fontSize: '0.88rem', marginBottom: 4 }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#2563EB', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem' }}>3</span>
                  Secure Escrow Payment
                </div>
                <div style={{ fontSize: '0.78rem', color: '#1E3A8A', lineHeight: 1.5 }}>
                  Pay securely via UPI, Card, or Wallet. Your payment is held safely in escrow and is NOT disbursed until you approve the job.
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #DDD6FE', backgroundColor: '#F5F3FF' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#6D28D9', fontSize: '0.88rem', marginBottom: 4 }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#7C3AED', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem' }}>4</span>
                  Live Dispatch & OTP Sign-off
                </div>
                <div style={{ fontSize: '0.78rem', color: '#4C1D95', lineHeight: 1.5 }}>
                  Track your specialist in real time. Once work is complete and verified, share your 4-digit OTP to release payment.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onNavigate) onNavigate('services');
                }}
                className="sh-btn sh-btn-primary"
                style={{ padding: '8px 16px', fontSize: '0.82rem' }}
              >
                Explore Services Catalog →
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================
            TOPIC 3: GUARANTEE SOP
            =================================================================== */}
        {activeTopic === 'GUARANTEE_SOP' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ padding: 16, borderRadius: 12, backgroundColor: '#FFF1F2', border: '1px solid #FECDD3', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <ShieldCheck size={28} color="#E11D48" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '0.98rem', fontWeight: 800, color: '#9F1239' }}>
                  Standard Operating Procedure: ₹10,000 Property Cover
                </h4>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#881337', lineHeight: 1.5 }}>
                  ServiceHub operates India’s foremost comprehensive in-home service protection charter. If any accidental property damage occurs during verified doorstep execution, you are insured up to ₹10,000.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.82rem', color: 'var(--sh-text-secondary)', lineHeight: 1.6 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <CheckCircle2 size={16} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Coverage Scope:</strong> Accidental damage to tiles, plumbing pipes, electrical fixtures, walls, or client equipment during active service.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <CheckCircle2 size={16} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Reporting Window:</strong> Claims must be initiated within 48 hours of service completion with photo/video evidence.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <CheckCircle2 size={16} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Zero Deductible:</strong> 100% of the approved claim amount is reimbursed directly to your bank account or wallet.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <CheckCircle2 size={16} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Resolution SLA:</strong> Our technical assessment team evaluates and issues payout within 48 business hours.</span>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TOPIC 4: CONCIERGE & SUPPORT
            =================================================================== */}
        {activeTopic === 'CONCIERGE' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 16, borderRadius: 12, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <span className="sh-live-pulse-dot" style={{ backgroundColor: '#10B981' }} />
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>
                    Concierge Agents Live Now
                  </span>
                </div>
                <h4 style={{ margin: '0 0 2px 0', fontSize: '1.1rem', fontWeight: 800 }}>1800-SERVICE-HUB</h4>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--sh-text-muted)' }}>Toll-Free Helpline • 24 hours a day, 7 days a week</p>
              </div>
              <a
                href="tel:18007378423"
                className="sh-btn sh-btn-primary"
                style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
              >
                <PhoneCall size={15} /> Call Toll-Free
              </a>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              <a
                href="https://wa.me/919876543210?text=Hello%20ServiceHub%20Concierge,%20I%20need%20priority%20support"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 14,
                  borderRadius: 12,
                  border: '1px solid #86EFAC',
                  backgroundColor: '#F0FDF4',
                  textDecoration: 'none',
                  color: '#14532D',
                }}
              >
                <MessageCircle size={24} color="#16A34A" />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>WhatsApp VIP Concierge</div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>Instant chat response in &lt; 2 minutes</div>
                </div>
              </a>

              <div
                onClick={() => {
                  setIsCreateTicketOpen(true);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 14,
                  borderRadius: 12,
                  border: '1px solid var(--sh-border)',
                  backgroundColor: 'var(--sh-bg-surface)',
                  cursor: 'pointer',
                }}
              >
                <FileText size={24} color="#E11D48" />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>Priority Ticket Submission</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)' }}>Link an active booking ID for quick investigation</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TOPIC 5: PRIVACY POLICY
            =================================================================== */}
        {activeTopic === 'PRIVACY' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 360, overflowY: 'auto', fontSize: '0.8125rem', color: 'var(--sh-text-secondary)', lineHeight: 1.6, paddingRight: 6 }}>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: 'var(--sh-text-primary)', fontWeight: 800 }}>
              1. Digital Personal Data Protection Act (DPDPA 2023) Compliance
            </h4>
            <p style={{ margin: 0 }}>
              ServiceHub collects your name, mobile number, delivery address, and device metadata strictly to fulfill doorstep services, dispatch certified providers, and process escrow payments. We adhere rigorously to the India Digital Personal Data Protection Act (DPDPA 2023) and GDPR standards.
            </p>
            <h4 style={{ margin: '8px 0 4px 0', fontSize: '0.95rem', color: 'var(--sh-text-primary)', fontWeight: 800 }}>
              2. Zero Third-Party Monetization
            </h4>
            <p style={{ margin: 0 }}>
              We will never sell, lease, or monetize your contact or location details to marketing aggregators or telemarketers. Your location coordinates are strictly shared with the assigned specialist during their active transit window.
            </p>
            <h4 style={{ margin: '8px 0 4px 0', fontSize: '0.95rem', color: 'var(--sh-text-primary)', fontWeight: 800 }}>
              3. Encryption & Right to Eradication
            </h4>
            <p style={{ margin: 0 }}>
              All stored payment tokens and passwords are encrypted using AES-256 and Argon2/bcrypt algorithms. You maintain the legal right to request complete account eradication and data anonymization by contacting privacy@servicehub.com.
            </p>
          </div>
        )}

        {/* ===================================================================
            TOPIC 6: TERMS OF SERVICE
            =================================================================== */}
        {activeTopic === 'TERMS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 360, overflowY: 'auto', fontSize: '0.8125rem', color: 'var(--sh-text-secondary)', lineHeight: 1.6, paddingRight: 6 }}>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: 'var(--sh-text-primary)', fontWeight: 800 }}>
              1. Platform Nature & Service Mediation
            </h4>
            <p style={{ margin: 0 }}>
              ServiceHub Technologies Private Limited provides a marketplace platform connecting independent verified trade professionals with consumers. ServiceHub coordinates scheduling, automated payments, dispute mediation, and quality audits.
            </p>
            <h4 style={{ margin: '8px 0 4px 0', fontSize: '0.95rem', color: 'var(--sh-text-primary)', fontWeight: 800 }}>
              2. Fair Treatment & Workplace Code
            </h4>
            <p style={{ margin: 0 }}>
              Both customers and service providers agree to interact with dignity and respect. Verbal abuse, harassment, or unsafe work environments will lead to immediate account termination and police referral.
            </p>
            <h4 style={{ margin: '8px 0 4px 0', fontSize: '0.95rem', color: 'var(--sh-text-primary)', fontWeight: 800 }}>
              3. Jurisdiction & Dispute Resolution
            </h4>
            <p style={{ margin: 0 }}>
              These terms are governed by the laws of the Republic of India. Any unresolved dispute arising out of or related to these terms shall be subject to the exclusive jurisdiction of the competent courts in Bengaluru, Karnataka.
            </p>
          </div>
        )}

        {/* ===================================================================
            TOPIC 7: CANCELLATION POLICY
            =================================================================== */}
        {activeTopic === 'CANCELLATION' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div style={{ padding: 14, borderRadius: 12, backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                <div style={{ fontWeight: 800, color: '#15803D', fontSize: '0.88rem', marginBottom: 4 }}>
                  &gt; 2 Hours Before Slot
                </div>
                <div style={{ fontSize: '0.8rem', color: '#166534', lineHeight: 1.5 }}>
                  <strong>100% Free Cancellation:</strong> Full refund credited instantly to your original payment method or wallet. Zero deduction.
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, backgroundColor: '#FFFBEB', border: '1px solid #FDE68A' }}>
                <div style={{ fontWeight: 800, color: '#B45309', fontSize: '0.88rem', marginBottom: 4 }}>
                  Within 2 Hours / En Route
                </div>
                <div style={{ fontSize: '0.8rem', color: '#92400E', lineHeight: 1.5 }}>
                  <strong>Flat ₹50 Transit Fee:</strong> If cancelled after a provider is in transit, a nominal ₹50 travel compensation is retained; remainder refunded.
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                <div style={{ fontWeight: 800, color: '#1D4ED8', fontSize: '0.88rem', marginBottom: 4 }}>
                  Provider Delay &gt; 15 Mins
                </div>
                <div style={{ fontSize: '0.8rem', color: '#1E40AF', lineHeight: 1.5 }}>
                  <strong>100% Refund + ₹100 Credit:</strong> If your specialist arrives more than 15 minutes late without prior notice, cancel free with a ₹100 apology credit.
                </div>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--sh-text-muted)' }}>
              Cancellations can be made with 1-click directly inside the active booking page.
            </p>
          </div>
        )}

        {/* ===================================================================
            TOPIC 8: REFUNDS & ESCROW
            =================================================================== */}
        {activeTopic === 'REFUNDS_ESCROW' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ padding: 14, borderRadius: 12, backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', display: 'flex', alignItems: 'center', gap: 12 }}>
              <CreditCard size={28} color="#2563EB" style={{ flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#1E3A8A' }}>
                  100% Escrow Protection Guarantee
                </div>
                <div style={{ fontSize: '0.78rem', color: '#1D4ED8', lineHeight: 1.5 }}>
                  When you pay for a booking, funds are locked safely in an RBI-compliant escrow account. The provider is only remunerated AFTER you inspect the job and enter your 4-digit verification OTP.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.8125rem', color: 'var(--sh-text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)' }}>
                <span><strong>UPI (GPay / PhonePe / Paytm):</strong></span>
                <span style={{ color: '#10B981', fontWeight: 700 }}>Instant to 2 Hours</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)' }}>
                <span><strong>ServiceHub Wallet:</strong></span>
                <span style={{ color: '#10B981', fontWeight: 700 }}>Instant (0 Seconds)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, backgroundColor: 'var(--sh-bg-canvas)', border: '1px solid var(--sh-border)' }}>
                <span><strong>Credit & Debit Cards:</strong></span>
                <span style={{ color: 'var(--sh-text-secondary)', fontWeight: 600 }}>2 to 4 Business Days</span>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TOPIC 9: COOKIE POLICY
            =================================================================== */}
        {activeTopic === 'COOKIES' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.8125rem', color: 'var(--sh-text-secondary)', lineHeight: 1.6 }}>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: 'var(--sh-text-primary)', fontWeight: 800 }}>
              Essential Platform Cookies Only
            </h4>
            <p style={{ margin: 0 }}>
              ServiceHub utilizes secure HTTP cookies and local storage exclusively for essential user functions: maintaining your authenticated login token, remembering your preferred dark/light theme, storing language preference (Hindi/English), and holding your cart.
            </p>
            <div style={{ padding: 12, borderRadius: 10, backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', color: '#166534' }}>
              ✓ <strong>Zero Intrusive Tracking:</strong> We do NOT employ third-party ad retargeting cookies, cross-site trackers, or behavioral profiling scripts.
            </div>
          </div>
        )}

        {/* Bottom Universal Footer Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 12,
            borderTop: '1px solid var(--sh-border)',
            fontSize: '0.8125rem',
            color: 'var(--sh-text-muted)',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} color="#E11D48" />
            <span>ServiceHub Certified Platform Operations • Bengaluru, India</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sh-btn sh-btn-outline"
            style={{ padding: '6px 14px', fontSize: '0.8rem' }}
          >
            Close
          </button>
        </div>
      </div>

      <CreateTicketModal
        isOpen={isCreateTicketOpen}
        onClose={() => setIsCreateTicketOpen(false)}
        onTicketCreated={() => {
          setIsCreateTicketOpen(false);
          onClose();
        }}
        isDark={isDark}
      />
    </Modal>
  );
};
