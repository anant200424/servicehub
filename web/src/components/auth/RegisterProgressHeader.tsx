import React from 'react';
import { Check } from 'lucide-react';

export interface RegisterProgressHeaderProps {
  step: 'FORM' | 'OTP';
  theme: string;
  t: (key: string, fallback: string) => string;
}

export const RegisterProgressHeader: React.FC<RegisterProgressHeaderProps> = ({
  step,
  t,
}) => {
  return (
    <nav
      aria-label="Registration Progress"
      className="sh-register-stepper"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 14,
      }}
    >
      {/* Step 1: Account */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: '50%',
            backgroundColor: step === 'OTP' ? '#10B981' : 'var(--sh-primary)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: 700,
            flexShrink: 0,
            transition: 'background-color 0.2s ease',
          }}
          aria-current={step === 'FORM' ? 'step' : undefined}
        >
          {step === 'OTP' ? <Check size={13} strokeWidth={3} /> : '1'}
        </div>
        <span
          style={{
            fontSize: '0.8125rem',
            fontWeight: step === 'FORM' ? 700 : 500,
            color: step === 'FORM' ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)',
            letterSpacing: '-0.01em',
          }}
        >
          {t('auth.step_account', 'Account')}
        </span>
      </div>

      {/* Intentional connector line */}
      <div
        style={{
          width: 44,
          height: 2,
          backgroundColor: step === 'OTP' ? '#10B981' : 'var(--sh-border)',
          borderRadius: 2,
          transition: 'background-color 0.2s ease',
        }}
        aria-hidden="true"
      />

      {/* Step 2: Verification */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: '50%',
            backgroundColor: step === 'OTP' ? 'var(--sh-primary)' : 'transparent',
            color: step === 'OTP' ? '#FFFFFF' : 'var(--sh-text-muted)',
            border: step === 'OTP' ? 'none' : '1.5px solid var(--sh-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: 700,
            flexShrink: 0,
            transition: 'all 0.2s ease',
          }}
          aria-current={step === 'OTP' ? 'step' : undefined}
        >
          2
        </div>
        <span
          style={{
            fontSize: '0.8125rem',
            fontWeight: step === 'OTP' ? 700 : 500,
            color: step === 'OTP' ? 'var(--sh-text-primary)' : 'var(--sh-text-muted)',
            letterSpacing: '-0.01em',
          }}
        >
          {t('auth.step_verify', 'Verification')}
        </span>
      </div>
    </nav>
  );
};

