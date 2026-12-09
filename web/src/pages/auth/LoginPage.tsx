import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../components/common/ToastContext.js';
import { apiRequest } from '../../services/apiClient.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { validateEmailFormat } from '../../utils/validation.js';
import { ArrowLeft } from 'lucide-react';
import { AuthShell } from '../../components/auth/AuthShell.js';
import { LoginForm } from '../../components/auth/LoginForm.js';
import { ForgotPasswordForms, AuthMode } from '../../components/auth/ForgotPasswordForms.js';

interface LoginPageProps {
  onNavigate: (route: string, params?: any) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { user, isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const { t, theme, language } = useThemeLanguage();

  const [authMode, setAuthMode] = useState<AuthMode>('LOGIN');

  // Auto-redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        onNavigate('admin-dashboard');
      } else if (user.role === 'PROVIDER') {
        onNavigate('provider-dashboard');
      } else {
        onNavigate('customer-dashboard');
      }
    }
  }, [isAuthenticated, user]);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Auto-populate remembered email on device
  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem('sh_remember_email');
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch {}
  }, []);

  // Field-level validation and touched state
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});

  // Forgot password form state
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [isResettingPass, setIsResettingPass] = useState(false);
  const [_resetFeedback, setResetFeedback] = useState<string | null>(null);
  const [debugToken, setDebugToken] = useState<string | null>(null);

  const handleEmailChange = (val: string) => {
    const clean = val.replace(/\s/g, '').slice(0, 60);
    setEmail(clean);
    if (errorMessage) setErrorMessage('');
    if (touched.email) {
      if (!clean) {
        setFieldErrors((prev) => ({ ...prev, email: t('validation.email_required', 'Email address is required') }));
      } else if (!validateEmailFormat(clean)) {
        setFieldErrors((prev) => ({ ...prev, email: t('validation.email_invalid', 'Please enter a valid email address') }));
      } else {
        setFieldErrors((prev) => ({ ...prev, email: undefined }));
      }
    }
  };

  const handlePasswordChange = (val: string) => {
    const clean = val.slice(0, 64);
    setPassword(clean);
    if (errorMessage) setErrorMessage('');
    if (touched.password) {
      if (!clean) {
        setFieldErrors((prev) => ({ ...prev, password: t('validation.password_required', 'Password is required') }));
      } else if (clean.length < 6) {
        setFieldErrors((prev) => ({ ...prev, password: t('validation.password_too_short', 'Password must be at least 6 characters') }));
      } else {
        setFieldErrors((prev) => ({ ...prev, password: undefined }));
      }
    }
  };

  const handleEmailBlur = () => {
    setTouched((prev) => ({ ...prev, email: true }));
    if (!email) {
      setFieldErrors((prev) => ({ ...prev, email: t('validation.email_required', 'Email address is required') }));
    } else if (!validateEmailFormat(email)) {
      setFieldErrors((prev) => ({ ...prev, email: t('validation.email_invalid', 'Please enter a valid email address') }));
    }
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    if (!password) {
      setFieldErrors((prev) => ({ ...prev, password: t('validation.password_required', 'Password is required') }));
    } else if (password.length < 6) {
      setFieldErrors((prev) => ({ ...prev, password: t('validation.password_too_short', 'Password must be at least 6 characters') }));
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    setTouched({ email: true, password: true });

    let hasErr = false;
    const errors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errors.email = t('validation.email_required', 'Email address is required');
      hasErr = true;
    } else if (!validateEmailFormat(email.trim())) {
      errors.email = t('validation.email_invalid', 'Please enter a valid email address');
      hasErr = true;
    }

    if (!password) {
      errors.password = t('validation.password_required', 'Password is required');
      hasErr = true;
    } else if (password.length < 6) {
      errors.password = t('validation.password_too_short', 'Password must be at least 6 characters');
      hasErr = true;
    }

    if (hasErr) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);

    try {
      const res = await login({
        email: email.trim().toLowerCase(),
        password,
        rememberMe,
      });

      if (!res.success) {
        const msg = res.error || t('auth.login_failed', 'Invalid email or password.');
        setErrorMessage(msg);
        showToast(msg, 'error');
        setIsLoading(false);
        return;
      }

      if (rememberMe) {
        localStorage.setItem('sh_remember_email', email.trim().toLowerCase());
      } else {
        localStorage.removeItem('sh_remember_email');
      }

      showToast(t('auth.login_success', 'Signed in successfully!'), 'success');

      // Check if user came from an in-progress booking flow
      const pendingBookingStr = sessionStorage.getItem('servicehub_pending_booking');
      if (pendingBookingStr) {
        try {
          const pending = JSON.parse(pendingBookingStr);
          sessionStorage.removeItem('servicehub_pending_booking');
          if (pending?.route) {
            onNavigate(pending.route, pending.params);
            return;
          }
        } catch {
          // Non-blocking fallback
        }
      }

      // Default routing based on authenticated user's role
      const actualRole = res.user?.role;
      if (actualRole === 'ADMIN' || actualRole === 'SUPER_ADMIN') {
        onNavigate('admin');
      } else if (actualRole === 'PROVIDER') {
        onNavigate('provider');
      } else {
        onNavigate('customer');
      }
    } catch {
      const msg = t('auth.network_error', 'Network error. Please check your connection and try again.');
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendResetEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail || !validateEmailFormat(forgotEmail)) {
      showToast('Please enter a valid email address', 'error');
      return;
    }

    setIsSendingReset(true);
    setDebugToken(null);
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail.trim().toLowerCase() }),
      });

      if (res.success) {
        setResetFeedback('Reset code dispatched to your email address.');
        if (res.data?.resetToken) {
          setDebugToken(res.data.resetToken);
          setResetToken(res.data.resetToken);
        }
        setAuthMode('FORGOT_VERIFY');
        showToast('Password reset code sent to your email!', 'success');
      } else {
        showToast(res.error?.message || 'Failed to send reset code', 'error');
      }
    } catch {
      showToast('Network error while requesting password reset', 'error');
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken.trim()) {
      showToast('Please enter the reset code from your email', 'error');
      return;
    }
    if (newPassword.length < 8) {
      showToast('Password must be at least 8 characters long', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setIsResettingPass(true);
    try {
      const res = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token: resetToken.trim(),
          password: newPassword,
        }),
      });

      if (res.success) {
        showToast('Password reset successfully! Please sign in with your new password.', 'success');
        setAuthMode('LOGIN');
        setPassword('');
      } else {
        showToast(res.error?.message || 'Invalid or expired reset token', 'error');
      }
    } catch {
      showToast('Network error while updating password', 'error');
    } finally {
      setIsResettingPass(false);
    }
  };

  return (
    <AuthShell
      backButtonId="login-back-to-home-btn"
      onNavigate={onNavigate}
      maxWidth={440}
    >
      {authMode === 'LOGIN' ? (
        <LoginForm
          errorMessage={errorMessage}
          email={email}
          handleEmailChange={handleEmailChange}
          handleEmailBlur={handleEmailBlur}
          password={password}
          handlePasswordChange={handlePasswordChange}
          handlePasswordBlur={handlePasswordBlur}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          rememberMe={rememberMe}
          setRememberMe={setRememberMe}
          isLoading={isLoading}
          handleLoginSubmit={handleLoginSubmit}
          onForgotPasswordClick={() => {
            setForgotEmail(email);
            setAuthMode('FORGOT_REQUEST');
          }}
          onNavigate={onNavigate}
          fieldErrors={fieldErrors}
          touched={touched}
          theme={theme}
          language={language}
          t={t}
        />
      ) : (
        <ForgotPasswordForms
          authMode={authMode}
          setAuthMode={setAuthMode}
          forgotEmail={forgotEmail}
          setForgotEmail={setForgotEmail}
          isSendingReset={isSendingReset}
          handleSendResetEmail={handleSendResetEmail}
          debugToken={debugToken}
          resetToken={resetToken}
          setResetToken={setResetToken}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          showNewPassword={showNewPassword}
          setShowNewPassword={setShowNewPassword}
          isResettingPass={isResettingPass}
          handleResetPasswordSubmit={handleResetPasswordSubmit}
          language={language}
          t={t}
          showToast={showToast}
        />
      )}
    </AuthShell>
  );
};
