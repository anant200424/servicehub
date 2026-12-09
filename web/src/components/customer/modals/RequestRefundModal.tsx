import React, { useState } from 'react';
import { X, RotateCcw, AlertTriangle, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient.js';
import { useToast } from '../../common/ToastContext.js';

interface RequestRefundModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: any;
  isDark: boolean;
  onSuccess?: () => void;
}

const REASONS = [
  { value: 'CUSTOMER_DISSATISFACTION', label: 'Customer dissatisfaction with service quality' },
  { value: 'SERVICE_DEFECTIVE', label: 'Defective or incomplete execution' },
  { value: 'SPECIALIST_NO_SHOW', label: 'Specialist did not arrive (No-Show)' },
  { value: 'SERVICE_CANCELLED', label: 'Service cancelled within policy window' },
  { value: 'DUPLICATE_PAYMENT', label: 'Duplicate payment / double charge' },
  { value: 'OVERCHARGED', label: 'Overcharged or incorrect invoice' },
  { value: 'SCHEDULE_CONFLICT', label: 'Provider rescheduled unacceptably' },
  { value: 'OTHER', label: 'Other operational grievance' },
];

export const RequestRefundModal: React.FC<RequestRefundModalProps> = ({
  isOpen,
  onClose,
  booking,
  isDark,
  onSuccess,
}) => {
  const { showToast } = useToast();
  const [reason, setReason] = useState('CUSTOMER_DISSATISFACTION');
  const [customerNote, setCustomerNote] = useState('');
  const [requestedAmount, setRequestedAmount] = useState<number>(() => {
    return booking?.totalAmount || booking?.price || 0;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !booking) return null;

  const totalAmount = booking.totalAmount || booking.price || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerNote.trim()) {
      setErrorMsg('Please describe why you are requesting a refund.');
      return;
    }
    if (requestedAmount <= 0) {
      setErrorMsg('Refund amount must be greater than zero.');
      return;
    }
    if (requestedAmount > totalAmount) {
      setErrorMsg(`Requested amount cannot exceed total paid amount of ₹${totalAmount}.`);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await apiRequest('/refunds/requests', {
        method: 'POST',
        body: JSON.stringify({
          bookingId: booking._id || booking.id,
          reason,
          customerNote: customerNote.trim(),
          requestedAmount,
        }),
      });

      if (res.success && res.data) {
        showToast(`Refund request #${res.data.refundNumber} submitted successfully.`, 'success');
        onSuccess?.();
        onClose();
      } else {
        setErrorMsg(res.error?.message || 'Unable to submit refund request.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error communicating with server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalBg = isDark ? '#111827' : '#FFFFFF';
  const cardBg = isDark ? '#1F2937' : '#F8FAFC';
  const borderColor = isDark ? '#374151' : '#E2E8F0';
  const textPrimary = isDark ? '#F9FAFB' : '#111827';
  const textSecondary = isDark ? '#9CA3AF' : '#64748B';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(3px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: modalBg,
          borderRadius: 16,
          border: `1px solid ${borderColor}`,
          width: '100%',
          maxWidth: 520,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.4)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RotateCcw size={18} color="#E11D48" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
              Request Booking Refund
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: textSecondary, cursor: 'pointer', padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {errorMsg && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECDD3',
                color: '#DC2626',
                fontSize: '0.8125rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertTriangle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Booking Summary Box */}
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 10,
              border: `1px solid ${borderColor}`,
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: textSecondary, fontWeight: 700 }}>
                Booking Reference
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: textPrimary, marginTop: 2 }}>
                #{booking.bookingNumber || String(booking._id || booking.id).slice(-8)}
              </div>
              <div style={{ fontSize: '0.78rem', color: textSecondary, marginTop: 2 }}>
                {booking.serviceId?.name || booking.serviceName || 'Home Service'}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: textSecondary, fontWeight: 700 }}>
                Total Paid
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#059669', marginTop: 2 }}>
                ₹{totalAmount}
              </div>
            </div>
          </div>

          {/* Reason Selection */}
          <div>
            <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, display: 'block', marginBottom: 6 }}>
              Primary Reason
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
                color: textPrimary,
                fontSize: '0.84rem',
                outline: 'none',
              }}
            >
              {REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* Requested Amount */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: textPrimary }}>
                Requested Refund Amount (₹)
              </label>
              <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                Max eligible: ₹{totalAmount}
              </span>
            </div>
            <input
              type="number"
              min={1}
              max={totalAmount}
              value={requestedAmount}
              onChange={(e) => setRequestedAmount(Number(e.target.value))}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
                color: textPrimary,
                fontSize: '0.84rem',
                boxSizing: 'border-box',
                outline: 'none',
              }}
              required
            />
          </div>

          {/* Explanation / Notes */}
          <div>
            <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, display: 'block', marginBottom: 6 }}>
              Explain what happened
            </label>
            <textarea
              rows={3}
              placeholder="Provide details about the issue with your service..."
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
                color: textPrimary,
                fontSize: '0.84rem',
                boxSizing: 'border-box',
                outline: 'none',
              }}
              required
            />
          </div>

          {/* Trust badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: textSecondary }}>
            <ShieldCheck size={14} color="#059669" />
            <span>ServiceHub Trust & Safety ensures fair review within 24-48 business hours.</span>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 16px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: 'transparent',
                color: textSecondary,
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                padding: '10px 20px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                fontSize: '0.8125rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
