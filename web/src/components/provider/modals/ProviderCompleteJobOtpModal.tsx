import React from 'react';
import { Modal } from '../../common/Modal.js';
import { Button } from '../../common/Button.js';
import { KeyRound } from 'lucide-react';

export interface ProviderCompleteJobOtpModalProps {
  isDark: boolean;
  isOpen: boolean;
  onClose: () => void;
  booking: any;
  enteredOtp: string;
  setEnteredOtp: (otp: string) => void;
  otpError: string | null;
  setOtpError: (err: string | null) => void;
  isUpdating: boolean;
  handleVerifyOtpAndComplete: (e?: React.FormEvent) => Promise<void> | void;
}

export const ProviderCompleteJobOtpModal: React.FC<ProviderCompleteJobOtpModalProps> = ({
  isDark,
  isOpen,
  onClose,
  booking,
  enteredOtp,
  setEnteredOtp,
  otpError,
  setOtpError,
  isUpdating,
  handleVerifyOtpAndComplete,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const handleSubmitOtpComplete = (e: React.FormEvent) => {
    handleVerifyOtpAndComplete(e);
  };

  return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Complete Doorstep Service"
        maxWidth="440px"
      >
        <form onSubmit={handleSubmitOtpComplete} style={{ padding: '8px 0' }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'rgba(225, 29, 72, 0.1)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
              }}
            >
              <KeyRound size={28} color="#E11D48" />
            </div>
            <h4 style={{ fontSize: '1.125rem', fontWeight: 800, margin: '0 0 6px 0', color: '#1E293B' }}>
              Enter 4-Digit Client OTP
            </h4>
            <p style={{ fontSize: '0.84rem', color: '#64748B', margin: 0, lineHeight: 1.4 }}>
              To release your net payout, please request the 4-digit verification code from client{' '}
              <strong>{booking?.customerId?.firstName || 'Alex'}</strong> at their doorstep.
            </p>
          </div>

          <div style={{ marginBottom: 20 }}>
            <input
              type="text"
              maxLength={4}
              placeholder="4829"
              value={enteredOtp}
              onChange={(e) => {
                setEnteredOtp(e.target.value.replace(/\D/g, ''));
                setOtpError(null);
              }}
              style={{
                width: '100%',
                maxWidth: 200,
                margin: '0 auto',
                display: 'block',
                textAlign: 'center',
                fontSize: '2rem',
                fontWeight: 800,
                letterSpacing: '0.3em',
                padding: '10px 16px',
                borderRadius: 12,
                border: otpError ? '2px solid #EF4444' : '2px solid #E11D48',
                fontFamily: 'monospace',
                outline: 'none',
              }}
              autoFocus
            />
            {otpError && (
              <p style={{ color: '#EF4444', fontSize: '0.8125rem', textAlign: 'center', marginTop: 8, fontWeight: 600 }}>
                {otpError}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isUpdating}
              disabled={enteredOtp.length !== 4}
            >
              Verify OTP & Complete
            </Button>
          </div>
        </form>
      </Modal>
  );
};

export default ProviderCompleteJobOtpModal;
