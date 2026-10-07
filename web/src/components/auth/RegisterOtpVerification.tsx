import React from 'react';
import { ArrowLeft, ShieldCheck, AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button.js';

export interface RegisterOtpVerificationProps {
  phone: string;
  email: string;
  otpDigits: string[];
  otpError: string;
  resendTimer: number;
  canResend: boolean;
  isVerifyingOtp: boolean;
  otpInputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  handleOtpChange: (idx: number, val: string) => void;
  handleOtpKeyDown: (idx: number, e: React.KeyboardEvent) => void;
  handleResendOtp: () => void;
  handleVerifyOtp: (e: React.FormEvent) => void;
  onBackToForm: () => void;
  getMaskedEmail: (email: string) => string;
  language: string;
  t: (key: string, fallback: string) => string;
}

export const RegisterOtpVerification: React.FC<RegisterOtpVerificationProps> = ({
  phone,
  email,
  otpDigits,
  otpError,
  resendTimer,
  canResend,
  isVerifyingOtp,
  otpInputRefs,
  handleOtpChange,
  handleOtpKeyDown,
  handleResendOtp,
  handleVerifyOtp,
  onBackToForm,
  getMaskedEmail,
  language,
  t,
}) => {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <button
          type="button"
          onClick={onBackToForm}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'none',
            border: 'none',
            color: 'var(--sh-text-secondary)',
            fontSize: '0.8125rem',
            cursor: 'pointer',
            padding: 0,
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={15} /> <span>{t('auth.edit_reg_details', 'Edit details')}</span>
        </button>
      </div>

      <div
        style={{
          backgroundColor: 'var(--sh-bg-canvas)',
          border: '1px solid var(--sh-border)',
          borderRadius: 'var(--sh-radius-md)',
          padding: '12px 14px',
          marginBottom: 20,
          textAlign: 'center',
        }}
      >
        <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--sh-text-secondary)', lineHeight: 1.5 }}>
          {t('auth.otp_sent_to', 'Verification code sent to:')}
        </p>
        <p style={{ margin: '4px 0 0 0', fontSize: '0.875rem', fontWeight: 700, color: 'var(--sh-text-primary)' }}>
          <span>+91-{phone}</span>
          <span style={{ margin: '0 8px', color: 'var(--sh-text-muted)' }}>&bull;</span>
          <span>{getMaskedEmail(email)}</span>
        </p>
      </div>

      {otpError && (
        <div
          style={{
            backgroundColor: '#FEF2F2',
            color: 'var(--sh-danger)',
            border: '1px solid #FECDD3',
            padding: '12px 14px',
            borderRadius: 'var(--sh-radius-md)',
            fontSize: '0.875rem',
            marginBottom: 18,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
          role="alert"
        >
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{otpError}</span>
        </div>
      )}

      <form onSubmit={handleVerifyOtp}>
        {/* 6 OTP Boxes */}
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <label className="sh-label" style={{ fontSize: '0.8125rem' }}>
            {t('auth.verification_code_label', '6-Digit Verification Code')} <span style={{ color: '#E11D48', marginLeft: 2, fontWeight: 700 }} title="Required" aria-hidden="true">*</span>
          </label>
        </div>
        <div className="sh-otp-container">
          {otpDigits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                otpInputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(idx, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(idx, e)}
              className={`sh-otp-box ${otpError ? 'error' : ''}`}
              autoComplete="one-time-code"
            />
          ))}
        </div>

        {/* Resend Code Section */}
        <div style={{ textAlign: 'center', margin: '20px 0 24px 0', fontSize: '0.875rem' }}>
          {canResend ? (
            <button
              type="button"
              onClick={handleResendOtp}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--sh-primary)',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <RotateCcw size={14} /> {t('auth.resend_code', 'Resend Verification Code')}
            </button>
          ) : (
            <span style={{ color: 'var(--sh-text-muted)' }}>
              {language === 'hi' ? 'दोबारा Code भेजें' : 'Resend code in'} <strong>0:{resendTimer < 10 ? `0${resendTimer}` : resendTimer}</strong>
            </span>
          )}
        </div>

        {/* Verify & Complete Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          style={{ width: '100%' }}
          className={otpDigits.join('').length !== 6 ? 'sh-btn-disabled-blurred' : ''}
          disabled={otpDigits.join('').length !== 6 || isVerifyingOtp}
          isLoading={isVerifyingOtp}
        >
          {isVerifyingOtp ? t('auth.verifying_code', 'Verifying Code...') : t('auth.verify_and_activate', 'Verify & Activate Account')}
        </Button>
      </form>

      <div style={{ marginTop: 20, textAlign: 'center', fontSize: '0.8125rem', color: 'var(--sh-text-muted)' }}>
        {t('auth.spam_notice', "Didn't receive the email? Check your spam/junk folder or click resend code.")}
      </div>
    </div>
  );
};
