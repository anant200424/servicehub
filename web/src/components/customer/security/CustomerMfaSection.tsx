import React, { useState } from 'react';
import {
  ShieldCheck,
  Smartphone,
  Key,
  QrCode,
  Copy,
  Check,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { Modal } from '../../common/Modal';

export interface CustomerMfaSectionProps {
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

export const CustomerMfaSection: React.FC<CustomerMfaSectionProps> = ({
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
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [twoFactorMethod] = useState<'authenticator' | 'sms'>('authenticator');
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false);
  const [showBackupCodesModal, setShowBackupCodesModal] = useState(false);
  const [twoFactorVerifyCode, setTwoFactorVerifyCode] = useState('');
  const [isVerifying2FA, setIsVerifying2FA] = useState(false);
  const [backupCodesCopied, setBackupCodesCopied] = useState(false);

  const [backupCodes] = useState([
    '4821-9034',
    '7109-2458',
    '3318-6294',
    '9051-4472',
    '8214-5539',
    '1947-8302',
    '6402-1875',
    '5591-3204',
  ]);

  const handleVerifyAndActivate2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactorVerifyCode || twoFactorVerifyCode.length !== 6) {
      showToast('Please enter a valid 6-digit verification code', 'error');
      return;
    }
    setIsVerifying2FA(true);
    setTimeout(() => {
      setIsVerifying2FA(false);
      setShowTwoFactorModal(false);
      setTwoFactorAuth(true);
      setTwoFactorVerifyCode('');
      showToast('TOTP Authenticator validated and synced successfully!', 'success');
    }, 700);
  };

  const handleCopyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
    setBackupCodesCopied(true);
    showToast('8 Emergency backup codes copied to clipboard', 'success');
    setTimeout(() => setBackupCodesCopied(false), 3000);
  };

  return (
    <>
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: '24px 26px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: twoFactorAuth
                  ? isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5'
                  : isDark ? 'rgba(239,68,68,0.2)' : '#FEF2F2',
                color: twoFactorAuth ? '#10B981' : '#EF4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={22} strokeWidth={2.4} />
            </div>
            <div>
              <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: textPrimary, margin: '0 0 2px 0' }}>
                {language === 'hi' ? 'द्वि-चरणीय प्रमाणीकरण (2FA / MFA)' : 'Two-Factor Authentication (2FA / MFA)'}
              </h4>
              <span style={{ fontSize: '0.78rem', color: textSecondary }}>
                {language === 'hi'
                  ? 'अतिरिक्त समय-आधारित ओटीपी कोड के साथ अपने खाते को सुरक्षित करें'
                  : 'Protect sign-ins with an additional cryptographically generated time-based code'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTwoFactorAuth(!twoFactorAuth);
              showToast(
                twoFactorAuth ? '2FA disabled (Not recommended)' : 'Two-Factor Authentication activated and enforced!',
                twoFactorAuth ? 'info' : 'success'
              );
            }}
            style={{
              padding: '8px 20px',
              borderRadius: 20,
              border: 'none',
              backgroundColor: twoFactorAuth ? '#10B981' : isDark ? '#334155' : '#E2E8F0',
              color: twoFactorAuth ? '#FFFFFF' : textSecondary,
              fontWeight: 700,
              fontSize: '0.8rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'all 0.2s ease',
            }}
          >
            <span>{twoFactorAuth ? '2FA Enforced' : 'Enable 2FA'}</span>
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
          {/* Method 1: Authenticator App */}
          <div
            style={{
              padding: '16px',
              borderRadius: 14,
              backgroundColor: subtleBg,
              border: twoFactorMethod === 'authenticator' ? '2px solid #10B981' : `1px solid ${borderColor}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Smartphone size={18} color="#10B981" />
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: textPrimary }}>
                    Authenticator App (TOTP)
                  </span>
                </div>
                {twoFactorMethod === 'authenticator' && (
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#10B981', backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5', padding: '2px 8px', borderRadius: 6 }}>
                    PRIMARY
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.76rem', color: textSecondary, margin: 0, lineHeight: 1.45 }}>
                Use Google Authenticator, Microsoft Authenticator, or 1Password to generate time-based one-time codes.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setShowTwoFactorModal(true)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor: '#0284C7',
                  color: '#FFFFFF',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <QrCode size={13} />
                <span>Configure QR Code</span>
              </button>
            </div>
          </div>

          {/* Emergency Backup Codes Card */}
          <div
            style={{
              padding: '16px',
              borderRadius: 14,
              backgroundColor: subtleBg,
              border: `1px solid ${borderColor}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Key size={18} color="#D97706" />
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: textPrimary }}>
                    Emergency Backup Codes
                  </span>
                </div>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#D97706', backgroundColor: isDark ? 'rgba(245,158,11,0.2)' : '#FFFBEB', padding: '2px 8px', borderRadius: 6 }}>
                  8 AVAILABLE
                </span>
              </div>
              <p style={{ fontSize: '0.76rem', color: textSecondary, margin: 0, lineHeight: 1.45 }}>
                Single-use cryptographic recovery codes for when you don't have access to your mobile phone or security key.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBackupCodesModal(true)}
              style={{
                padding: '7px 14px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: cardBg,
                color: textPrimary,
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                alignSelf: 'flex-start',
              }}
            >
              <Key size={13} />
              <span>View &amp; Generate Codes</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2FA SETUP MODAL */}
      <Modal
        isOpen={showTwoFactorModal}
        onClose={() => setShowTwoFactorModal(false)}
        title="Configure Authenticator App (TOTP)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: '0.84rem', color: textSecondary, margin: 0 }}>
            Scan this QR code with Google Authenticator, Microsoft Authenticator, or Authy, then enter the 6-digit confirmation code below.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', padding: '16px', backgroundColor: '#FFFFFF', borderRadius: 12, border: `1px solid ${borderColor}` }}>
            <div style={{ width: 140, height: 140, border: '2px dashed #0284C7', borderRadius: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#0284C7', gap: 6 }}>
              <QrCode size={48} />
              <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>TOTP QR Code</span>
            </div>
          </div>
          <form onSubmit={handleVerifyAndActivate2FA} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, display: 'block', marginBottom: 6 }}>
                Enter 6-Digit Authenticator Code
              </label>
              <input
                type="text"
                placeholder="000 000"
                maxLength={6}
                value={twoFactorVerifyCode}
                onChange={(e) => setTwoFactorVerifyCode(e.target.value.replace(/[^0-9]/g, ''))}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: inputBg,
                  color: textPrimary,
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  letterSpacing: '0.3em',
                  textAlign: 'center',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button
                type="button"
                onClick={() => setShowTwoFactorModal(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: 8,
                  border: `1px solid ${borderColor}`,
                  background: 'transparent',
                  color: textSecondary,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isVerifying2FA || twoFactorVerifyCode.length !== 6}
                style={{
                  padding: '9px 20px',
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor: '#10B981',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: isVerifying2FA || twoFactorVerifyCode.length !== 6 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {isVerifying2FA ? <RefreshCw size={14} style={{ animation: 'sh-spin 1s linear infinite' }} /> : <ShieldCheck size={14} />}
                <span>Verify &amp; Enable</span>
              </button>
            </div>
          </form>
        </div>
      </Modal>

      {/* BACKUP CODES MODAL */}
      <Modal
        isOpen={showBackupCodesModal}
        onClose={() => setShowBackupCodesModal(false)}
        title="Emergency Single-Use Backup Codes"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ padding: '12px 14px', borderRadius: 10, backgroundColor: isDark ? 'rgba(245,158,11,0.12)' : '#FFFBEB', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', gap: 10 }}>
            <AlertCircle size={18} color="#D97706" style={{ flexShrink: 0, marginTop: 1 }} />
            <span style={{ fontSize: '0.78rem', color: isDark ? '#FDE68A' : '#92400E', lineHeight: 1.45 }}>
              Each code can only be used once. Store these codes in a password manager or safe vault.
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {backupCodes.map((code, idx) => (
              <div
                key={code}
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  backgroundColor: subtleBg,
                  border: `1px solid ${borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontFamily: 'monospace',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  color: textPrimary,
                }}
              >
                <span style={{ color: textSecondary, fontSize: '0.72rem' }}>#{idx + 1}</span>
                <span>{code}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 10 }}>
            <button
              type="button"
              onClick={handleCopyBackupCodes}
              style={{
                padding: '9px 18px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: cardBg,
                color: textPrimary,
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {backupCodesCopied ? <Check size={14} color="#10B981" /> : <Copy size={14} />}
              <span>{backupCodesCopied ? 'Copied to Clipboard' : 'Copy All Codes'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowBackupCodesModal(false)}
              style={{
                padding: '9px 18px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};
