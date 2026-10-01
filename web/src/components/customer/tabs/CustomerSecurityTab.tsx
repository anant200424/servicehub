import React from 'react';
import {
  ShieldCheck,
  Key,
  Laptop,
  Lock,
  Award,
} from 'lucide-react';
import { CustomerPasswordChangeCard } from '../security/CustomerPasswordChangeCard';
import { CustomerMfaSection } from '../security/CustomerMfaSection';
import { CustomerSecurityHealthCard } from '../security/CustomerSecurityHealthCard';
import { CustomerSecurityPreferencesCard } from '../security/CustomerSecurityPreferencesCard';
import { CustomerSessionsAndAuditSection } from '../security/CustomerSessionsAndAuditSection';

export interface CustomerSecurityTabProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  inputBg: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerSecurityTab: React.FC<CustomerSecurityTabProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  inputBg,
  showToast,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
      {/* 1. Header Overview & Security Health Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
              {language === 'hi' ? 'सुरक्षा एवं पासवर्ड सेटिंग्स' : 'Enterprise Security & Access Control'}
            </h2>
            <span
              style={{
                backgroundColor: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
                color: '#10B981',
                border: '1px solid rgba(16,185,129,0.3)',
                fontSize: '0.6875rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 999,
                letterSpacing: '0.04em',
              }}
            >
              SOC2 TYPE II
            </span>
          </div>
          <p style={{ fontSize: '0.84rem', color: textSecondary, margin: 0 }}>
            {language === 'hi'
              ? 'बहु-स्तरीय सुरक्षा, पासवर्ड चक्र, दो-चरणीय प्रमाणीकरण एवं सक्रिय सत्र प्रबंधन'
              : 'End-to-end credential integrity, biometric 2FA, active sessions, and audit logging'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '5px 12px',
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5',
              color: '#10B981',
              border: '1px solid rgba(16,185,129,0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <ShieldCheck size={13} strokeWidth={2.5} />
            {language === 'hi' ? 'स्वास्थ्य: 98/100 इष्टतम' : 'Health: 98/100 Optimal'}
          </span>

          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '5px 11px',
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(2,132,199,0.15)' : '#F0F9FF',
              color: '#0284C7',
              border: '1px solid rgba(2,132,199,0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Key size={12} strokeWidth={2.5} />
            NIST SP 800-63B
          </span>

          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '5px 11px',
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(99,102,241,0.15)' : '#EEF2FF',
              color: '#6366F1',
              border: '1px solid rgba(99,102,241,0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Lock size={12} strokeWidth={2.5} />
            TLS 1.3
          </span>

          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '5px 11px',
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(245,158,11,0.15)' : '#FFFBEB',
              color: '#D97706',
              border: '1px solid rgba(245,158,11,0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Laptop size={12} strokeWidth={2.5} />
            3 Devices
          </span>
        </div>
      </div>

      {/* 2. Responsive 2-Column Layout (Main Controls & Side Section) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
          gap: 24,
          alignItems: 'start',
          width: '100%',
        }}
      >
        {/* LEFT COLUMN: Main Credentials & Authentication Suite */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          {/* Master Password Rotation Card */}
          <CustomerPasswordChangeCard
            language={language}
            isDark={isDark}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            inputBg={inputBg}
            showToast={showToast}
            showHealthBanner={false}
          />

          {/* Two-Factor Authentication Suite (2FA / MFA) */}
          <CustomerMfaSection
            language={language}
            isDark={isDark}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            inputBg={inputBg}
            showToast={showToast}
          />

          {/* Advanced Security Preferences & WebAuthn Passkeys */}
          <CustomerSecurityPreferencesCard
            language={language}
            isDark={isDark}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            showToast={showToast}
          />
        </div>

        {/* RIGHT COLUMN (SIDE SECTION): Posture Score, Active Sessions, and Audit Logs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          {/* Real-Time Security Health & Compliance Scorecard */}
          <CustomerSecurityHealthCard
            language={language}
            isDark={isDark}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            showToast={showToast}
          />

          {/* Active Sessions, Devices, Audit Trail & Threat Hotline */}
          <CustomerSessionsAndAuditSection
            language={language}
            isDark={isDark}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            showToast={showToast}
          />
        </div>
      </div>
    </div>
  );
};
