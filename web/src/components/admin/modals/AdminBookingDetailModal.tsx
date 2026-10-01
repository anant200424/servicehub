import React from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';

interface AdminBookingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: any;
}

export const AdminBookingDetailModal: React.FC<AdminBookingDetailModalProps> = ({
  isOpen,
  onClose,
  booking,
}) => {
  if (!booking) return null;

  return (
    <Modal
      isOpen={isOpen && Boolean(booking)}
      onClose={onClose}
      title="Booking Order Verification & Dispatch"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: '#1E293B' }}>
              {booking.serviceId?.name || 'Home Service'}
            </h3>
            <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#94A3B8' }}>
              Ref #{((booking.id || booking._id) || '').slice(-8).toUpperCase()}
            </span>
          </div>
          <span
            className={`sh-badge ${
              booking.status === 'COMPLETED'
                ? 'sh-badge-completed'
                : booking.status === 'CANCELLED'
                ? 'sh-badge-cancelled'
                : 'sh-badge-pending'
            }`}
          >
            {booking.status}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 14,
            backgroundColor: '#F8FAFC',
            padding: 16,
            borderRadius: 12,
            border: '1px solid #EEF2F6',
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Customer</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1E293B' }}>
              {booking.customerId?.firstName} {booking.customerId?.lastName}
            </span>
            <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
              {booking.customerId?.email}
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Assigned Specialist</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1E293B' }}>
              {booking.providerId?.businessName || 'Auto-dispatch queue'}
            </span>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Scheduled Arrival</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1E293B' }}>
              {booking.scheduledDate ? new Date(booking.scheduledDate.includes('-') ? booking.scheduledDate.replace(/-/g, '/') : booking.scheduledDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today'} at {booking.scheduledTimeSlot || booking.scheduledSlot || '10:00 AM'}
            </span>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Total Paid Amount</span>
            <span style={{ fontSize: '1.125rem', fontWeight: 800, color: '#E11D48' }}>
              ₹{booking.totalPrice || booking.amount || 499}
            </span>
          </div>
        </div>

        {booking.completionOtp && (
          <div
            style={{
              backgroundColor: '#FFF1F2',
              border: '1px dashed #FECDD3',
              padding: '12px 16px',
              borderRadius: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#E11D48', display: 'block' }}>
                Customer Completion OTP
              </span>
              <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                Share with specialist at doorstep once service is verified.
              </span>
            </div>
            <span style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '1.25rem', color: '#E11D48' }}>
              {booking.completionOtp}
            </span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AdminBookingDetailModal;
