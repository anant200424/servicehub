import React from 'react';
import { Lock, ShieldCheck, UserCheck, ArrowRight, Sparkles } from 'lucide-react';
import { Modal } from './Modal.js';
import { Button } from './Button.js';
import { saveBookingIntent } from '../../services/searchService.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';

interface AuthRequiredBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: {
    id: string;
    name: string;
    basePrice?: number;
    category?: string;
  } | null;
  selectedLocation?: string;
  onNavigate: (route: string, params?: any) => void;
}

export const AuthRequiredBookingModal: React.FC<AuthRequiredBookingModalProps> = ({
  isOpen,
  onClose,
  service,
  selectedLocation,
  onNavigate,
}) => {
  const { language } = useThemeLanguage();

  if (!service) return null;

  const handleSignIn = () => {
    saveBookingIntent({
      serviceId: service.id,
      serviceName: service.name,
      location: selectedLocation,
      route: 'booking-flow',
      params: { serviceId: service.id, location: selectedLocation },
    });
    onClose();
    onNavigate('login');
  };

  const handleRegister = () => {
    saveBookingIntent({
      serviceId: service.id,
      serviceName: service.name,
      location: selectedLocation,
      route: 'booking-flow',
      params: { serviceId: service.id, location: selectedLocation },
    });
    onClose();
    onNavigate('register');
  };

  const handleProceedAsGuest = () => {
    saveBookingIntent({
      serviceId: service.id,
      serviceName: service.name,
      location: selectedLocation,
      route: 'booking-flow',
      params: { serviceId: service.id, location: selectedLocation },
    });
    onClose();
    onNavigate('booking-flow', { serviceId: service.id, location: selectedLocation });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === 'hi' ? 'बुकिंग जारी रखने के लिए लॉगिन करें' : 'Sign In to Continue Booking'}
      maxWidth="480px"
    >
      <div style={{ textAlign: 'center', padding: '10px 4px 6px' }}>
        {/* Header Icon */}
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            backgroundColor: '#FFF1F2',
            color: '#E11D48',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
            boxShadow: '0 4px 14px rgba(225, 29, 72, 0.15)',
          }}
        >
          <Lock size={26} strokeWidth={2.2} />
        </div>

        {/* Title & Service Summary */}
        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--sh-text-primary)', marginBottom: 6 }}>
          {language === 'hi' ? 'Booking सुरक्षित करें' : 'Secure Your Service Booking'}
        </h3>

        <div
          style={{
            backgroundColor: 'var(--sh-bg-canvas)',
            borderRadius: 12,
            padding: '12px 16px',
            border: '1px solid var(--sh-border)',
            marginBottom: 18,
            textAlign: 'left',
          }}
        >
          <div style={{ fontSize: '0.72rem', color: 'var(--sh-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            {language === 'hi' ? 'चुनी गई सेवा' : 'Selected Service'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--sh-text-primary)' }}>
              {service.name}
            </span>
            {service.basePrice && (
              <span style={{ fontWeight: 800, color: '#E11D48', fontSize: '1.05rem' }}>
                ₹{service.basePrice}
              </span>
            )}
          </div>
          {selectedLocation && (
            <div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600, marginTop: 4 }}>
              📍 Service Location: {selectedLocation}
            </div>
          )}
        </div>

        <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.875rem', lineHeight: 1.5, marginBottom: 20 }}>
          {language === 'hi'
            ? 'ServiceHub पर सर्च करना बिल्कुल फ्री और ओपन है। आर्डर कन्फर्मेशन और वेरिफाइड स्पेशलिस्ट असाइन करने के लिए कृपया लॉगिन करें।'
            : 'Searching and exploring services is 100% free and open. Sign in or create an account to assign verified specialists and lock your doorstep appointment.'}
        </p>

        {/* Benefits Grid */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 24, fontSize: '0.78rem', color: 'var(--sh-text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <ShieldCheck size={14} color="#059669" />
            <span>₹10,000 Guarantee</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <UserCheck size={14} color="#0284C7" />
            <span>Verified Pros</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={14} color="#E11D48" />
            <span>Instant Slot Lock</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button
            variant="primary"
            size="lg"
            style={{ width: '100%', fontWeight: 700 }}
            iconRight={<ArrowRight size={16} />}
            onClick={handleSignIn}
          >
            {language === 'hi' ? 'लॉगिन करें और Booking जारी रखें' : 'Sign In & Continue Booking'}
          </Button>

          <Button
            variant="outline"
            size="md"
            style={{ width: '100%', fontWeight: 600 }}
            onClick={handleRegister}
          >
            {language === 'hi' ? 'नया Account बनाएं' : 'Create Free Account'}
          </Button>

          <button
            type="button"
            onClick={handleProceedAsGuest}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--sh-text-secondary)',
              fontSize: '0.8125rem',
              cursor: 'pointer',
              marginTop: 4,
              textDecoration: 'underline',
              padding: 4,
            }}
          >
            {language === 'hi' ? 'तारीख और समय चुनें (Login बाद में)' : 'Customize Date & Time first (Sign in at checkout)'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
