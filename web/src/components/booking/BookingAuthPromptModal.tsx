import React from 'react';
import { Lock } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { Button } from '../common/Button.js';

export interface BookingAuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  service: any;
  provider: any;
  selectedDate: string;
  selectedSlot: string;
  notes: string;
  totalAuthoritativeAmount: number;
  onNavigate: (route: string, params?: any) => void;
}

export const BookingAuthPromptModal: React.FC<BookingAuthPromptModalProps> = ({
  isOpen,
  onClose,
  language,
  service,
  provider,
  selectedDate,
  selectedSlot,
  notes,
  totalAuthoritativeAmount,
  onNavigate,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === 'hi' ? 'Booking पूरी करने के लिए Login करें' : 'Sign In Required to Complete Booking'}
      maxWidth="500px"
    >
      <div style={{ textAlign: 'center', padding: '12px 6px' }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            backgroundColor: '#FFF5F8',
            color: '#E91E63',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
            border: '2px solid rgba(233, 30, 99, 0.2)',
          }}
        >
          <Lock size={30} />
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 8px 0', color: 'var(--sh-text-primary)' }}>
          {language === 'hi' ? 'पहले Login करें' : 'Authentication Required'}
        </h3>
        <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.88rem', lineHeight: 1.5, margin: '0 0 20px 0' }}>
          {language === 'hi'
            ? `${service?.name || 'इस Service'} की Booking पूरी करने के लिए कृपया Login करें या नया Account बनाएं। आपकी चुनी गई तारीख और समय सुरक्षित हैं, Login करते ही आप सीधे यहीं वापस आ जाएंगे।`
            : `Please sign in or create an account to proceed with booking ${service?.name || 'this service'}. Your appointment slot and selections are securely saved, and you will be returned directly to complete this booking immediately after signing in.`}
        </p>

        <div
          style={{
            backgroundColor: 'var(--sh-bg-canvas)',
            borderRadius: 14,
            padding: '14px 18px',
            textAlign: 'left',
            marginBottom: 24,
            border: '1px solid var(--sh-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontSize: '0.84rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--sh-text-muted)' }}>{language === 'hi' ? 'चुनी गई Service:' : 'Selected Service:'}</span>
            <strong style={{ color: 'var(--sh-text-primary)' }}>{service?.name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--sh-text-muted)' }}>{language === 'hi' ? 'तारीख और समय:' : 'Appointment Slot:'}</span>
            <strong>{selectedDate} • {selectedSlot}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--sh-text-muted)' }}>{language === 'hi' ? 'कुल कीमत:' : 'Payable Amount:'}</span>
            <strong style={{ color: '#E91E63' }}>₹{totalAuthoritativeAmount}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button
            variant="primary"
            size="lg"
            style={{ width: '100%' }}
            onClick={() => {
              sessionStorage.setItem(
                'servicehub_pending_booking',
                JSON.stringify({
                  route: 'booking-flow',
                  params: {
                    serviceId: service?.id || service?._id,
                    providerId: provider?.id || provider?._id,
                    selectedDate,
                    selectedSlot,
                    notes,
                  },
                })
              );
              onClose();
              onNavigate('login');
            }}
          >
            {language === 'hi' ? 'Booking जारी रखने के लिए Login करें' : 'Sign In to Continue Booking'}
          </Button>
          <Button
            variant="outline"
            size="md"
            style={{ width: '100%' }}
            onClick={() => {
              sessionStorage.setItem(
                'servicehub_pending_booking',
                JSON.stringify({
                  route: 'booking-flow',
                  params: {
                    serviceId: service?.id || service?._id,
                    providerId: provider?.id || provider?._id,
                    selectedDate,
                    selectedSlot,
                    notes,
                  },
                })
              );
              onClose();
              onNavigate('register');
            }}
          >
            {language === 'hi' ? 'नया Account बनाएं' : 'Create New Account'}
          </Button>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--sh-text-muted)',
              fontSize: '0.82rem',
              cursor: 'pointer',
              marginTop: 4,
              textDecoration: 'underline',
            }}
          >
            {language === 'hi' ? 'रद्द करें और Services देखें' : 'Cancel and Keep Browsing'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
