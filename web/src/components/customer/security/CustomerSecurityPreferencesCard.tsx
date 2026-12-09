import React, { useState } from 'react';
import {
  Fingerprint,
  Bell,
  Clock,
  ShieldAlert,
  Check,
  AlertTriangle,
  Zap,
} from 'lucide-react';

export interface CustomerSecurityPreferencesCardProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerSecurityPreferencesCard: React.FC<CustomerSecurityPreferencesCardProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  showToast,
}) => {
  const [passkeysEnabled, setPasskeysEnabled] = useState(true);
  const [loginAlertsEnabled, setLoginAlertsEnabled] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30m');
  const [showFreezeModal, setShowFreezeModal] = useState(false);

  const handleTogglePasskeys = () => {
    const next = !passkeysEnabled;
    setPasskeysEnabled(next);
    showToast(
      next
        ? 'Biometric WebAuthn Passkeys registered successfully for this device.'
        : 'Passkey login disabled. Master password will be required.',
      next ? 'success' : 'info'
    );
  };

  const handleToggleLoginAlerts = () => {
    const next = !loginAlertsEnabled;
    setLoginAlertsEnabled(next);
    showToast(
      next
        ? 'Real-time security login alerts activated for SMS & Email.'
        : 'Real-time login alerts disabled.',
      next ? 'success' : 'info'
    );
  };

  const handleTimeoutChange = (val: string) => {
    setSessionTimeout(val);
    showToast(`Inactivity session timeout set to ${val}`, 'success');
  };

  const handleFreezeAccount = () => {
    setShowFreezeModal(false);
    showToast('Emergency lockdown initiated! All non-current sessions terminated and credentials secured.', 'success');
  };

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 20,
        border: `1px solid ${borderColor}`,
        padding: '24px 26px',
        boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.2)' : '0 2px 12px rgba(0,0,0,0.02)',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}
    >
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: textPrimary, margin: '0 0 4px 0' }}>
          {language === 'hi' ? 'उन्नत सुरक्षा नीतियां और बायोमेट्रिक' : 'Advanced Security Policies & Passkeys'}
        </h3>
        <span style={{ fontSize: '0.78rem', color: textSecondary }}>
          {language === 'hi'
            ? 'बायोमेट्रिक प्रमाणीकरण, तात्कालिक लॉगिन अलर्ट और स्वचालित सत्र समाप्ति का प्रबंधन करें'
            : 'Configure biometric passkeys, anomaly detection alerts, and automated idle session policies'}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* 1. Passkeys / WebAuthn */}
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            backgroundColor: subtleBg,
            border: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(99,102,241,0.18)' : '#EEF2FF',
                color: '#6366F1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Fingerprint size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.86rem', fontWeight: 700, color: textPrimary }}>
                  {language === 'hi' ? 'बायोमेट्रिक पास-की (Windows Hello / Touch ID)' : 'Biometric Passkeys (FIDO2 / WebAuthn)'}
                </span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    backgroundColor: passkeysEnabled ? 'rgba(16,185,129,0.15)' : 'rgba(148,163,184,0.15)',
                    color: passkeysEnabled ? '#10B981' : '#94A3B8',
                  }}
                >
                  {passkeysEnabled ? 'ACTIVE' : 'OFF'}
                </span>
              </div>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.74rem', color: textSecondary, lineHeight: 1.4 }}>
                {language === 'hi'
                  ? 'पासवर्ड टाइप किए बिना अपनी उंगली या चेहरे से तुरंत सुरक्षित लॉगिन करें।'
                  : 'Sign in instantly using cryptographic hardware keys, fingerprint, or facial recognition.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTogglePasskeys}
            style={{
              width: 46,
              height: 26,
              borderRadius: 13,
              backgroundColor: passkeysEnabled ? '#10B981' : isDark ? '#334155' : '#CBD5E1',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              transition: 'background-color 0.2s',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: 3,
                left: passkeysEnabled ? 23 : 3,
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                transition: 'left 0.2s ease',
              }}
            />
          </button>
        </div>

        {/* 2. Instant Login Alerts */}
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            backgroundColor: subtleBg,
            border: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(245,158,11,0.18)' : '#FFFBEB',
                color: '#F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Bell size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.86rem', fontWeight: 700, color: textPrimary }}>
                  {language === 'hi' ? 'अपरिचित डिवाइस लॉगिन अलर्ट' : 'Real-Time Anomaly & Login Alerts'}
                </span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    backgroundColor: loginAlertsEnabled ? 'rgba(16,185,129,0.15)' : 'rgba(148,163,184,0.15)',
                    color: loginAlertsEnabled ? '#10B981' : '#94A3B8',
                  }}
                >
                  {loginAlertsEnabled ? 'SMS & EMAIL' : 'OFF'}
                </span>
              </div>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.74rem', color: textSecondary, lineHeight: 1.4 }}>
                {language === 'hi'
                  ? 'नए ब्राउज़र या अनजान IP से साइन-इन होने पर तुरंत SMS और ईमेल सूचना प्राप्त करें।'
                  : 'Receive instant push SMS & email notification whenever login is attempted from an unknown IP.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleLoginAlerts}
            style={{
              width: 46,
              height: 26,
              borderRadius: 13,
              backgroundColor: loginAlertsEnabled ? '#10B981' : isDark ? '#334155' : '#CBD5E1',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              transition: 'background-color 0.2s',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: 3,
                left: loginAlertsEnabled ? 23 : 3,
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                transition: 'left 0.2s ease',
              }}
            />
          </button>
        </div>

        {/* 3. Inactivity Timeout & Lockout */}
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            backgroundColor: subtleBg,
            border: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(59,130,246,0.18)' : '#EFF6FF',
                color: '#3B82F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Clock size={20} />
            </div>
            <div>
              <span style={{ fontSize: '0.86rem', fontWeight: 700, color: textPrimary, display: 'block' }}>
                {language === 'hi' ? 'निष्क्रियता पर स्वचालित सत्र समाप्ति' : 'Automated Idle Session Timeout'}
              </span>
              <span style={{ fontSize: '0.74rem', color: textSecondary }}>
                {language === 'hi' ? 'कंप्यूटर छोड़ने पर खाता स्वतः लॉक हो जाएगा' : 'Automatically sign out when inactive to prevent shoulder-surfing'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {['15m', '30m', '1h', '4h'].map((duration) => (
              <button
                key={duration}
                type="button"
                onClick={() => handleTimeoutChange(duration)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  border: sessionTimeout === duration ? '1px solid #E11D48' : `1px solid ${borderColor}`,
                  backgroundColor: sessionTimeout === duration ? '#E11D48' : cardBg,
                  color: sessionTimeout === duration ? '#FFFFFF' : textSecondary,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {duration}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Emergency Lockdown Action Bar */}
      <div
        style={{
          borderTop: `1px solid ${borderColor}`,
          paddingTop: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldAlert size={16} color="#EF4444" />
          <span style={{ fontSize: '0.78rem', color: textSecondary }}>
            Suspect your account has been breached?
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowFreezeModal(true)}
          style={{
            padding: '7px 14px',
            borderRadius: 8,
            border: isDark ? '1px solid rgba(239,68,68,0.4)' : '1px solid #FECDD3',
            backgroundColor: isDark ? 'rgba(239,68,68,0.1)' : '#FFF1F2',
            color: '#EF4444',
            fontSize: '0.76rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          Emergency Account Lockdown
        </button>
      </div>

      {/* Emergency Lockdown Confirmation Modal */}
      {showFreezeModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 20,
          }}
          onClick={() => setShowFreezeModal(false)}
        >
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 20,
              border: `1px solid ${borderColor}`,
              padding: '28px',
              maxWidth: 440,
              width: '100%',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: '#FEE2E2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AlertTriangle size={24} />
              </div>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                  Initiate Emergency Lockdown?
                </h4>
                <span style={{ fontSize: '0.78rem', color: textSecondary }}>
                  Immediate Zero-Trust Session Invalidation
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.82rem', color: textSecondary, lineHeight: 1.5, margin: '0 0 20px 0' }}>
              This will immediately sign out all 3 active sessions across all devices, revoke API tokens, and require 2FA re-verification upon next sign-in.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setShowFreezeModal(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFreezeAccount}
                style={{
                  padding: '9px 18px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(239,68,68,0.3)',
                }}
              >
                Confirm Lockdown
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
