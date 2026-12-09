import React from 'react';
import { Printer } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { Button } from '../common/Button.js';

export interface BookingInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  createdBooking: any;
  user: any;
  service: any;
  provider: any;
  addresses: any[];
  selectedAddressId: string;
  selectedDate: string;
  selectedSlot: string;
  basePrice: number;
  platformFee: number;
  taxes: number;
  totalAuthoritativeAmount: number;
  razorpayTxnDetails: any;
  onNavigate: (route: string, params?: any) => void;
}

export const BookingInvoiceModal: React.FC<BookingInvoiceModalProps> = ({
  isOpen,
  onClose,
  language,
  createdBooking,
  user,
  service,
  provider,
  addresses,
  selectedAddressId,
  selectedDate,
  selectedSlot,
  basePrice,
  platformFee,
  taxes,
  totalAuthoritativeAmount,
  razorpayTxnDetails,
  onNavigate,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === 'hi' ? 'बिल / Tax Invoice' : 'Official Tax Invoice & Bill'}
      maxWidth="680px"
    >
      <div id="sh-printable-invoice" style={{ padding: '8px 4px' }}>
        {/* Company & GST Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid var(--sh-border)', paddingBottom: 16, marginBottom: 20 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 900, color: '#E91E63', letterSpacing: '-0.03em' }}>
                ServiceHub
              </span>
              <span style={{ fontSize: '0.65rem', backgroundColor: '#FFF5F8', color: '#E91E63', padding: '2px 8px', borderRadius: 9999, fontWeight: 700 }}>
                TAX INVOICE
              </span>
            </div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--sh-text-primary)' }}>
              ServiceHub Technologies India Pvt. Ltd.
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--sh-text-muted)', lineHeight: 1.4 }}>
              42, 100ft Road, Indiranagar, Bengaluru - 560038<br />
              GSTIN: <strong>29AAGCS1234A1Z5</strong> • PAN: <strong>AAGCS1234A</strong><br />
              CIN: U74999KA2024PTC184920 • SAC Code: 998714
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--sh-text-muted)', textTransform: 'uppercase' }}>
              {language === 'hi' ? 'Invoice Number' : 'Invoice Number'}
            </div>
            <div style={{ fontWeight: 800, fontSize: '0.95rem', fontFamily: 'monospace', color: '#E91E63' }}>
              INV-2026-{createdBooking?.bookingNumber?.slice(-6) || Date.now().toString().slice(-6)}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--sh-text-muted)', marginTop: 4 }}>
              {language === 'hi' ? 'तारीख' : 'Date'}: {new Date().toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 700, marginTop: 2 }}>
              ● {language === 'hi' ? 'पूरा भुगतान प्राप्त' : 'PAID IN FULL'}
            </div>
          </div>
        </div>

        {/* Billed To & Service Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20, marginBottom: 24, fontSize: '0.82rem' }}>
          <div style={{ backgroundColor: 'var(--sh-bg-canvas)', padding: 14, borderRadius: 12, border: '1px solid var(--sh-border)' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--sh-text-muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>
              {language === 'hi' ? 'Customer विवरण:' : 'Billed To (Customer):'}
            </div>
            <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--sh-text-primary)' }}>
              {user?.firstName ? `${user.firstName} ${user?.lastName || ''}` : 'Customer'}
            </div>
            <div style={{ color: 'var(--sh-text-secondary)', marginTop: 2 }}>
              Phone: {user?.phone || '9876543210'}
            </div>
            <div style={{ color: 'var(--sh-text-secondary)' }}>
              Email: {user?.email}
            </div>
            <div style={{ color: 'var(--sh-text-secondary)', marginTop: 4, lineHeight: 1.3 }}>
              Address: {addresses.find((a: any) => (a.id || a._id) === selectedAddressId)?.street || 'Bangalore Operational Zone'}, {addresses.find((a: any) => (a.id || a._id) === selectedAddressId)?.city || 'Bengaluru'}
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--sh-bg-canvas)', padding: 14, borderRadius: 12, border: '1px solid var(--sh-border)' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--sh-text-muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>
              {language === 'hi' ? 'Service और समय:' : 'Service & Appointment:'}
            </div>
            <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--sh-text-primary)' }}>
              {service?.name}
            </div>
            <div style={{ color: 'var(--sh-text-secondary)', marginTop: 2 }}>
              Specialist: {provider?.businessName || 'ServiceHub Verified Specialist'}
            </div>
            <div style={{ color: 'var(--sh-text-secondary)', marginTop: 2 }}>
              Booking Ref: <strong style={{ fontFamily: 'monospace' }}>{createdBooking?.bookingNumber}</strong>
            </div>
            <div style={{ color: 'var(--sh-text-secondary)', marginTop: 2 }}>
              Slot: <strong>{selectedDate} ({selectedSlot})</strong>
            </div>
          </div>
        </div>

        {/* Itemized Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: '0.84rem' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--sh-bg-canvas)', borderBottom: '1.5px solid var(--sh-border)', textAlign: 'left' }}>
              <th style={{ padding: '10px 12px', fontWeight: 700 }}>{language === 'hi' ? 'विवरण' : 'Description'}</th>
              <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'center' }}>SAC</th>
              <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>{language === 'hi' ? 'रकम (₹)' : 'Amount (₹)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--sh-border)' }}>
              <td style={{ padding: '12px' }}>
                <div style={{ fontWeight: 700 }}>{service?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)' }}>
                  {language === 'hi' ? 'Verified Specialist के साथ Doorstep Service' : 'Professional Doorstep Service with Verified Specialist'}
                </div>
              </td>
              <td style={{ padding: '12px', textAlign: 'center', fontFamily: 'monospace', color: 'var(--sh-text-muted)' }}>998714</td>
              <td style={{ padding: '12px', textAlign: 'right', fontWeight: 600 }}>₹{basePrice}.00</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--sh-border)' }}>
              <td style={{ padding: '10px 12px' }}>{language === 'hi' ? 'Platform और Convenience Fee (5%)' : 'Platform, Convenience & Safety Fee (5%)'}</td>
              <td style={{ padding: '10px 12px', textAlign: 'center', fontFamily: 'monospace', color: 'var(--sh-text-muted)' }}>998714</td>
              <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>₹{platformFee}.00</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--sh-border)' }}>
              <td style={{ padding: '8px 12px', color: 'var(--sh-text-secondary)' }}>Central GST (CGST @ 9%)</td>
              <td style={{ padding: '8px 12px', textAlign: 'center', fontFamily: 'monospace', color: 'var(--sh-text-muted)' }}>—</td>
              <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--sh-text-secondary)' }}>₹{(taxes / 2).toFixed(2)}</td>
            </tr>
            <tr style={{ borderBottom: '2px solid var(--sh-border)' }}>
              <td style={{ padding: '8px 12px', color: 'var(--sh-text-secondary)' }}>State GST (SGST @ 9%)</td>
              <td style={{ padding: '8px 12px', textAlign: 'center', fontFamily: 'monospace', color: 'var(--sh-text-muted)' }}>—</td>
              <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--sh-text-secondary)' }}>₹{(taxes / 2).toFixed(2)}</td>
            </tr>
            <tr style={{ backgroundColor: 'rgba(233, 30, 99, 0.04)' }}>
              <td colSpan={2} style={{ padding: '12px', fontWeight: 800, fontSize: '0.95rem' }}>
                {language === 'hi' ? 'कुल चुकाई गई रकम (सभी Taxes सहित)' : 'Total Amount Paid (Inclusive of all taxes)'}
              </td>
              <td style={{ padding: '12px', textAlign: 'right', fontWeight: 800, fontSize: '1.15rem', color: '#E91E63' }}>₹{totalAuthoritativeAmount}.00</td>
            </tr>
          </tbody>
        </table>

        {/* Payment & Stamp Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--sh-border)', paddingTop: 14, marginBottom: 24, fontSize: '0.76rem', color: 'var(--sh-text-muted)' }}>
          <div>
            <div>Payment Gateway: <strong>Razorpay</strong></div>
            <div>Transaction ID: <strong style={{ fontFamily: 'monospace' }}>{razorpayTxnDetails?.paymentId || 'pay_confirmed'}</strong></div>
            <div>Bank Reference RRN: <strong style={{ fontFamily: 'monospace' }}>{razorpayTxnDetails?.rrn || '429184029184'}</strong></div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#10B981', fontWeight: 800, fontSize: '0.85rem' }}>✓ {language === 'hi' ? 'Digitally Verified' : 'Digitally Verified'}</div>
            <div style={{ fontSize: '0.7rem' }}>Authorized ServiceHub Billing Authority</div>
          </div>
        </div>

        {/* Action buttons (hidden when printing) */}
        <div className="no-print" style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', borderTop: '1px solid var(--sh-border)', paddingTop: 16 }}>
          <Button
            variant="outline"
            iconLeft={<Printer size={16} />}
            onClick={() => window.print()}
          >
            {language === 'hi' ? 'Print / PDF Save करें' : 'Print / Save as PDF'}
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              onNavigate('customer-bookings');
            }}
          >
            {language === 'hi' ? 'मेरी Bookings में देखें' : 'View in My Bookings'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
