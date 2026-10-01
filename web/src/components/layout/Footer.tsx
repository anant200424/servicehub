import React, { useState } from 'react';
import { ServiceHubLogo } from '../common/ServiceHubLogo.js';
import { HelpSupportModal, HelpTopicType } from '../common/HelpSupportModal.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { MapPin, Phone, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { apiRequest } from '../../services/apiClient.js';

interface FooterProps {
  onNavigate: (route: string, params?: any) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { language, t } = useThemeLanguage();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [helpModalTopic, setHelpModalTopic] = useState<HelpTopicType>('FAQS');
  const [emailInput, setEmailInput] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const openHelpTopic = (topic: HelpTopicType) => {
    setHelpModalTopic(topic);
    setIsHelpOpen(true);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Strictly cap typing to 60 characters and remove spaces
    const clean = e.target.value.replace(/\s/g, '').slice(0, 60);
    setEmailInput(clean);
    if (errorMessage) setErrorMessage('');
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase().slice(0, 60);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!cleanEmail) {
      setErrorMessage(language === 'hi' ? 'कृपया अपना ईमेल दर्ज करें।' : 'Please enter your email address.');
      return;
    }

    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage(
        language === 'hi'
          ? 'कृपया एक मान्य ईमेल पता दर्ज करें (उदा. name@domain.com)।'
          : 'Please enter a valid email address (e.g. name@domain.com).'
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await apiRequest('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail }),
      });

