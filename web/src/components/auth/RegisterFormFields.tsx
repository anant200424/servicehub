import React from 'react';
import {
  Mail,
  Lock,
  Phone,
  Briefcase,
  MapPin,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '../common/Button.js';
import { Input } from '../common/Input.js';
import { ServiceHubLogo } from '../common/ServiceHubLogo.js';

export interface RegisterFormFieldsProps {
  role: 'CUSTOMER' | 'PROVIDER';
  setRole: (r: 'CUSTOMER' | 'PROVIDER') => void;
  apiError: string;
  firstName: string;
  lastName: string;
  handleNameChange: (field: 'firstName' | 'lastName', val: string) => void;
  email: string;
  handleEmailChange: (val: string) => void;
  phone: string;
  handlePhoneChange: (val: string) => void;
  businessName: string;
  setBusinessName: React.Dispatch<React.SetStateAction<string>>;
  city: string;
  setCity: React.Dispatch<React.SetStateAction<string>>;
  password: string;
  handlePasswordChange: (val: string) => void;
  confirmPassword: string;
  handleConfirmPasswordChange: (val: string) => void;
  showPassword: boolean;
  setShowPassword: (s: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (s: boolean) => void;
  pwdChecks: {
    length: boolean;
    upper: boolean;
    lower: boolean;
    number: boolean;
    special: boolean;
  };
  pwdScore: number;
  termsAccepted: boolean;
  setTermsAccepted: (t: boolean) => void;
  touched: Record<string, boolean>;
  fieldErrors: Record<string, string>;
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  handleBlur: (field: string) => void;
  isFormFullyValid: boolean;
  validFieldsCount: number;
  totalFields: number;
  isLoading: boolean;
  handleInitiateRegistration: (e: React.FormEvent) => void;
  onNavigate: (route: string) => void;
  language: string;
  t: (key: string, fallback: string) => string;
}

export const RegisterFormFields: React.FC<RegisterFormFieldsProps> = ({
  role,
  setRole,
  apiError,
  firstName,
  lastName,
  handleNameChange,
  email,
  handleEmailChange,
  phone,
  handlePhoneChange,
  businessName,
  setBusinessName,
  city,
  setCity,
  password,
  handlePasswordChange,
  confirmPassword,
  handleConfirmPasswordChange,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  pwdChecks,
  pwdScore,
  termsAccepted,
  setTermsAccepted,
  touched,
  fieldErrors,
  setFieldErrors,
  handleBlur,
  isFormFullyValid,
  validFieldsCount,
  totalFields,
  isLoading,
  handleInitiateRegistration,
  onNavigate,
  language,
  t,
}) => {
  return (
    <>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            backgroundColor: 'rgba(225, 29, 72, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 10px auto',
            border: '1px solid rgba(225, 29, 72, 0.2)',
            boxShadow: '0 4px 12px rgba(225, 29, 72, 0.1)',
          }}
        >
          <ServiceHubLogo size="sm" iconOnly />
        </div>
        <h1 style={{ fontSize: '1.45rem', marginBottom: 2, fontWeight: 800 }}>
          {t('auth.register_title_main', 'Create your ServiceHub Account')}
        </h1>
        <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.8125rem' }}>
          {t('auth.register_subtitle_main', 'Join thousands of verified professionals and happy customers.')}
        </p>
      </div>

      {/* Role Switcher */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
          backgroundColor: 'var(--sh-bg-canvas)',
          padding: 3,
          borderRadius: 'var(--sh-radius-md)',
          marginBottom: 14,
          border: '1px solid var(--sh-border)',
        }}
      >
        <button
          type="button"
          onClick={() => {
            setRole('CUSTOMER');
            setFieldErrors({});
          }}
          style={{
            padding: '7px 12px',
            borderRadius: 'var(--sh-radius-sm)',
            border: 'none',
            backgroundColor: role === 'CUSTOMER' ? 'var(--sh-bg-surface)' : 'transparent',
            fontWeight: role === 'CUSTOMER' ? 700 : 500,
            color: role === 'CUSTOMER' ? 'var(--sh-primary)' : 'var(--sh-text-secondary)',
            cursor: 'pointer',
            boxShadow: role === 'CUSTOMER' ? 'var(--sh-shadow-xs)' : 'none',
            fontSize: '0.84rem',
            transition: 'all var(--sh-transition-fast)',
          }}
        >
          {t('auth.i_am_customer', 'I am a Customer')}
        </button>
        <button
          type="button"
          onClick={() => {
            setRole('PROVIDER');
            setFieldErrors({});
          }}
          style={{
            padding: '7px 12px',
            borderRadius: 'var(--sh-radius-sm)',
            border: 'none',
            backgroundColor: role === 'PROVIDER' ? 'var(--sh-bg-surface)' : 'transparent',
            fontWeight: role === 'PROVIDER' ? 700 : 500,
            color: role === 'PROVIDER' ? 'var(--sh-primary)' : 'var(--sh-text-secondary)',
            cursor: 'pointer',
            boxShadow: role === 'PROVIDER' ? 'var(--sh-shadow-xs)' : 'none',
            fontSize: '0.84rem',
            transition: 'all var(--sh-transition-fast)',
          }}
        >
          {t('auth.i_am_partner', 'I am a Service Partner')}
        </button>
      </div>

      {apiError && (
        <div
          style={{
            backgroundColor: '#FEF2F2',
            color: 'var(--sh-danger)',
            border: '1px solid #FECDD3',
            padding: '10px 14px',
            borderRadius: 'var(--sh-radius-md)',
            fontSize: '0.84rem',
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
          role="alert"
        >
          <AlertCircle size={17} style={{ flexShrink: 0 }} />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleInitiateRegistration} noValidate>
        {/* Row 1: First & Last Name */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <Input
            label={t('auth.first_name', 'First Name')}
            placeholder={language === 'hi' ? 'पहला नाम डालें' : 'Enter first name'}
            value={firstName}
            maxLength={30}
            onChange={(e) => handleNameChange('firstName', e.target.value)}
            onBlur={() => handleBlur('firstName')}
            error={touched.firstName ? fieldErrors.firstName : undefined}
            required
            autoComplete="given-name"
            style={{ textTransform: 'capitalize' }}
          />
          <Input
            label={t('auth.last_name', 'Last Name')}
            placeholder={language === 'hi' ? 'अंतिम नाम डालें' : 'Enter last name'}
            value={lastName}
            maxLength={30}
            onChange={(e) => handleNameChange('lastName', e.target.value)}
            onBlur={() => handleBlur('lastName')}
            error={touched.lastName ? fieldErrors.lastName : undefined}
            required
            autoComplete="family-name"
            style={{ textTransform: 'capitalize' }}
          />
        </div>

        {/* Row 2: Email & Phone Number */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <Input
            label={t('auth.email', 'Email Address')}
            type="email"
            placeholder={t('auth.email_placeholder', 'Enter email address')}
            value={email}
            maxLength={60}
            showCharCount={email.length > 50}
            onChange={(e) => handleEmailChange(e.target.value)}
            onBlur={() => handleBlur('email')}
            error={touched.email ? fieldErrors.email : undefined}
            iconLeft={<Mail size={17} />}
            required
            autoComplete="email"
          />
          <Input
            label={t('auth.mobile_number', 'Mobile Phone Number')}
            type="tel"
            placeholder={language === 'hi' ? '10-digit mobile number डालें' : 'Enter 10-digit mobile number'}
            value={phone}
            maxLength={10}
            showCharCount={phone.length > 0}
            onChange={(e) => handlePhoneChange(e.target.value)}
            onBlur={() => handleBlur('phone')}
            error={touched.phone ? fieldErrors.phone : undefined}
            iconLeft={<Phone size={17} />}
            required
            autoComplete="tel"
          />
        </div>

        {/* Row 3 (Partner only): Business / Trade Name & Operational City */}
        {role === 'PROVIDER' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <Input
              label={t('auth.business_name', 'Business / Trade Name')}
              placeholder={t('auth.business_name_placeholder', 'Enter business name')}
              value={businessName}
              maxLength={60}
              onChange={(e) => {
                const clean = e.target.value.slice(0, 60);
                setBusinessName(clean);
                if (touched.businessName && clean.trim().length >= 3) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.businessName;
                    return next;
                  });
                }
              }}
              onBlur={() => handleBlur('businessName')}
              error={touched.businessName ? fieldErrors.businessName : undefined}
              iconLeft={<Briefcase size={17} />}
              required
            />
            <Input
              label={t('auth.operational_city', 'Operational City')}
              placeholder={t('auth.operational_city_placeholder', 'Enter operational city (e.g. Bengaluru)')}
              value={city}
              maxLength={40}
              onChange={(e) => {
                const clean = e.target.value.slice(0, 40);
                setCity(clean);
                if (touched.city && clean.trim().length >= 2) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.city;
                    return next;
                  });
                }
              }}
              onBlur={() => handleBlur('city')}
              error={touched.city ? fieldErrors.city : undefined}
              iconLeft={<MapPin size={17} />}
              required
            />
          </div>
        )}

        {/* Row 4: Create Password & Confirm Password side-by-side */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <div>
            <Input
              label={t('auth.create_password', 'Create Password')}
              type={showPassword ? 'text' : 'password'}
              placeholder={t('auth.password_placeholder_create', 'Create a strong password')}
              value={password}
              maxLength={64}
              onChange={(e) => handlePasswordChange(e.target.value)}
              onBlur={() => handleBlur('password')}
              error={touched.password ? fieldErrors.password : undefined}
              iconLeft={<Lock size={17} />}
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
              autoComplete="new-password"
            />
          </div>

          <div>
            <Input
              label={t('auth.confirm_password', 'Confirm Password')}
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder={t('auth.confirm_password_placeholder', 'Re-enter your password')}
              value={confirmPassword}
              maxLength={64}
              onChange={(e) => handleConfirmPasswordChange(e.target.value)}
              onBlur={() => handleBlur('confirmPassword')}
              error={touched.confirmPassword ? fieldErrors.confirmPassword : undefined}
              iconLeft={<Lock size={17} />}
              iconRight={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--sh-text-muted)',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  title={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              }
              required
              autoComplete="new-password"
            />
          </div>
        </div>

        {/* Live Password Strength Meter */}
        {password.length > 0 && (
          <div style={{ marginTop: -10, marginBottom: 12 }}>
            <div className="sh-pwd-meter" style={{ height: 3, marginBottom: 4 }}>
              {[1, 2, 3, 4, 5].map((level) => (
                <div
                  key={level}
                  className="sh-pwd-bar"
                  style={{
                    backgroundColor:
                      pwdScore >= level
                        ? pwdScore <= 2
                          ? 'var(--sh-danger)'
                          : pwdScore <= 3
                          ? 'var(--sh-warning)'
                          : 'var(--sh-success)'
                        : 'var(--sh-border)',
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', fontSize: '0.72rem', color: 'var(--sh-text-secondary)' }}>
              <span style={{ color: pwdChecks.length ? 'var(--sh-success)' : 'var(--sh-text-muted)' }}>
                {pwdChecks.length ? '✓' : '○'} {language === 'hi' ? '8+ अक्षर' : '8+ chars'}
              </span>
              <span style={{ color: pwdChecks.upper ? 'var(--sh-success)' : 'var(--sh-text-muted)' }}>
                {pwdChecks.upper ? '✓' : '○'} {language === 'hi' ? 'बड़ा अक्षर (Uppercase)' : 'Uppercase'}
              </span>
              <span style={{ color: pwdChecks.lower ? 'var(--sh-success)' : 'var(--sh-text-muted)' }}>
                {pwdChecks.lower ? '✓' : '○'} {language === 'hi' ? 'छोटा अक्षर (Lowercase)' : 'Lowercase'}
              </span>
              <span style={{ color: pwdChecks.number ? 'var(--sh-success)' : 'var(--sh-text-muted)' }}>
                {pwdChecks.number ? '✓' : '○'} {language === 'hi' ? 'संख्या (Number)' : 'Number'}
              </span>
              <span style={{ color: pwdChecks.special ? 'var(--sh-success)' : 'var(--sh-text-muted)' }}>
                {pwdChecks.special ? '✓' : '○'} {language === 'hi' ? 'विशेष चिन्ह (Special)' : 'Special char'}
              </span>
            </div>
          </div>
        )}

        {/* Terms Checkbox */}
        <div style={{ margin: '8px 0 16px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              id="terms"
              checked={termsAccepted}
              onChange={(e) => {
                setTermsAccepted(e.target.checked);
                if (e.target.checked) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.termsAccepted;
                    return next;
                  });
                }
              }}
              style={{ accentColor: 'var(--sh-primary)', cursor: 'pointer', width: 16, height: 16 }}
            />
            <label htmlFor="terms" style={{ fontSize: '0.8125rem', color: 'var(--sh-text-secondary)', cursor: 'pointer' }}>
              {t('auth.terms_agreement', "I agree to ServiceHub's Terms of Service and Privacy Policy.")} <span style={{ color: '#E11D48', marginLeft: 2, fontWeight: 700 }} title="Required" aria-hidden="true">*</span>
            </label>
          </div>
          {touched.termsAccepted && fieldErrors.termsAccepted && (
            <span className="sh-form-error" style={{ marginTop: 4 }}>
              <AlertCircle size={14} />
              <span>{fieldErrors.termsAccepted}</span>
            </span>
          )}
        </div>

        {/* Conditional Create Account Button */}
        {isFormFullyValid ? (
          <Button
            type="submit"
            variant="primary"
            size="lg"
            style={{
              width: '100%',
              padding: '12px 20px',
              fontWeight: 700,
              fontSize: '0.9375rem',
              backgroundColor: '#E11D48',
              borderColor: '#E11D48',
              boxShadow: '0 4px 16px rgba(225, 29, 72, 0.38)',
              animation: 'fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            isLoading={isLoading}
            id="register-submit-btn"
          >
            {isLoading ? (language === 'hi' ? 'Verification Code भेजा जा रहा है...' : 'Sending Verification Code...') : t('auth.create_account', 'Create Account')}
          </Button>
        ) : (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--sh-radius-md)',
              backgroundColor: 'rgba(255, 241, 244, 0.85)',
              border: '1.5px dashed rgba(225, 29, 72, 0.28)',
              textAlign: 'center',
              color: 'var(--sh-text-secondary)',
              fontSize: '0.84rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
            id="register-completion-guidance"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#E11D48', fontWeight: 600, fontSize: '0.84rem' }}>
              <ShieldCheck size={16} />
              <span>{t('auth.complete_all_fields', 'Please complete all required fields correctly to reveal Create Account button')}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', maxWidth: 280, marginTop: 2 }}>
              <div style={{ flex: 1, height: 5, backgroundColor: 'rgba(225, 29, 72, 0.12)', borderRadius: 9999, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${Math.round((validFieldsCount / totalFields) * 100)}%`,
                    backgroundColor: '#E11D48',
                    borderRadius: 9999,
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#E11D48' }}>
                {validFieldsCount}/{totalFields} {t('auth.completed', 'Completed')}
              </span>
            </div>
          </div>
        )}
      </form>

      <div style={{ marginTop: 14, textAlign: 'center', fontSize: '0.84rem', color: 'var(--sh-text-secondary)' }}>
        {t('auth.already_have_account', 'Already have an account?')}{' '}
        <button
          onClick={() => onNavigate('login')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--sh-primary)',
            fontWeight: 700,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {t('auth.login', 'Sign in')}
        </button>
      </div>
    </>
  );
};
