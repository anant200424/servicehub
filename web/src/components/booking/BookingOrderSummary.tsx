import React from 'react';
import { Calendar, Clock, Shield, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button.js';

export interface BookingOrderSummaryProps {
  language: string;
  t: (key: string, fallback: string) => string;
  service: any;
  provider: any;
  selectedDate: string;
  selectedSlot: string;
  basePrice: number;
  platformFee: number;
  taxes: number;
  totalAuthoritativeAmount: number;
  isSubmitting: boolean;
  handleInitiateBooking: () => void;
  getSafeServiceImageUrl: (url?: string, categorySlug?: string) => string;
}

export const BookingOrderSummary: React.FC<BookingOrderSummaryProps> = ({
  language,
  t,
  service,
  provider,
  selectedDate,
  selectedSlot,
  basePrice,
  platformFee,
  taxes,
  totalAuthoritativeAmount,
  isSubmitting,
  handleInitiateBooking,
  getSafeServiceImageUrl,
}) => {
  return (
    <div>
      <div
        className="sh-card"
        style={{
          position: 'sticky',
          top: 96,
          boxShadow: 'var(--sh-shadow-md)',
        }}
      >
        <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 16 }}>
          {t('booking.details_heading', 'Booking Summary')}
        </h3>

        {/* Selected Service & Provider card */}
        <div
          style={{
            display: 'flex',
            gap: 12,
            paddingBottom: 16,
            borderBottom: '1px solid var(--sh-border)',
            marginBottom: 16,
          }}
        >
          <img
            src={getSafeServiceImageUrl(service?.imageUrl, service?.categoryId?.slug || service?.category?.slug)}
            alt={service?.name || 'Service'}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_600/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg';
            }}
            style={{ width: 64, height: 64, borderRadius: 'var(--sh-radius-md)', objectFit: 'cover' }}
          />
          <div>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: 2 }}>{service?.name || 'Home Maintenance Service'}</h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--sh-text-secondary)' }}>
              By {provider?.businessName || 'ServiceHub Verified Specialist'}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, fontSize: '0.75rem', color: 'var(--sh-text-muted)' }}>
              <Clock size={12} /> {service?.durationMinutes || 60} {language === 'hi' ? 'मिनट' : 'mins'}
            </div>
          </div>
        </div>

        {/* Schedule details */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontSize: '0.8125rem',
            backgroundColor: 'var(--sh-bg-canvas)',
            borderRadius: 'var(--sh-radius-md)',
            padding: 12,
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={14} color="var(--sh-primary)" />
            <span>
              {language === 'hi' ? 'Date:' : 'Date:'} <strong>{selectedDate ? new Date(selectedDate.replace(/-/g, '/')).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : (language === 'hi' ? 'Date चुनें' : 'Please select date')}</strong>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={14} color="var(--sh-primary)" />
            <span>{language === 'hi' ? 'Time:' : 'Slot:'} <strong>{selectedSlot || (language === 'hi' ? 'Time चुनें' : 'Select slot')}</strong></span>
          </div>
        </div>

        {/* Authoritative Price Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20, fontSize: '0.875rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--sh-text-secondary)' }}>{t('payment.subtotal', 'Service Base Price')}</span>
            <span>₹{basePrice}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--sh-text-secondary)' }}>{language === 'hi' ? 'Platform शुल्क (5%)' : 'Platform Convenience (5%)'}</span>
            <span>₹{platformFee}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--sh-text-secondary)' }}>{language === 'hi' ? 'GST (18%)' : 'Statutory GST (18%)'}</span>
            <span>₹{taxes}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '1px solid var(--sh-border)',
              paddingTop: 12,
              fontWeight: 800,
              fontSize: '1.125rem',
            }}
          >
            <span>{t('payment.total', 'Total Amount')}</span>
            <span style={{ color: 'var(--sh-primary)' }}>₹{totalAuthoritativeAmount}</span>
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          style={{ width: '100%' }}
          iconRight={<ArrowRight size={18} />}
          isLoading={isSubmitting}
          disabled={!selectedDate || selectedDate < new Date().toISOString().split('T')[0] || !selectedSlot}
          onClick={handleInitiateBooking}
        >
          {language === 'hi' ? 'Payment करें' : 'Proceed to Payment'}
        </Button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14, fontSize: '0.75rem', color: 'var(--sh-text-muted)' }}>
          <Shield size={12} color="var(--sh-success)" />
          <span>{language === 'hi' ? '100% सुरक्षित Payment' : '100% Secure Cryptographic Payment'}</span>
        </div>
      </div>
    </div>
  );
};
