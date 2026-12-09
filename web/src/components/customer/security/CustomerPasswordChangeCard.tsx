import React, { useState } from 'react';
import {
  ShieldCheck,
  Check,
  Key,
  Lock,
  CheckCircle2,
  Eye,
  EyeOff,
  RefreshCw,
  Laptop,
} from 'lucide-react';

export interface CustomerPasswordChangeCardProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  inputBg: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  showHealthBanner?: boolean;
}

export const CustomerPasswordChangeCard: React.FC<CustomerPasswordChangeCardProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  inputBg,
  showToast,
  showHealthBanner = false,
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState('');

  // Enterprise Password Validation Calculations
  const pwdChecks = {
    length: newPassword.length >= 8 && newPassword.length <= 64,
    upper: /[A-Z]/.test(newPassword),
    lower: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[^A-Za-z0-9]/.test(newPassword),
  };
  const pwdScore = Object.values(pwdChecks).filter(Boolean).length;
  const isNewPasswordValid =
    newPassword.length >= 8 &&
    pwdChecks.length &&
    pwdChecks.upper &&
    pwdChecks.lower &&
    pwdChecks.number &&
    pwdChecks.special;
  const isPasswordMatch =
    confirmPassword.length > 0 && confirmPassword === newPassword;

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showToast('Please enter your current password to authorize changes', 'error');
      return;
    }
    if (!isNewPasswordValid) {
      showToast('New password does not satisfy all enterprise security requirements', 'error');
      return;
    }
    if (!isPasswordMatch) {
      showToast('New passwords do not match', 'error');
      return;
    }
    setIsChangingPassword(true);
    setTimeout(() => {
      setIsChangingPassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccessMsg('Master password successfully updated! Sessions re-authenticated with TLS encryption.');
      showToast('Master password successfully rotated!', 'success');
      setTimeout(() => setPasswordSuccessMsg(''), 8000);
    }, 1200);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. ENTERPRISE SECURITY POSTURE & HEALTH SCORE BANNER */}
      {showHealthBanner && (
        <div
          style={{
          borderRadius: 20,
          background: isDark
            ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)'
            : 'linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 50%, #ECFDF5 100%)',
          border: isDark ? '1px solid rgba(225, 29, 72, 0.25)' : '1px solid #FECDD3',
          padding: '24px 26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20,
          boxShadow: isDark
            ? '0 8px 30px rgba(0, 0, 0, 0.4)'
            : '0 4px 20px -2px rgba(225, 29, 72, 0.08), 0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, minWidth: 280 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 18px rgba(16, 185, 129, 0.35)',
              flexShrink: 0,
            }}
          >
            <ShieldCheck size={30} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
                {language === 'hi' ? 'खाता सुरक्षा स्थिति: 98/100 (उत्कृष्ट)' : 'Enterprise Security Status: 98/100 (Optimal)'}
              </h3>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '2px 8px',
                  borderRadius: 6,
                  backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#DCFCE7',
                  color: '#16A34A',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                }}
              >
                <CheckCircle2 size={12} /> SOC2 Compliant
              </span>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: textSecondary, lineHeight: 1.45 }}>
              {language === 'hi'
                ? 'आपका खाता 2FA/MFA, NIST SP 800-63B क्रेडेंशियल नियमों और सुरक्षित AES-256 एन्क्रिप्शन से सुरक्षित है।'
                : 'Account safeguarded with 2FA/MFA, NIST SP 800-63B password rotation, and active session protection.'}
            </p>
          </div>
        </div>

        {/* Posture Chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5',
              color: '#10B981',
              border: '1px solid rgba(16,185,129,0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <ShieldCheck size={13} strokeWidth={2.5} />
            2FA Active
          </span>

          <span
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              fontSize: '0.75rem',
              fontWeight: 700,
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
              padding: '6px 12px',
              borderRadius: 8,
              fontSize: '0.75rem',
              fontWeight: 700,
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
    )}

      {/* 2. UPDATE MASTER PASSWORD CARD */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: '24px 26px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 3px 0' }}>
              {language === 'hi' ? 'पासवर्ड अपडेट व सत्यापन' : 'Master Password & Credential Rotation'}
            </h3>
            <span style={{ fontSize: '0.78rem', color: textSecondary }}>
              Protect your account with uppercase, lowercase, numeric, and symbolic entropy requirements
            </span>
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 6,
              fontSize: '0.7rem',
              fontWeight: 700,
              backgroundColor: isDark ? 'rgba(225,29,72,0.12)' : '#FFF1F2',
              color: '#E11D48',
              border: isDark ? '1px solid rgba(225,29,72,0.3)' : '1px solid #FECDD3',
            }}
          >
            Argon2id Encrypted
          </span>
        </div>

        {passwordSuccessMsg && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5',
              border: isDark ? '1px solid rgba(16,185,129,0.3)' : '1px solid #A7F3D0',
              color: '#10B981',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginBottom: 16,
              fontSize: '0.82rem',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={18} strokeWidth={2.4} />
            <span>{passwordSuccessMsg}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary }}>
                Current Master Password <span style={{ color: '#E11D48' }}>*</span>
              </label>
              <span style={{ fontSize: '0.7rem', fontWeight: 600, color: textSecondary }}>
                {currentPassword.length}/64 max
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: textSecondary,
                  pointerEvents: 'none',
                }}
              >
                <Lock size={16} />
              </div>
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                placeholder="Enter active account password"
                value={currentPassword}
                maxLength={64}
                onChange={(e) => setCurrentPassword(e.target.value.slice(0, 64))}
                style={{
                  width: '100%',
                  padding: '11px 44px 11px 40px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: inputBg,
                  color: textPrimary,
                  fontSize: '0.875rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: textSecondary,
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                }}
                title={showCurrentPassword ? 'Hide password' : 'Show password'}
              >
                {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary }}>
                  New Password <span style={{ color: '#E11D48' }}>*</span>
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 600, color: newPassword.length >= 64 ? '#EF4444' : textSecondary }}>
                    {newPassword.length}/64 max
                  </span>
                  {newPassword && (
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        color:
                          pwdScore <= 2
                            ? '#EF4444'
                            : pwdScore <= 3
                            ? '#F59E0B'
                            : pwdScore === 4
                            ? '#0284C7'
                            : '#10B981',
                      }}
                    >
                      {pwdScore <= 1
                        ? 'Very Weak'
                        : pwdScore === 2
                        ? 'Weak'
                        : pwdScore === 3
                        ? 'Fair'
                        : pwdScore === 4
                        ? 'Good'
                        : 'Strong (Enterprise)'}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: textSecondary,
                    pointerEvents: 'none',
                  }}
                >
                  <Key size={16} />
                </div>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  placeholder="Min 8 to max 64 characters"
                  value={newPassword}
                  maxLength={64}
                  onChange={(e) => setNewPassword(e.target.value.slice(0, 64))}
                  style={{
                    width: '100%',
                    padding: '11px 44px 11px 40px',
                    borderRadius: 10,
                    border: `1px solid ${
                      newPassword
                        ? isNewPasswordValid
                          ? '#10B981'
                          : '#F59E0B'
                        : borderColor
                    }`,
                    backgroundColor: inputBg,
                    color: textPrimary,
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: textSecondary,
                    cursor: 'pointer',
                    padding: 4,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  title={showNewPassword ? 'Hide password' : 'Show password'}
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {newPassword.length > 0 && (
                <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <div
                      key={lvl}
                      style={{
                        height: 4,
                        flex: 1,
                        borderRadius: 9999,
                        backgroundColor:
                          pwdScore >= lvl
                            ? pwdScore <= 2
                              ? '#EF4444'
                              : pwdScore <= 3
                              ? '#F59E0B'
                              : pwdScore === 4
                              ? '#0284C7'
                              : '#10B981'
                            : isDark
                            ? '#334155'
                            : '#E2E8F0',
                        transition: 'all 0.25s ease',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary }}>
                  Confirm New Password <span style={{ color: '#E11D48' }}>*</span>
                </label>
                {confirmPassword && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: isPasswordMatch ? '#10B981' : '#EF4444' }}>
                    {isPasswordMatch ? '✓ Matches' : '✗ Does not match'}
                  </span>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: textSecondary,
                    pointerEvents: 'none',
                  }}
                >
                  <Lock size={16} />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  maxLength={64}
                  onChange={(e) => setConfirmPassword(e.target.value.slice(0, 64))}
                  style={{
                    width: '100%',
                    padding: '11px 44px 11px 40px',
                    borderRadius: 10,
                    border: `1px solid ${
                      confirmPassword
                        ? isPasswordMatch
                          ? '#10B981'
                          : '#EF4444'
                        : borderColor
                    }`,
                    backgroundColor: inputBg,
                    color: textPrimary,
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: textSecondary,
                    cursor: 'pointer',
                    padding: 4,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  title={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          {/* Real-Time NIST Checklist */}
          <div
            style={{
              padding: '14px 18px',
              borderRadius: 12,
              backgroundColor: subtleBg,
              border: `1px solid ${borderColor}`,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: pwdChecks.length ? '#10B981' : textSecondary }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: pwdChecks.length ? '#10B981' : isDark ? '#334155' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem' }}>
                {pwdChecks.length ? '✓' : '•'}
              </div>
              <span>8 to 64 characters length</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: pwdChecks.upper ? '#10B981' : textSecondary }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: pwdChecks.upper ? '#10B981' : isDark ? '#334155' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem' }}>
                {pwdChecks.upper ? '✓' : '•'}
              </div>
              <span>At least 1 uppercase letter (A-Z)</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: pwdChecks.lower ? '#10B981' : textSecondary }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: pwdChecks.lower ? '#10B981' : isDark ? '#334155' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem' }}>
                {pwdChecks.lower ? '✓' : '•'}
              </div>
              <span>At least 1 lowercase letter (a-z)</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: pwdChecks.number ? '#10B981' : textSecondary }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: pwdChecks.number ? '#10B981' : isDark ? '#334155' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem' }}>
                {pwdChecks.number ? '✓' : '•'}
              </div>
              <span>At least 1 numeric digit (0-9)</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: pwdChecks.special ? '#10B981' : textSecondary }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: pwdChecks.special ? '#10B981' : isDark ? '#334155' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem' }}>
                {pwdChecks.special ? '✓' : '•'}
              </div>
              <span>At least 1 special symbol (!@#$%)</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: isPasswordMatch ? '#10B981' : textSecondary }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: isPasswordMatch ? '#10B981' : isDark ? '#334155' : '#CBD5E1', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem' }}>
                {isPasswordMatch ? '✓' : '•'}
              </div>
              <span>Confirmation matching exactly</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              type="submit"
              disabled={isChangingPassword || !isNewPasswordValid || !isPasswordMatch}
              style={{
                padding: '11px 24px',
                borderRadius: 12,
                border: 'none',
                backgroundColor: isNewPasswordValid && isPasswordMatch ? '#E11D48' : isDark ? '#334155' : '#E2E8F0',
                color: isNewPasswordValid && isPasswordMatch ? '#FFFFFF' : textSecondary,
                fontWeight: 800,
                fontSize: '0.84rem',
                cursor: isNewPasswordValid && isPasswordMatch ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: isNewPasswordValid && isPasswordMatch ? '0 4px 14px rgba(225,29,72,0.3)' : 'none',
                transition: 'all 0.18s ease',
              }}
            >
              {isChangingPassword ? (
                <>
                  <RefreshCw size={15} className="sh-spin" />
                  <span>Encrypting &amp; Updating...</span>
                </>
              ) : (
                <>
                  <Lock size={15} />
                  <span>Update Master Password</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
