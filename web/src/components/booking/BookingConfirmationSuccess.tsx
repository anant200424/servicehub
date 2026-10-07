import React from 'react';
import { CheckCircle, FileText, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button.js';

export interface BookingConfirmationSuccessProps {
  language: string;
  createdBooking: any;
  provider: any;
  service: any;
  selectedDate: string;
  selectedSlot: string;
  totalAuthoritativeAmount: number;
  razorpayTxnDetails: any;
  onOpenInvoice: () => void;
  onNavigate: (route: string) => void;
}

export const BookingConfirmationSuccess: React.FC<BookingConfirmationSuccessProps> = ({
  language,
  createdBooking,
  provider,
  service,
  selectedDate,
  selectedSlot,
  totalAuthoritativeAmount,
  razorpayTxnDetails,
  onOpenInvoice,
  onNavigate,
}) => {
  return (
    <div className="sh-container" style={{ paddingTop: 50, paddingBottom: 80, maxWidth: 660 }}>
      <div
        className="sh-card"
        style={{
          textAlign: 'center',
          padding: '40px 32px',
          borderTop: '5px solid #10B981',
          borderRadius: 24,
          boxShadow: '0 20px 45px -10px rgba(16, 185, 129, 0.12)',
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            backgroundColor: '#ECFDF5',
            color: '#10B981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.22)',
            animation: 'razorpaySuccessPop 0.4s ease forwards',
          }}
        >
          <CheckCircle size={40} strokeWidth={2.5} />
        </div>

        <span
          className="sh-badge sh-badge-completed"
          style={{ marginBottom: 12, padding: '5px 14px', fontSize: '0.8rem', backgroundColor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0' }}
        >
          {language === 'hi' ? 'Payment सफल रहा • Verified via Razorpay' : 'Payment Confirmed • Verified via Razorpay'}
        </span>

        <h1 style={{ fontSize: '1.875rem', fontWeight: 800, margin: '8px 0', color: 'var(--sh-text-primary)' }}>
          {language === 'hi' ? 'आपकी Booking Confirm हो गई है।' : 'Booking Confirmed!'}
        </h1>
        <p style={{ color: 'var(--sh-text-secondary)', marginBottom: 24, fontSize: '0.925rem' }}>
          {language === 'hi'
            ? `आपकी Service का समय तय कर लिया गया है और Professional (${provider?.businessName || 'ServiceHub Specialist'}) को भेज दिया गया है।`
            : `Your service appointment has been reserved and dispatched to ${provider?.businessName || 'ServiceHub Specialist'}.`}
        </p>

        <div
          style={{
            backgroundColor: 'var(--sh-bg-canvas)',
            borderRadius: 16,
            padding: '20px 24px',
            textAlign: 'left',
            marginBottom: 28,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            fontSize: '0.875rem',
            border: '1px solid var(--sh-border)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--sh-text-muted)' }}>{language === 'hi' ? 'Booking Number:' : 'Booking Reference:'}</span>
            <strong style={{ color: '#E91E63', fontFamily: 'monospace', fontSize: '0.95rem' }}>
              {createdBooking.bookingNumber || `BK-${Date.now().toString().slice(-6)}`}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--sh-text-muted)' }}>Razorpay Transaction ID:</span>
            <strong style={{ fontFamily: 'monospace', color: '#0284C7', fontSize: '0.85rem' }}>
              {razorpayTxnDetails?.paymentId || 'pay_confirmed'}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--sh-text-muted)' }}>{language === 'hi' ? 'Service:' : 'Service Reserved:'}</span>
            <strong style={{ color: 'var(--sh-text-primary)' }}>{service?.name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--sh-text-muted)' }}>{language === 'hi' ? 'Date और Time:' : 'Scheduled Appointment:'}</span>
            <strong>{selectedDate} • {selectedSlot}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--sh-border)', paddingTop: 10 }}>
            <span style={{ color: 'var(--sh-text-muted)', fontWeight: 600 }}>{language === 'hi' ? 'कुल कीमत:' : 'Total Paid:'}</span>
            <strong style={{ color: '#10B981', fontSize: '1.2rem' }}>₹{totalAuthoritativeAmount}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="outline"
            iconLeft={<FileText size={16} />}
            onClick={onOpenInvoice}
            style={{ minWidth: 170 }}
          >
            {language === 'hi' ? 'Bill / Invoice देखें' : 'Generate Bill / Invoice'}
          </Button>
          <Button
            variant="primary"
            iconRight={<ArrowRight size={16} />}
            onClick={() => onNavigate('customer-bookings')}
            style={{ minWidth: 170 }}
          >
            {language === 'hi' ? 'मेरी Bookings देखें' : 'View My Bookings'}
          </Button>
        </div>
      </div>
    </div>
  );
};
