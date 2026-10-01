import React from 'react';
import { Check } from 'lucide-react';

export interface RegisterProgressHeaderProps {
  step: 'FORM' | 'OTP';
  theme: string;
  t: (key: string, fallback: string) => string;
}

export const RegisterProgressHeader: React.FC<RegisterProgressHeaderProps> = ({
  step,
  theme,
  t,
}) => {
  return (
    <div style={{ textAlign: 'center', marginBottom: 28, marginTop: 4 }}>
      {/* Top subtle question / caption */}
      <div
        style={{
          fontSize: '0.84rem',
          fontWeight: 600,
          color: 'var(--sh-text-secondary, #64748B)',
          marginBottom: 16,
          letterSpacing: '-0.01em',
        }}
      >
        {step === 'FORM'
          ? t('auth.ready_to_join', 'Are you ready to join ServiceHub?')
          : t('auth.verifying_email', 'Verifying your registered email address...')}
      </div>

      {/* Stepper (1) ──────── (2) ──────── (3) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          maxWidth: 320,
          margin: '0 auto',
          position: 'relative',
        }}
      >
        {/* Step 1 Node */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, position: 'relative' }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.95rem',
              fontWeight: 800,
              backgroundColor: step === 'FORM' ? (theme === 'dark' ? '#1E293B' : '#FFFFFF') : '#E11D48',
              color: step === 'FORM' ? '#E11D48' : '#FFFFFF',
              border: '2.5px solid #E11D48',
              boxShadow: '0 2px 10px rgba(225, 29, 72, 0.28)',
              transition: 'all 0.3s ease',
            }}
          >
            {step === 'OTP' ? <Check size={18} strokeWidth={3} /> : '1'}
          </div>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              marginTop: 6,
              color: '#E11D48',
              letterSpacing: '0.02em',
            }}
          >
            {t('auth.step_account', 'Account')}
          </span>
        </div>

        {/* Connector Line 1 to 2 */}
        <div
          style={{
            flex: 1,
            height: 2.5,
            backgroundColor: step === 'OTP' ? '#E11D48' : 'var(--sh-border, #CBD5E1)',
            margin: '-20px 10px 0 10px',
            borderRadius: 2,
            transition: 'all 0.35s ease',
          }}
        />

        {/* Step 2 Node */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, position: 'relative' }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.95rem',
              fontWeight: 800,
              backgroundColor: step === 'OTP' ? (theme === 'dark' ? '#1E293B' : '#FFFFFF') : (theme === 'dark' ? '#0F172A' : '#F8FAFC'),
              color: step === 'OTP' ? '#E11D48' : 'var(--sh-text-muted, #94A3B8)',
              border: step === 'OTP' ? '2.5px solid #E11D48' : '2px solid var(--sh-border, #CBD5E1)',
              boxShadow: step === 'OTP' ? '0 2px 10px rgba(225, 29, 72, 0.28)' : 'none',
              transition: 'all 0.3s ease',
            }}
          >
            2
          </div>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: step === 'OTP' ? 700 : 500,
              marginTop: 6,
              color: step === 'OTP' ? '#E11D48' : 'var(--sh-text-muted, #94A3B8)',
              letterSpacing: '0.02em',
            }}
          >
            {t('auth.step_email_otp', 'Email OTP')}
          </span>
        </div>

        {/* Connector Line 2 to 3 */}
        <div
          style={{
            flex: 1,
            height: 2.5,
            backgroundColor: 'var(--sh-border, #CBD5E1)',
            margin: '-20px 10px 0 10px',
            borderRadius: 2,
            transition: 'all 0.35s ease',
          }}
        />

        {/* Step 3 Node */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, position: 'relative' }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.95rem',
              fontWeight: 800,
              backgroundColor: theme === 'dark' ? '#0F172A' : '#F8FAFC',
              color: 'var(--sh-text-muted, #94A3B8)',
              border: '2px solid var(--sh-border, #CBD5E1)',
              transition: 'all 0.3s ease',
            }}
          >
            3
          </div>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 500,
              marginTop: 6,
              color: 'var(--sh-text-muted, #94A3B8)',
              letterSpacing: '0.02em',
            }}
          >
            {t('auth.step_ready', 'Ready')}
          </span>
        </div>
      </div>

      {/* Bottom subtitle matching reference "Let's get started." */}
      <div
        style={{
          marginTop: 14,
          fontSize: '1.05rem',
          fontWeight: 800,
          color: 'var(--sh-text-primary, #0F172A)',
          letterSpacing: '-0.02em',
        }}
      >
        {step === 'FORM' ? t('auth.lets_get_started', "Let's get started.") : t('auth.enter_verification_code', 'Enter email verification code.')}
      </div>
    </div>
  );
};
