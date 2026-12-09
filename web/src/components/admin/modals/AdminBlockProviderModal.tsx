import React, { useState } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { AlertTriangle, Ban } from 'lucide-react';

interface AdminBlockProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: any;
  actionType: 'SUSPEND' | 'BLOCK';
  onConfirm: (reason: string, actionType: 'SUSPEND' | 'BLOCK') => Promise<void> | void;
  isDark?: boolean;
}

export const AdminBlockProviderModal: React.FC<AdminBlockProviderModalProps> = ({
  isOpen,
  onClose,
  provider,
  actionType,
  onConfirm,
  isDark = false,
}) => {
  const [reasonCategory, setReasonCategory] = useState('Quality complaints and low ratings');
  const [reasonNotes, setReasonNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!provider) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      const fullReason = reasonNotes.trim()
        ? `${reasonCategory}: ${reasonNotes.trim()}`
        : reasonCategory;
      await onConfirm(fullReason, actionType);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen && Boolean(provider)}
      onClose={onClose}
      title={actionType === 'SUSPEND' ? 'Suspend Service Specialist' : 'Block / Blacklist Specialist'}
      maxWidth="500px"
    >
      <div style={{ padding: '4px 0' }}>
        <div
          style={{
            padding: '16px',
            borderRadius: 12,
            background:
              actionType === 'SUSPEND'
                ? isDark
                  ? 'rgba(245, 158, 11, 0.15)'
                  : '#FFFBEB'
                : isDark
                ? 'rgba(239, 68, 68, 0.15)'
                : '#FEF2F2',
            border:
              actionType === 'SUSPEND'
                ? '1px solid rgba(245, 158, 11, 0.3)'
                : '1px solid rgba(239, 68, 68, 0.3)',
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            {actionType === 'SUSPEND' ? (
              <AlertTriangle size={20} color="#D97706" />
            ) : (
              <Ban size={20} color="#EF4444" />
            )}
            <h4
              style={{
                margin: 0,
                fontSize: '0.95rem',
                fontWeight: 800,
                color: actionType === 'SUSPEND' ? '#D97706' : '#EF4444',
              }}
            >
              {actionType === 'SUSPEND' ? 'Temporary Operational Suspension' : 'Permanent Platform Block'}
            </h4>
          </div>
          <p style={{ margin: 0, fontSize: '0.8125rem', color: isDark ? '#CBD5E1' : '#475569', lineHeight: 1.45 }}>
            {actionType === 'SUSPEND'
              ? `Specialist "${provider?.businessName}" will immediately be removed from client discovery and cannot accept new bookings until reactivated.`
              : `Specialist "${provider?.businessName}" will be completely blacklisted. All active listings are pulled, and account credentials disabled.`}
          </p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: 700,
              color: isDark ? '#F1F5F9' : '#1E293B',
              marginBottom: 6,
            }}
          >
            Reason Category
          </label>
          <select
            value={reasonCategory}
            onChange={(e) => setReasonCategory(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 10,
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              background: isDark ? '#0F172A' : '#FFFFFF',
              color: isDark ? '#F1F5F9' : '#1E293B',
              fontSize: '0.875rem',
              outline: 'none',
              boxSizing: 'border-box',
              marginBottom: 10,
            }}
          >
            <option value="Quality complaints and low ratings">Quality complaints and low ratings</option>
            <option value="Fraudulent document submission or KYC failure">Fraudulent document submission or KYC failure</option>
            <option value="Repeated unexcused job cancellations">Repeated unexcused job cancellations</option>
            <option value="Customer policy violation or verbal misconduct">Customer policy violation or verbal misconduct</option>
            <option value="Temporary operational audit and dispute resolution">Temporary operational audit and dispute resolution</option>
          </select>

          <label
            style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: 700,
              color: isDark ? '#F1F5F9' : '#1E293B',
              marginBottom: 6,
            }}
          >
            Specific Notes / Explanatory Justification
          </label>
          <textarea
            rows={3}
            value={reasonNotes}
            onChange={(e) => setReasonNotes(e.target.value)}
            placeholder="Enter detailed reason for the audit trail..."
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 10,
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              background: isDark ? '#0F172A' : '#FFFFFF',
              color: isDark ? '#F1F5F9' : '#1E293B',
              fontSize: '0.875rem',
              outline: 'none',
              resize: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant={actionType === 'SUSPEND' ? 'secondary' : 'primary'}
            style={
              actionType === 'SUSPEND'
                ? { backgroundColor: '#D97706', color: '#FFFFFF', borderColor: '#D97706' }
                : { backgroundColor: '#EF4444', color: '#FFFFFF', borderColor: '#EF4444' }
            }
            isLoading={isSubmitting}
            onClick={handleConfirm}
          >
            {actionType === 'SUSPEND' ? 'Confirm Suspension' : 'Block Specialist'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AdminBlockProviderModal;
