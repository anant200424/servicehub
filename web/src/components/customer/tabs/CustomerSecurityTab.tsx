import React, { useState } from 'react';
import {
  ShieldCheck,
  Key,
  Laptop,
  Lock,
  Award,
  Smartphone,
  Fingerprint,
  FileText,
  Layers,
  ChevronRight,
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

type SecuritySectionKey = 'all' | 'password' | 'mfa' | 'preferences' | 'devices' | 'audit';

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
  const [activeSection, setActiveSection] = useState<SecuritySectionKey>('all');

  const sectionTabs: Array<{
    id: SecuritySectionKey;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    {
      id: 'all',
      label: language === 'hi' ? 'सभी अनुभाग' : 'All Sections',
      icon: <Layers size={14} />,
    },
    {
      id: 'password',
      label: language === 'hi' ? 'पासवर्ड व लॉगिन' : 'Password & Login',
      icon: <Key size={14} />,
      badge: 'Argon2id',
    },
    {
      id: 'mfa',
      label: language === 'hi' ? 'दो-चरणीय प्रमाणीकरण' : 'Two-Step Verification',
      icon: <Smartphone size={14} />,
      badge: '2FA Active',
    },
    {
      id: 'preferences',
      label: language === 'hi' ? 'पास-की व नीतियां' : 'Passkeys & Policies',
      icon: <Fingerprint size={14} />,
      badge: 'FIDO2',
    },
    {
      id: 'devices',
      label: language === 'hi' ? 'सक्रिय उपकरण' : 'Connected Devices',
      icon: <Laptop size={14} />,
      badge: '3 Active',
    },
    {
      id: 'audit',
      label: language === 'hi' ? 'सुरक्षा ऑडिट ट्रेल' : 'Security Audit Trail',
      icon: <FileText size={14} />,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%', maxWidth: '100%' }}>
      {/* 1. Amazon-Style Breadcrumb & Section Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: textSecondary }}>
          <span>{language === 'hi' ? 'आपका खाता' : 'Your Account'}</span>
          <ChevronRight size={13} />
          <span style={{ fontWeight: 700, color: textPrimary }}>
            {language === 'hi' ? 'लॉगिन और सुरक्षा सेटिंग्स' : 'Login & Security Settings'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: textPrimary, margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
              {language === 'hi' ? 'खाता सुरक्षा एवं लॉगिन सेटिंग्स' : 'Account Security & Login Settings'}
            </h2>
            <p style={{ fontSize: '0.84rem', color: textSecondary, margin: 0 }}>
              {language === 'hi'
                ? 'मास्टर पासवर्ड, दो-चरणीय सत्यापन, कनेक्टेड डिवाइस और ज़ीरो-ट्रस्ट ऑडिट लॉग का प्रबंधन करें'
                : 'Manage master credentials, two-factor authentication, connected devices, and enterprise Zero-Trust audit trails'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '5px 12px',
                borderRadius: 8,
                backgroundColor: isDark ? 'rgba(22,163,74,0.15)' : '#DCFCE7',
                color: '#16A34A',
                border: isDark ? '1px solid rgba(22,163,74,0.3)' : '1px solid #BBF7D0',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <ShieldCheck size={13} strokeWidth={2.5} />
              {language === 'hi' ? 'सुरक्षा स्थिति: इष्टतम (98/100)' : 'Security Status: Strong (98/100)'}
            </span>

            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '5px 11px',
                borderRadius: 8,
                backgroundColor: isDark ? 'rgba(217,119,6,0.15)' : '#FEF3C7',
                color: '#D97706',
                border: isDark ? '1px solid rgba(217,119,6,0.3)' : '1px solid #FDE68A',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Laptop size={12} strokeWidth={2.5} />
              3 Active Devices
            </span>
          </div>
        </div>
      </div>

      {/* 2. Full-Width Executive Overview: Security Posture & Health Scorecard */}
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

      {/* 3. Amazon-Grade Section Navigation Bar (Filter Tabs) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          overflowX: 'auto',
          paddingBottom: 4,
          borderBottom: `1px solid ${borderColor}`,
          scrollbarWidth: 'none',
        }}
      >
        {sectionTabs.map((tab) => {
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                fontSize: '0.8rem',
                fontWeight: isActive ? 700 : 600,
                backgroundColor: isActive
                  ? isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF0F5'
                  : 'transparent',
                color: isActive ? '#E91E63' : textSecondary,
                border: isActive
                  ? '1px solid rgba(233, 30, 99, 0.35)'
                  : `1px solid transparent`,
                cursor: 'pointer',
                transition: 'all 0.16s ease',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: 6,
                    backgroundColor: isActive
                      ? '#E91E63'
                      : isDark ? 'rgba(255,255,255,0.08)' : '#F1F5F9',
                    color: isActive ? '#FFFFFF' : textSecondary,
                  }}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 4. Cohesive, Full-Width Structured Sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
        {/* Section 1: Master Password & Credential Rotation */}
        {(activeSection === 'all' || activeSection === 'password') && (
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
        )}

        {/* Section 2: Two-Factor Authentication Suite (2FA / MFA) */}
        {(activeSection === 'all' || activeSection === 'mfa') && (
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
        )}

        {/* Section 3: Advanced Security Preferences & WebAuthn Passkeys */}
        {(activeSection === 'all' || activeSection === 'preferences') && (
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
        )}

        {/* Section 4 & 5: Active Sessions, Devices, Audit Trail & Threat Hotline */}
        {(activeSection === 'all' || activeSection === 'devices' || activeSection === 'audit') && (
          <CustomerSessionsAndAuditSection
            language={language}
            isDark={isDark}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            showToast={showToast}
            filterSection={activeSection === 'devices' ? 'sessions' : activeSection === 'audit' ? 'audit' : 'all'}
          />
        )}
      </div>
    </div>
  );
};
