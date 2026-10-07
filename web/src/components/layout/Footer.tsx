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
            (Sleek, Enterprise-Level Proportions & Compact Height)
            =================================================================== */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFF1F4 0%, #FFE4E8 45%, #FECDD3 100%)',
            borderTop: '1px solid #FECDD3',
            borderBottom: '1px solid #FDA4AF',
            padding: '24px 0',
            color: '#881337',
          }}
        >
          <div
            className="sh-container"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
              flexWrap: 'wrap',
            }}
          >
            {/* Left Column: Heading & Subtitle */}
            <div style={{ flex: '1 1 420px', maxWidth: 580 }}>
              <div
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#BE123C',
                  marginBottom: 4,
                }}
              >
                {t('club.small_heading', 'ServiceHub Club')}
              </div>
              <h2
                style={{
                  fontSize: 'clamp(1.2rem, 2.2vw, 1.45rem)',
                  fontWeight: 800,
                  color: '#881337',
                  margin: '0 0 6px 0',
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                }}
              >
                {t('club.main_heading', 'Good doorstep care has entered the chat.')}
              </h2>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px 14px',
                  color: '#881337',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  marginTop: 4,
                }}
              >
                <span>• {t('club.perk1', 'Special Offers')}</span>
                <span>• {t('club.perk2', 'Home Care Tips')}</span>
                <span>• {t('club.perk3', 'Priority Booking')}</span>
                <span>• {t('club.perk4', 'New Services Updates')}</span>
              </div>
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
                      padding: '3px 4px 3px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      boxShadow: '0 2px 12px rgba(190, 18, 60, 0.1)',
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
                        fontSize: '0.8125rem',
                        color: '#0F172A',
                        padding: '6px 2px',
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
                        padding: '8px 20px',
                        fontWeight: 700,
                        fontSize: '0.8125rem',
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 160ms ease',
                        boxShadow: '0 2px 6px rgba(225, 29, 72, 0.28)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                      onMouseEnter={(e) => {
                        if (!isSubmitting) e.currentTarget.style.backgroundColor = '#BE123C';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSubmitting) e.currentTarget.style.backgroundColor = '#E11D48';
                      }}
                    >
                      {isSubmitting && <Loader2 size={14} style={{ animation: 'sh-spin 1s linear infinite' }} />}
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
            paddingTop: 32,
            paddingBottom: 18,
            borderTop: '1px solid rgba(225, 29, 72, 0.25)',
          }}
        >
          <div className="sh-container">
            {/* Top Multi-Column Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: 28,
                marginBottom: 28,
              }}
            >
              {/* Brand & Address Column */}
              <div style={{ gridColumn: 'span 1', minWidth: 240 }}>
                <div style={{ marginBottom: 10 }}>
                  <ServiceHubLogo size="md" onClick={() => onNavigate('landing')} />
                </div>
                <p
                  style={{
                    color: '#94A3B8',
                    fontSize: '0.8125rem',
                    lineHeight: 1.5,
                    margin: '0 0 12px 0',
                    maxWidth: 300,
                  }}
                >
                  {t('footer.brand_desc', 'Reliable and safe home services, right at your doorstep.')}
                </p>

                {/* Physical Address */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.75rem', color: '#94A3B8', marginBottom: 6 }}>
                  <MapPin size={15} color="#E11D48" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{t('footer.address', 'Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka – 560102')}</span>
                </div>

                {/* Helpline Phone */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: '#94A3B8' }}>
                  <Phone size={15} color="#E11D48" style={{ flexShrink: 0 }} />
                  <div>
                    <span style={{ display: 'inline', fontSize: '0.7rem', color: '#64748B', fontWeight: 600, marginRight: 6 }}>
                      {t('footer.customer_care', 'Customer Care')}:
                    </span>
                    <a
                      href="tel:18007378423"
                      style={{ color: '#E2E8F0', textDecoration: 'none', fontWeight: 600 }}
                    >
                      {t('footer.phone', '+91 1800-SERVICE-HUB')}
                    </a>
                  </div>
                </div>

                {/* Quick Help & Support Link */}
                <div style={{ marginTop: 8, fontSize: '0.75rem', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>{language === 'hi' ? 'मदद चाहिए?' : 'Need help?'}</span>
                  <button
                    type="button"
                    onClick={() => openHelpTopic('FAQS')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#FDA4AF',
                      padding: 0,
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      fontSize: '0.75rem',
                      display: 'inline',
                      transition: 'color 140ms ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#FDA4AF')}
                    aria-label="Open ServiceHub Help Center"
                  >
                    {language === 'hi' ? 'सहायता केंद्र देखें →' : 'Visit Help Center →'}
                  </button>
                </div>

                {/* Social Media Presence: Follow ServiceHub */}
                <div style={{ marginTop: 16 }}>
                  <div
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: '#CBD5E1',
                      marginBottom: 8,
                    }}
                  >
                    {language === 'hi' ? 'ServiceHub को फ़ॉलो करें' : 'Follow ServiceHub'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {/* Facebook Icon */}
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        // Configurable destination: Open official social page when configured
                      }}
                      title="Follow ServiceHub on Facebook"
                      aria-label="Follow ServiceHub on Facebook"
                      style={footerSocialIconStyle}
                      onMouseEnter={(e) => applySocialHover(e.currentTarget, true)}
                      onMouseLeave={(e) => applySocialHover(e.currentTarget, false)}
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                    </a>

                    {/* Instagram Icon */}
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        // Configurable destination: Open official social page when configured
                      }}
                      title="Follow ServiceHub on Instagram"
                      aria-label="Follow ServiceHub on Instagram"
                      style={footerSocialIconStyle}
                      onMouseEnter={(e) => applySocialHover(e.currentTarget, true)}
                      onMouseLeave={(e) => applySocialHover(e.currentTarget, false)}
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </svg>
                    </a>

                    {/* Google Business Profile Icon */}
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        // Configurable destination: Open official Google Business Profile & reviews when configured
                      }}
                      title="ServiceHub on Google Business Profile & Reviews"
                      aria-label="Visit ServiceHub on Google Business Profile"
                      style={footerSocialIconStyle}
                      onMouseEnter={(e) => applySocialHover(e.currentTarget, true)}
                      onMouseLeave={(e) => applySocialHover(e.currentTarget, false)}
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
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
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginBottom: 10,
                  }}
                >
                  {t('footer.explore', 'Explore')}
                </h5>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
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
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginBottom: 10,
                  }}
                >
                  {t('footer.help_support', 'Help & Support')}
                </h5>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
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
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginBottom: 10,
                  }}
                >
                  {t('footer.legal', 'Legal & Policies')}
                </h5>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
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
                paddingTop: 16,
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

const footerSocialIconStyle: React.CSSProperties = {
  width: 34,
  height: 34,
  borderRadius: '50%',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  color: '#94A3B8',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  textDecoration: 'none',
  cursor: 'pointer',
  transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
  outline: 'none',
};

const applySocialHover = (el: HTMLElement, isHover: boolean) => {
  if (isHover) {
    el.style.backgroundColor = 'rgba(225, 29, 72, 0.18)';
    el.style.borderColor = '#E11D48';
    el.style.color = '#FDA4AF';
    el.style.transform = 'translateY(-2px)';
    el.style.boxShadow = '0 4px 12px rgba(225, 29, 72, 0.35)';
  } else {
    el.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
    el.style.borderColor = 'rgba(255, 255, 255, 0.12)';
    el.style.color = '#94A3B8';
    el.style.transform = 'translateY(0)';
    el.style.boxShadow = 'none';
  }
};

