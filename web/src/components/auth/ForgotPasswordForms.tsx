import React from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
  Copy,
} from 'lucide-react';
import { Button } from '../common/Button.js';
import { Input } from '../common/Input.js';

export type AuthMode = 'LOGIN' | 'FORGOT_REQUEST' | 'FORGOT_VERIFY';

export interface ForgotPasswordFormsProps {
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  forgotEmail: string;
  setForgotEmail: (email: string) => void;
  isSendingReset: boolean;
  handleSendResetEmail: (e: React.FormEvent) => void;
  debugToken: string | null;
  resetToken: string;
  setResetToken: (token: string) => void;
  newPassword: string;
  setNewPassword: (pwd: string) => void;
  confirmPassword: string;
  setConfirmPassword: (pwd: string) => void;
  showNewPassword: boolean;
  setShowNewPassword: (show: boolean) => void;
  isResettingPass: boolean;
  handleResetPasswordSubmit: (e: React.FormEvent) => void;
  language: string;
  t: (key: string, fallback: string) => string;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const ForgotPasswordForms: React.FC<ForgotPasswordFormsProps> = ({
  authMode,
  setAuthMode,
  forgotEmail,
  setForgotEmail,
  isSendingReset,
  handleSendResetEmail,
  debugToken,
  resetToken,
  setResetToken,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  showNewPassword,
  setShowNewPassword,
  isResettingPass,
  handleResetPasswordSubmit,
  language,
  t,
  showToast,
}) => {
  if (authMode === 'FORGOT_REQUEST') {
    return (
      <div>
        <button
          type="button"
          onClick={() => setAuthMode('LOGIN')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'none',
            border: 'none',
            color: 'var(--sh-text-secondary)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: 16,
            padding: 0,
          }}
        >
          <ArrowLeft size={16} />
          <span>{t('auth.back_to_login', 'Back to Sign In')}</span>
        </button>

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 'var(--sh-radius-lg)',
              backgroundColor: 'var(--sh-primary-light)',
              color: 'var(--sh-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px auto',
              border: '1px solid var(--sh-primary-border)',
            }}
          >
            <KeyRound size={26} />
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>
            {t('auth.reset_password_title', 'Reset Your Password')}
          </h2>
          <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.875rem' }}>
            {t('auth.reset_password_subtitle', 'Enter your registered email address to receive an SMTP reset code.')}
          </p>
        </div>

        <form onSubmit={handleSendResetEmail}>
          <Input
            label={t('auth.email', 'Email Address')}
            type="email"
            placeholder="name@example.com"
            value={forgotEmail}
            maxLength={60}
            onChange={(e) => setForgotEmail(e.target.value.replace(/\s/g, '').slice(0, 60))}
            iconLeft={<Mail size={18} />}
            required
            id="forgot-email"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            style={{ width: '100%', marginTop: 8 }}
            isLoading={isSendingReset}
            id="send-reset-btn"
          >
            {t('auth.send_reset_code', 'Send Reset Code')}
          </Button>
        </form>
      </div>
    );
  }

  if (authMode === 'FORGOT_VERIFY') {
    return (
      <div>
        <button
          type="button"
          onClick={() => setAuthMode('FORGOT_REQUEST')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'none',
            border: 'none',
            color: 'var(--sh-text-secondary)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: 16,
            padding: 0,
          }}
        >
          <ArrowLeft size={16} />
          <span>{language === 'hi' ? 'वापस जाएं' : 'Back'}</span>
        </button>

        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 'var(--sh-radius-lg)',
              backgroundColor: 'var(--sh-success-bg)',
              color: 'var(--sh-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px auto',
              border: '1px solid var(--sh-success-border)',
            }}
          >
            <CheckCircle2 size={26} />
          </div>
          <h2 style={{ fontSize: '1.375rem', marginBottom: 6 }}>
            {language === 'hi' ? 'Security Code दर्ज करें' : 'Enter Security Code'}
          </h2>
          <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.875rem' }}>
            {language === 'hi' ? (
              <>हमने <strong>{forgotEmail}</strong> पर सुरक्षा reset code भेजा है।</>
            ) : (
              <>We sent a security reset code to <strong>{forgotEmail}</strong>.</>
            )}
          </p>
        </div>

        {/* In development: Show copyable debug token */}
        {debugToken && (
          <div
            style={{
              backgroundColor: 'var(--sh-primary-light)',
              border: '1px dashed var(--sh-primary-border)',
              borderRadius: 'var(--sh-radius-md)',
              padding: '12px 14px',
              marginBottom: 18,
              fontSize: '0.8125rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontWeight: 700, color: 'var(--sh-primary)' }}>⚡ Dev Mode SMTP Code:</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(debugToken);
                  showToast('Code copied to clipboard!', 'info');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--sh-primary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}
              >
                <Copy size={12} /> Copy
              </button>
            </div>
            <code style={{ fontSize: '0.75rem', wordBreak: 'break-all', color: 'var(--sh-text-primary)' }}>
              {debugToken}
            </code>
          </div>
        )}

        <form onSubmit={handleResetPasswordSubmit}>
          <Input
            label={t('auth.enter_reset_code', 'Security Reset Code')}
            type="text"
            placeholder={language === 'hi' ? 'Email से प्राप्त code पेस्ट करें' : 'Paste code from email'}
            value={resetToken}
            maxLength={64}
            onChange={(e) => setResetToken(e.target.value.trim().slice(0, 64))}
            iconLeft={<KeyRound size={18} />}
            required
            id="reset-token-input"
          />

          <div style={{ position: 'relative' }}>
            <Input
              label={t('auth.new_password', 'New Password')}
              type={showNewPassword ? 'text' : 'password'}
              placeholder={language === 'hi' ? 'कम से कम 8 अक्षर' : 'At least 8 characters'}
              value={newPassword}
              maxLength={64}
              onChange={(e) => setNewPassword(e.target.value.slice(0, 64))}
              iconLeft={<Lock size={18} />}
              required
              id="new-password-input"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              style={{
                position: 'absolute',
                right: 12,
                top: 38,
                background: 'none',
                border: 'none',
                color: 'var(--sh-text-muted)',
                cursor: 'pointer',
                padding: 4,
              }}
            >
              {showNewPassword ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>

          <Input
            label={t('auth.confirm_password', 'Confirm New Password')}
            type={showNewPassword ? 'text' : 'password'}
            placeholder={language === 'hi' ? 'नया password दोबारा डालें' : 'Re-enter new password'}
            value={confirmPassword}
            maxLength={64}
            onChange={(e) => setConfirmPassword(e.target.value.slice(0, 64))}
            iconLeft={<Lock size={18} />}
            required
            id="confirm-password-input"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            style={{ width: '100%', marginTop: 8 }}
            isLoading={isResettingPass}
            id="confirm-reset-btn"
          >
            {t('auth.confirm_reset', 'Update Password')}
          </Button>
        </form>
      </div>
    );
  }

  return null;
};