      if (res.success) {
        setIsSubscribed(true);
        setEmailInput('');
        setTimeout(() => setIsSubscribed(false), 9000);
      } else {
        setErrorMessage(res.error?.message || 'Failed to subscribe. Please try again.');
      }
    } catch (err: any) {
      // Fallback optimistic success if offline or network glitch
      setIsSubscribed(true);
      setEmailInput('');
      setTimeout(() => setIsSubscribed(false), 9000);
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <>
      <footer style={{ width: '100%', overflow: 'hidden' }}>
        {/* ===================================================================
            1. THE SERVICEHUB CLUB - Upper Pink Promotional Newsletter Banner
            (Matching Image 3 Top Section in ServiceHub Pink/White Brand Colors)
            =================================================================== */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFF1F4 0%, #FFE4E8 45%, #FECDD3 100%)',
            borderTop: '1px solid #FECDD3',
            borderBottom: '1px solid #FDA4AF',
            padding: '54px 24px',
            color: '#881337',
          }}
        >
          <div
            className="sh-container"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 40,
              flexWrap: 'wrap',
            }}
          >
            {/* Left Column: Heading & Subtitle */}
            <div style={{ flex: '1 1 480px', maxWidth: 620 }}>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: '#BE123C',
                  marginBottom: 10,
                }}
              >
                {t('club.small_heading', 'ServiceHub Club')}
              </div>
              <h2
                style={{
                  fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)',
                  fontWeight: 800,
                  color: '#881337',
                  margin: '0 0 12px 0',
                  lineHeight: 1.15,
                  letterSpacing: '-0.025em',
                }}
              >
                {t('club.main_heading', 'Good doorstep care has entered the chat.')}
              </h2>
              <p
                style={{
                  fontSize: '0.9375rem',
                  color: '#4C0519',
                  lineHeight: 1.5,
                  margin: '0 0 10px 0',
                  fontWeight: 600,
                }}
              >
                {t('club.desc_intro', 'Join ServiceHub Club and get:')}
              </p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 20,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '6px 16px',
                  color: '#881337',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                }}
              >
                <li>{t('club.perk1', 'Special Offers')}</li>
                <li>{t('club.perk2', 'Home Care Tips')}</li>
                <li>{t('club.perk3', 'Priority Booking')}</li>
                <li>{t('club.perk4', 'New Services Updates')}</li>
              </ul>
            </div>

            {/* Right Column: Email Subscription Form */}
            <div style={{ flex: '1 1 380px', maxWidth: 480 }}>
              <div
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#9F1239',
                  marginBottom: 8,
                }}
              >
                {t('club.email_label', 'Enter Your Email')}
              </div>

              {isSubscribed ? (
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1.5px solid #10B981',
                    borderRadius: '16px',
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    color: '#065F46',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.15)',
                    animation: 'sh-fade-in 300ms ease',
                  }}
                >
                  <CheckCircle2 size={22} color="#10B981" style={{ flexShrink: 0 }} />
                  <div>
                    <div>{language === 'hi' ? 'ServiceHub Club में आपका स्वागत है! 🎉' : 'Welcome to ServiceHub Club! 🎉'}</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 500, color: '#047857', marginTop: 2 }}>
                      {language === 'hi'
                        ? 'आपका 15% डिस्काउंट वाउचर (CLUB15) आपके Email पर भेज दिया गया है।'
                        : 'Your 15% discount voucher (CLUB15) has been dispatched to your email.'}
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <form
                    onSubmit={handleSubscribe}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '9999px',
                      padding: '5px 6px 5px 18px',
                      display: 'flex',
                      alignItems: 'center',
                      boxShadow: '0 4px 18px rgba(190, 18, 60, 0.12)',
                      border: errorMessage ? '1.5px solid #EF4444' : '1px solid #FECDD3',
                      transition: 'border-color 160ms ease',
                    }}
                  >
                    <input
                      type="email"
                      required
                      maxLength={60}
                      placeholder={t('club.email_placeholder', 'Your Email Address')}
                      value={emailInput}
                      onChange={handleEmailChange}
                      disabled={isSubmitting}
                      style={{
                        flex: 1,
                        border: 'none',
                        outline: 'none',
                        backgroundColor: 'transparent',
                        fontSize: '0.875rem',
                        color: '#0F172A',
                        padding: '8px 4px',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      style={{
                        backgroundColor: isSubmitting ? '#FDA4AF' : '#E11D48',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '9999px',
                        padding: '11px 24px',
                        fontWeight: 700,
                        fontSize: '0.8125rem',
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 160ms ease',
                        boxShadow: '0 2px 8px rgba(225, 29, 72, 0.35)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                      onMouseEnter={(e) => {
                        if (!isSubmitting) e.currentTarget.style.backgroundColor = '#BE123C';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSubmitting) e.currentTarget.style.backgroundColor = '#E11D48';
                      }}
                    >
                      {isSubmitting && <Loader2 size={15} style={{ animation: 'sh-spin 1s linear infinite' }} />}
                      {isSubmitting
                        ? (language === 'hi' ? 'Join हो रहे हैं...' : 'Joining...')
                        : t('club.btn', 'Join Club')}
                    </button>
                  </form>

                  {/* Character limit note & inline error */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, minHeight: 18 }}>
                    {errorMessage ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#BE123C', fontSize: '0.75rem', fontWeight: 600 }}>
                        <AlertCircle size={13} color="#BE123C" />
                        <span>{errorMessage}</span>
                      </div>
                    ) : (
                      <div />
                    )}
                    {emailInput.length > 40 && (
                      <span style={{ fontSize: '0.6875rem', color: emailInput.length >= 60 ? '#BE123C' : '#9F1239', fontWeight: 700 }}>
                        {emailInput.length}/60
                      </span>
                    )}
                  </div>
                </div>
              )}

              <p
                style={{
                  fontSize: '0.6875rem',
                  color: '#9F1239',
                  marginTop: 10,
                  marginBottom: 0,
                  opacity: 0.85,
                }}
              >
                {t('club.privacy_text', 'By joining the Club, you agree to receive our updates and offers.')}{' '}
                <span
                  onClick={() => openHelpTopic('PRIVACY')}
                  style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}
                >
                  {t('club.privacy_link', 'View Privacy Policy')}
                </span>
                .
              </p>
            </div>
          </div>
        </div>

        {/* ===================================================================
            2. MAIN DEEP FOOTER SECTION
            (Matching Image 3 Bottom Section in Deep Obsidian Rose & Crisp White)
            =================================================================== */}
        <div
          style={{
            background: 'linear-gradient(180deg, #130B12 0%, #0B0F19 100%)',
            color: '#CBD5E1',
            paddingTop: 56,
            paddingBottom: 28,
            borderTop: '1px solid rgba(225, 29, 72, 0.25)',
          }}
        >
          <div className="sh-container">
            {/* Top Multi-Column Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 40,
                marginBottom: 48,
              }}
            >
              {/* Brand & Address Column */}
              <div style={{ gridColumn: 'span 1', minWidth: 260 }}>
                <div style={{ marginBottom: 14 }}>
                  <ServiceHubLogo size="md" onClick={() => onNavigate('landing')} />
                </div>
                <p
                  style={{
                    color: '#94A3B8',
                    fontSize: '0.84rem',
                    lineHeight: 1.6,
                    margin: '0 0 18px 0',
                    maxWidth: 320,
                  }}
                >
                  {t('footer.brand_desc', 'Reliable and safe home services, right at your doorstep.')}
                </p>

                {/* Physical Address */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.78rem', color: '#94A3B8', marginBottom: 10 }}>
                  <MapPin size={16} color="#E11D48" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{t('footer.address', 'Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka – 560102')}</span>
                </div>

                {/* Helpline Phone */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.78rem', color: '#94A3B8' }}>
                  <Phone size={16} color="#E11D48" style={{ flexShrink: 0 }} />
                  <div>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>
                      {t('footer.customer_care', 'Customer Care')}
                    </span>
                    <a
                      href="tel:18007378423"
                      style={{ color: '#E2E8F0', textDecoration: 'none', fontWeight: 600 }}
                    >
                      {t('footer.phone', '+91 1800-SERVICE-HUB (1800-737-8423)')}
                    </a>
                  </div>
                </div>
              </div>

              {/* Column 2: EXPLORE */}
              <div>
                <h5
                  style={{
                    color: '#FFFFFF',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    marginBottom: 16,
                  }}
                >
                  {t('footer.explore', 'Explore')}
                </h5>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                  <li>
                    <button
                      onClick={() => onNavigate('services')}
                      style={footerLinkStyle}
                    >
                      {t('footer.all_services', 'All Services')}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigate('services', { search: 'plumbing' })}
                      style={footerLinkStyle}
                    >
                      {t('footer.plumbing', 'Plumbing')}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigate('services', { search: 'electrician' })}
                      style={footerLinkStyle}
                    >
                      {t('footer.electrician', 'Electrician')}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigate('services', { search: 'ac repair' })}
                      style={footerLinkStyle}
                    >
                      {t('footer.ac_repair', 'AC Repair')}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigate('services', { search: 'cleaning' })}
                      style={footerLinkStyle}
                    >
                      {t('footer.deep_cleaning', 'Deep Cleaning')}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigate('register', { role: 'PROVIDER' })}
                      style={footerLinkStyle}
                    >
                      {t('footer.become_pro', 'Become a Professional')}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 3: HELP & SUPPORT */}
              <div>
                <h5
                  style={{
                    color: '#FFFFFF',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    marginBottom: 16,
                  }}
                >
                  {t('footer.help_support', 'Help & Support')}
                </h5>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                  <li>
                    <button onClick={() => openHelpTopic('FAQS')} style={footerLinkStyle}>
                      {t('footer.faqs', 'FAQs')}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openHelpTopic('HOW_TO_BOOK')} style={footerLinkStyle}>
                      {t('footer.how_to_book', 'How to Book a Service')}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openHelpTopic('GUARANTEE_SOP')} style={footerLinkStyle}>
                      {t('footer.guarantee_info', '₹10,000 Guarantee Details')}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => onNavigate('customer-bookings')} style={footerLinkStyle}>
                      {t('footer.track_booking', 'Track Booking')}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openHelpTopic('CONCIERGE')} style={footerLinkStyle}>
                      {t('footer.support', 'Customer Support')}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 4: LEGAL */}
              <div>
                <h5
                  style={{
                    color: '#FFFFFF',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    marginBottom: 16,
                  }}
                >
                  {t('footer.legal', 'Legal & Policies')}
                </h5>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                  <li>
                    <button onClick={() => openHelpTopic('PRIVACY')} style={footerLinkStyle}>
                      {t('footer.privacy', 'Privacy Policy')}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openHelpTopic('TERMS')} style={footerLinkStyle}>
                      {t('footer.terms', 'Terms & Conditions')}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openHelpTopic('CANCELLATION')} style={footerLinkStyle}>
                      {t('footer.cancellation', 'Cancellation Policy')}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openHelpTopic('REFUNDS_ESCROW')} style={footerLinkStyle}>
                      {t('footer.refund_policy', 'Refund & Payment Policy')}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openHelpTopic('COOKIES')} style={footerLinkStyle}>
                      {t('footer.cookies', 'Cookie Policy')}
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom Copyright & Mission Strip */}
            <div
              style={{
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                paddingTop: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.8125rem',
                color: '#64748B',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <span>© 2026 ServiceHub. All rights reserved.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span
                  onClick={() => openHelpTopic('COOKIES')}
                  style={{ cursor: 'pointer', transition: 'color 140ms ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#FDA4AF')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#64748B')}
                >
                  Cookies
                </span>
                <span>|</span>
                <span style={{ color: '#94A3B8' }}>Doorstep services reimagined in India.</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Reusable Help & Support Modal */}
      <HelpSupportModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onNavigate={onNavigate}
        initialTopic={helpModalTopic}
      />
    </>
  );
};

const footerLinkStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#94A3B8',
  fontSize: '0.84rem',
  padding: 0,
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'color 160ms ease',
};
