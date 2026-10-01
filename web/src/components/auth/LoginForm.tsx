import React from 'react';
import {
  Mail,
  Lock,
  ArrowRight,
  User,
  Wrench,
  Shield,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '../common/Button.js';
import { Input } from '../common/Input.js';
import { ServiceHubLogo } from '../common/ServiceHubLogo.js';

export type SelectedRole = 'CUSTOMER' | 'PROVIDER' | 'ADMIN';

export interface LoginFormProps {
  selectedRole: SelectedRole;
  handleRoleSelect: (role: SelectedRole) => void;
  errorMessage: string;
  email: string;
  handleEmailChange: (val: string) => void;
  handleEmailBlur: () => void;
  password: string;
  handlePasswordChange: (val: string) => void;
  handlePasswordBlur: () => void;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  rememberMe: boolean;
  setRememberMe: (rem: boolean) => void;
  isLoading: boolean;
  handleLoginSubmit: (e: React.FormEvent) => void;
  onForgotPasswordClick: () => void;
  onNavigate: (route: string) => void;
  fieldErrors: { email?: string; password?: string };
  touched: { email?: boolean; password?: boolean };
  theme: string;
  language: string;
  t: (key: string, fallback: string) => string;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  selectedRole,
  handleRoleSelect,
  errorMessage,
  email,
  handleEmailChange,
  handleEmailBlur,
  password,
  handlePasswordChange,
  handlePasswordBlur,
  showPassword,
  setShowPassword,
  rememberMe,
  setRememberMe,
  isLoading,
  handleLoginSubmit,
  onForgotPasswordClick,
  onNavigate,
  fieldErrors,
  touched,
  theme,
  language,
  t,
}) => {
  return (
    <>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 'var(--sh-radius-lg)',
            backgroundColor: 'rgba(225, 29, 72, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px auto',
            border: '1px solid rgba(225, 29, 72, 0.2)',
            boxShadow: '0 4px 14px rgba(225, 29, 72, 0.1)',
          }}
        >
          <ServiceHubLogo size="md" iconOnly />
        </div>
        <h1 style={{ fontSize: '1.625rem', marginBottom: 6 }}>
          {t('auth.signin_title', 'Sign in to ServiceHub')}
        </h1>
        <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.875rem' }}>
          {t('auth.signin_subtitle', 'Enter your credentials to access your appointments and dashboard.')}
        </p>
      </div>

      {/* Role Switcher Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 6,
          backgroundColor: 'var(--sh-bg-canvas)',
          padding: 4,
          borderRadius: 'var(--sh-radius-md)',
          border: '1px solid var(--sh-border)',
          marginBottom: 24,
        }}
      >
        {[
          { id: 'CUSTOMER' as SelectedRole, label: t('auth.role_customer', 'Customer'), icon: User },
          { id: 'PROVIDER' as SelectedRole, label: t('auth.role_provider', 'Professional'), icon: Wrench },
          { id: 'ADMIN' as SelectedRole, label: t('auth.role_admin', 'Admin'), icon: Shield },
        ].map((tab) => {
          const isSelected = selectedRole === tab.id;
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleRoleSelect(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '8px 10px',
                borderRadius: 'var(--sh-radius-sm)',
                border: 'none',
                backgroundColor: isSelected ? 'var(--sh-primary)' : 'transparent',
                color: isSelected ? '#FFFFFF' : 'var(--sh-text-secondary)',
                fontWeight: isSelected ? 700 : 500,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                transition: 'all 160ms ease',
              }}
            >
              <IconComponent size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {errorMessage && (
        <div
          style={{
            backgroundColor: 'var(--sh-danger-bg)',
            color: 'var(--sh-danger)',
            border: '1px solid var(--sh-danger-border)',
            padding: '10px 14px',
            borderRadius: 'var(--sh-radius-md)',
            fontSize: '0.875rem',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
          role="alert"
        >
          <AlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form
        onSubmit={handleLoginSubmit}
        noValidate
        autoComplete="on"
        method="POST"
        action="#"
        name="loginForm"
        id="login-form"
      >
        <Input
          label={t('auth.email', 'Email Address')}
          name="email"
          type="email"
          placeholder={
            selectedRole === 'CUSTOMER'
              ? 'client@example.com'
              : selectedRole === 'PROVIDER'
              ? 'specialist@example.com'
              : 'admin@servicehub.com'
          }
          value={email}
          maxLength={60}
          showCharCount={email.length > 50}
          onChange={(e) => handleEmailChange(e.target.value)}
          onInput={(e: React.FormEvent<HTMLInputElement>) => handleEmailChange((e.target as HTMLInputElement).value)}
          onBlur={handleEmailBlur}
          error={touched.email ? fieldErrors.email : undefined}
          iconLeft={<Mail size={18} />}
          required
          id="login-email"
          autoComplete="username"
          list="sh-email-autofill-options"
        />

        <datalist id="sh-email-autofill-options">
          <option value="client@servicehub.com">Customer Account (Verified)</option>
          <option value="provider@servicehub.com">Professional Partner</option>
          <option value="admin@servicehub.com">Administrator Portal</option>
          <option value="anantsingh20334411@gmail.com">Customer Account</option>
        </datalist>

        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <label className="sh-label" htmlFor="login-password">
              {t('auth.password', 'Password')}
              <span
                style={{
                  color: '#E11D48',
                  marginLeft: 4,
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  lineHeight: 1,
                }}
                title="Required"
                aria-hidden="true"
              >
                *
              </span>
            </label>
            <button
              type="button"
              onClick={onForgotPasswordClick}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--sh-primary)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {t('auth.forgot_password', 'Forgot Password?')}
            </button>
          </div>
          <Input
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder={t('auth.password_placeholder', 'Enter your password')}
            value={password}
            maxLength={64}
            onChange={(e) => handlePasswordChange(e.target.value)}
            onInput={(e: React.FormEvent<HTMLInputElement>) => handlePasswordChange((e.target as HTMLInputElement).value)}
            onBlur={handlePasswordBlur}
            error={touched.password ? fieldErrors.password : undefined}
            iconLeft={<Lock size={18} />}
            iconRight={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--sh-text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            }
            required
            id="login-password"
            autoComplete="current-password"
          />
        </div>

        {/* Enterprise Remember Me Checkbox & Security Indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 12,
            marginBottom: 16,
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <label
            htmlFor="login-remember-me"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              fontSize: '0.84rem',
              fontWeight: 500,
              color: 'var(--sh-text-secondary, #475569)',
              userSelect: 'none',
            }}
          >
            <input
              type="checkbox"
              id="login-remember-me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{
                width: 16,
                height: 16,
                accentColor: '#E11D48',
                cursor: 'pointer',
                borderRadius: 4,
              }}
            />
            <span>{t('auth.remember_me', 'Remember me')}</span>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: 6,
                backgroundColor: rememberMe ? (theme === 'dark' ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5') : (theme === 'dark' ? '#1E293B' : '#F1F5F9'),
                color: rememberMe ? '#10B981' : 'var(--sh-text-muted, #94A3B8)',
                border: rememberMe ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid var(--sh-border, #E2E8F0)',
                transition: 'all 0.2s ease',
              }}
              title={rememberMe ? 'Refresh token validity extended to 30 days' : 'Standard 7-day session token'}
            >
              {rememberMe ? (language === 'hi' ? '30 दिन Extended' : '30 Days Extended') : (language === 'hi' ? '7 दिन Default' : '7 Days Default')}
            </span>
          </label>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.75rem',
              color: '#059669',
              fontWeight: 600,
            }}
            title="Bank-Grade SSL Encrypted Transmission"
          >
            <ShieldCheck size={13} color="#059669" />
            <span>{t('auth.secure_signin', 'Secure Sign-In')}</span>
          </span>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          style={{ width: '100%', marginTop: 12 }}
          isLoading={isLoading}
          id="login-submit-btn"
          iconRight={<ArrowRight size={16} />}
        >
          {t('auth.signin_btn', 'Sign In')}
        </Button>
      </form>

      {/* Footer Registration Link */}
      <div style={{ marginTop: 24, textAlign: 'center', fontSize: '0.875rem', color: 'var(--sh-text-secondary)' }}>
        {t('auth.dont_have_account', "Don't have an account?")}{' '}
        <button
          type="button"
          onClick={() => onNavigate('register')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--sh-primary)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {t('auth.create_account', 'Create account')}
        </button>
      </div>
    </>
  );
};
