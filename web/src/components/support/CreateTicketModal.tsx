import React, { useState, useEffect } from 'react';
import { Send, AlertCircle, Calendar } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { apiRequest } from '../../services/apiClient.js';
import { useToast } from '../common/ToastContext.js';
import { TicketCategory, TicketPriority } from './supportTypes.js';

interface CreateTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTicketCreated?: (ticket: any) => void;
  preselectedBookingId?: string;
  isDark?: boolean;
}

export const CreateTicketModal: React.FC<CreateTicketModalProps> = ({
  isOpen,
  onClose,
  onTicketCreated,
  preselectedBookingId,
  isDark = false,
}) => {
  const { showToast } = useToast();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>('BOOKING');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [bookingId, setBookingId] = useState(preselectedBookingId || '');
  const [userBookings, setUserBookings] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (preselectedBookingId) setBookingId(preselectedBookingId);
      // Fetch user's bookings to link
      setIsLoadingBookings(true);
      apiRequest('/bookings')
        .then((res) => {
          if (res.success && Array.isArray(res.data)) {
            setUserBookings(res.data);
          }
        })
        .catch(() => {})
        .finally(() => setIsLoadingBookings(false));
    }
  }, [isOpen, preselectedBookingId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      showToast('Please enter a ticket subject.', 'error');
      return;
    }
    if (!description.trim()) {
      showToast('Please describe your issue.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiRequest('/support/tickets', {
        method: 'POST',
        body: JSON.stringify({
          subject: subject.trim(),
          description: description.trim(),
          category,
          priority,
          bookingId: bookingId || undefined,
        }),
      });

      if (res.success) {
        showToast(
          `Ticket ${res.data?.ticketNumber || ''} created successfully! Our operations desk has been notified.`,
          'success'
        );
        onTicketCreated?.(res.data);
        // Reset form
        setSubject('');
        setDescription('');
        setCategory('BOOKING');
        setPriority('MEDIUM');
        setBookingId('');
        onClose();
      } else {
        showToast(res.error?.message || 'Failed to submit support ticket.', 'error');
      }
    } catch (err: any) {
      showToast(err?.message || 'Error communicating with support service.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories: { label: string; value: TicketCategory }[] = [
    { label: 'Booking & Dispatch', value: 'BOOKING' },
    { label: 'Payment & Billing', value: 'PAYMENT' },
    { label: 'Service Quality & Guarantee', value: 'SERVICE_QUALITY' },
    { label: 'Specialist Provider Inquiry', value: 'PROVIDER' },
    { label: 'Cancellation Request', value: 'CANCELLATION' },
    { label: 'Refund & Escrow Dispute', value: 'REFUND' },
    { label: 'KYC & Compliance Verification', value: 'KYC' },
    { label: 'Account & Security', value: 'ACCOUNT' },
    { label: 'Technical & Application Bug', value: 'TECHNICAL' },
    { label: 'Other Support Inquiries', value: 'OTHER' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Support Ticket"
      maxWidth="580px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Category & Priority Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>
              Issue Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TicketCategory)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: '1px solid var(--sh-border)',
                backgroundColor: 'var(--sh-bg-surface)',
                color: 'var(--sh-text-primary)',
                fontSize: '0.875rem',
                outline: 'none',
              }}
            >
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>
              Urgency / Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: '1px solid var(--sh-border)',
                backgroundColor: 'var(--sh-bg-surface)',
                color: 'var(--sh-text-primary)',
                fontSize: '0.875rem',
                outline: 'none',
              }}
            >
              <option value="LOW">Low (Standard Triage)</option>
              <option value="MEDIUM">Medium (Normal)</option>
              <option value="HIGH">High (Priority Review)</option>
              <option value="URGENT">Urgent (Immediate SLA)</option>
            </select>
          </div>
        </div>

        {/* Link Booking Optional */}
        {userBookings.length > 0 && (
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>
              Related Booking (Optional)
            </label>
            <select
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: '1px solid var(--sh-border)',
                backgroundColor: 'var(--sh-bg-surface)',
                color: 'var(--sh-text-primary)',
                fontSize: '0.875rem',
                outline: 'none',
              }}
            >
              <option value="">No related booking</option>
              {userBookings.map((b) => (
                <option key={b.id || b._id} value={b.id || b._id}>
                  #{b.bookingNumber} — {b.serviceId?.name || 'Booking'} ({b.scheduledDate || 'Date'})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Subject */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>
            Subject / Headline *
          </label>
          <input
            type="text"
            placeholder="e.g. Technician arrived late, Payment dispute, Rescheduling conflict..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: 8,
              border: '1px solid var(--sh-border)',
              backgroundColor: 'var(--sh-bg-surface)',
              color: 'var(--sh-text-primary)',
              fontSize: '0.875rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Description */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>
            Detailed Description *
          </label>
          <textarea
            rows={4}
            placeholder="Provide specific details regarding the issue so our support team can expedite mitigation..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid var(--sh-border)',
              backgroundColor: 'var(--sh-bg-surface)',
              color: 'var(--sh-text-primary)',
              fontSize: '0.875rem',
              outline: 'none',
              boxSizing: 'border-box',
              resize: 'vertical',
            }}
          />
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: '1px solid var(--sh-border)',
              backgroundColor: 'transparent',
              color: 'var(--sh-text-primary)',
              fontSize: '0.875rem',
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
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 20px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
            }}
          >
            <Send size={15} />
            <span>{isSubmitting ? 'Submitting...' : 'Open Ticket'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
