import React from 'react';
import {
  Mail,
  Lock,
  Briefcase,
  MapPin,
  AlertCircle,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  Check,
} from 'lucide-react';
import { Button } from '../common/Button.js';
import { Input } from '../common/Input.js';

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
  isLoading,
  handleInitiateRegistration,
  onNavigate,
  language,
  t,
}) => {
  return (
    <div>
      {/* Account Type Selector Label */}
      <div
        style={{
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: 'var(--sh-text-secondary)',
          marginBottom: 8,
        }}
      >
        {language === 'hi' ? 'आप किस रूप में जुड़ना चाहते हैं?' : 'Who are you joining as?'}
      </div>

      {/* Account Type Selector */}
      <div
        role="radiogroup"
        aria-label={t('auth.account_type', 'Account Type')}
        className="sh-register-role-grid"
      >
        <button
          type="button"
          role="radio"
          aria-checked={role === 'CUSTOMER'}
          className={`sh-register-role-card ${role === 'CUSTOMER' ? 'active' : ''}`}
          onClick={() => {
            setRole('CUSTOMER');
            setFieldErrors({});
          }}
        >
          <div className="sh-register-role-top-row">
            <div className="sh-register-role-icon">
              <User size={17} />
            </div>
            <span className="sh-register-role-badge customer">
              {language === 'hi' ? '🎁 ₹200 स्वागत छूट' : '🎁 ₹200 Welcome Gift'}
            </span>
          </div>
          <div className="sh-register-role-content">
            <span className="sh-register-role-title">
              {t('auth.i_am_customer', 'I am a Customer')}
            </span>
            <span className="sh-register-role-desc">
              {language === 'hi' ? '30 मिनट में त्वरित होम सेवाएं बुक करें' : 'Book trusted home services in 30 mins'}
            </span>
          </div>
          <div className="sh-register-role-dot" aria-hidden="true" />
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={role === 'PROVIDER'}
          className={`sh-register-role-card ${role === 'PROVIDER' ? 'active' : ''}`}
          onClick={() => {
            setRole('PROVIDER');
            setFieldErrors({});
          }}
        >
          <div className="sh-register-role-top-row">
            <div className="sh-register-role-icon">
              <Briefcase size={17} />
            </div>
            <span className="sh-register-role-badge provider">
              {language === 'hi' ? '⚡ 0% शुल्क + साप्ताहिक आय' : '⚡ 0% Fee & Weekly Pay'}
            </span>
          </div>
          <div className="sh-register-role-content">
            <span className="sh-register-role-title">
              {t('auth.i_am_partner', 'I am a Service Partner')}
            </span>
            <span className="sh-register-role-desc">
              {language === 'hi' ? 'हर माह ₹45,000+ कमाएं व व्यापार बढ़ाएं' : 'Earn ₹45,000+ monthly with direct leads'}
            </span>
          </div>
          <div className="sh-register-role-dot" aria-hidden="true" />
        </button>
      </div>

      {/* Global API Error Alert */}
      {apiError && (
        <div
          style={{
            backgroundColor: '#FEF2F2',
            color: 'var(--sh-danger)',
            border: '1px solid #FECDD3',
            padding: '10px 14px',
            borderRadius: 'var(--sh-radius-md)',
            fontSize: '0.84rem',
            marginBottom: 16,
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
        <div className="sh-register-grid-2col">
          <Input
            id="register-first-name"
            label={t('auth.first_name', 'First Name')}
            placeholder={language === 'hi' ? 'पहला नाम डालें' : 'e.g. Rahul'}
            value={firstName}
            maxLength={30}
            onChange={(e) => handleNameChange('firstName', e.target.value)}
            onBlur={() => handleBlur('firstName')}
            error={touched.firstName ? fieldErrors.firstName : undefined}
            required
            autoComplete="given-name"
            autoCapitalize="words"
            style={{ textTransform: 'capitalize' }}
          />
          <Input
            id="register-last-name"
            label={t('auth.last_name', 'Last Name')}
            placeholder={language === 'hi' ? 'अंतिम नाम डालें' : 'e.g. Sharma'}
            value={lastName}
            maxLength={30}
            onChange={(e) => handleNameChange('lastName', e.target.value)}
            onBlur={() => handleBlur('lastName')}
            error={touched.lastName ? fieldErrors.lastName : undefined}
            required
            autoComplete="family-name"
            autoCapitalize="words"
            style={{ textTransform: 'capitalize' }}
          />
        </div>

        {/* Row 2: Email & Phone Number */}
        <div className="sh-register-grid-2col">
          <Input
            id="register-email"
            label={t('auth.email', 'Email Address')}
            type="email"
            placeholder={t('auth.email_placeholder', 'name@example.com')}
            value={email}
            maxLength={60}
            onChange={(e) => handleEmailChange(e.target.value)}
            onBlur={() => handleBlur('email')}
            error={touched.email ? fieldErrors.email : undefined}
            iconLeft={<Mail size={16} />}
            required
            autoComplete="email"
          />

          {/* Dedicated Indian Phone Number Input with +91 Badge */}
          <div className="sh-form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="register-phone" className="sh-label" style={{ marginBottom: 4 }}>
                {t('auth.mobile_number', 'Mobile Number')}
                <span style={{ color: '#E11D48', marginLeft: 4, fontWeight: 700 }} title="Required">*</span>
              </label>
            </div>
            <div className="sh-phone-input-wrapper">
              <div className="sh-phone-prefix-badge" aria-hidden="true">
                <span>🇮🇳 +91</span>
              </div>
              <input
                id="register-phone"
                type="tel"
                inputMode="numeric"
                className={`sh-input sh-phone-input ${touched.phone && fieldErrors.phone ? 'error' : ''}`}
                placeholder="98765 43210"
                value={phone}
                maxLength={10}
                onChange={(e) => handlePhoneChange(e.target.value)}
                onBlur={() => handleBlur('phone')}
                autoComplete="tel"
                required
                aria-required="true"
                aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                aria-describedby={touched.phone && fieldErrors.phone ? 'register-phone-error' : undefined}
              />
            </div>
            {touched.phone && fieldErrors.phone && (
              <span id="register-phone-error" className="sh-form-error" style={{ marginTop: 4 }}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                <span>{fieldErrors.phone}</span>
              </span>
            )}
          </div>
        </div>

        {/* Row 3 (Partner only): Business / Trade Name & Operational City */}
        {role === 'PROVIDER' && (
          <>
            <div className="sh-register-grid-2col">
              <Input
                id="register-business-name"
                label={t('auth.business_name', 'Business / Trade Name')}
                placeholder={t('auth.business_name_placeholder', 'e.g. Apex Electrical Works')}
                value={businessName}
                maxLength={60}
                onChange={(e) => {
                  let clean = e.target.value.slice(0, 60);
                  clean = clean.replace(/\b[a-zA-Z]/g, (c) => c.toUpperCase());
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
                iconLeft={<Briefcase size={16} />}
                required
                autoCapitalize="words"
                style={{ textTransform: 'capitalize' }}
              />
              <Input
                id="register-city"
                label={t('auth.operational_city', 'Operational City')}
                placeholder={t('auth.operational_city_placeholder', 'e.g. Bengaluru')}
                value={city}
                maxLength={40}
                onChange={(e) => {
                  let clean = e.target.value.slice(0, 40);
                  clean = clean.replace(/\b[a-zA-Z]/g, (c) => c.toUpperCase());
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
                iconLeft={<MapPin size={16} />}
                required
                autoCapitalize="words"
                style={{ textTransform: 'capitalize' }}
              />
            </div>
            {/* Quick Metro Hub Selector */}
            <div className="sh-quick-city-picker" aria-label="Quick Select Operational City">
              <span className="sh-quick-city-label">
                {language === 'hi' ? 'प्रमुख शहर:' : 'Popular Hubs:'}
              </span>
              {['Bengaluru', 'Delhi NCR', 'Mumbai', 'Hyderabad', 'Pune'].map((cityName) => (
                <button
                  key={cityName}
                  type="button"
                  className={`sh-city-chip ${city === cityName ? 'active' : ''}`}
                  onClick={() => {
                    setCity(cityName);
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.city;
                      return next;
                    });
                  }}
                >
                  {cityName}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Row 4: Create Password & Confirm Password */}
        <div className="sh-register-grid-2col">
          <Input
            id="register-password"
            label={t('auth.create_password', 'Create Password')}
            type={showPassword ? 'text' : 'password'}
            placeholder={t('auth.password_placeholder_create', 'Enter password')}
            value={password}
            maxLength={64}
            onChange={(e) => handlePasswordChange(e.target.value)}
            onBlur={() => handleBlur('password')}
            error={touched.password ? fieldErrors.password : undefined}
            iconLeft={<Lock size={16} />}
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
                {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            }
            required
            autoComplete="new-password"
          />

          <Input
            id="register-confirm-password"
            label={t('auth.confirm_password', 'Confirm Password')}
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder={t('auth.confirm_password_placeholder', 'Re-enter password')}
            value={confirmPassword}
            maxLength={64}
            onChange={(e) => handleConfirmPasswordChange(e.target.value)}
            onBlur={() => handleBlur('confirmPassword')}
            error={touched.confirmPassword ? fieldErrors.confirmPassword : undefined}
            iconLeft={<Lock size={16} />}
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
                {showConfirmPassword ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            }
            required
            autoComplete="new-password"
          />
        </div>

        {/* Live Password Strength Meter */}
        {password.length > 0 && (
          <div style={{ marginTop: 2, marginBottom: 14 }}>
            <div className="sh-pwd-meter-v2">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className="sh-pwd-meter-v2-bar"
                  style={{
                    backgroundColor:
                      pwdScore >= level + 1
                        ? pwdScore <= 2
                          ? '#EF4444'
                          : pwdScore <= 3
                          ? '#F59E0B'
                          : '#10B981'
                        : 'var(--sh-border)',
                  }}
                />
              ))}
            </div>

            <div className="sh-pwd-criteria-grid">
              <span className={`sh-pwd-criteria-pill ${pwdChecks.length ? 'met' : ''}`}>
                {pwdChecks.length ? <Check size={12} strokeWidth={3} /> : '○'} {language === 'hi' ? '8+ अक्षर' : '8+ chars'}
              </span>
              <span className={`sh-pwd-criteria-pill ${pwdChecks.upper ? 'met' : ''}`}>
                {pwdChecks.upper ? <Check size={12} strokeWidth={3} /> : '○'} {language === 'hi' ? 'बड़ा अक्षर' : 'Uppercase'}
              </span>
              <span className={`sh-pwd-criteria-pill ${pwdChecks.lower ? 'met' : ''}`}>
                {pwdChecks.lower ? <Check size={12} strokeWidth={3} /> : '○'} {language === 'hi' ? 'छोटा अक्षर' : 'Lowercase'}
              </span>
              <span className={`sh-pwd-criteria-pill ${pwdChecks.number ? 'met' : ''}`}>
                {pwdChecks.number ? <Check size={12} strokeWidth={3} /> : '○'} {language === 'hi' ? 'संख्या' : 'Number'}
              </span>
              <span className={`sh-pwd-criteria-pill ${pwdChecks.special ? 'met' : ''}`}>
                {pwdChecks.special ? <Check size={12} strokeWidth={3} /> : '○'} {language === 'hi' ? 'विशेष चिन्ह' : 'Special char'}
              </span>
            </div>
          </div>
        )}

        {/* Terms & Conditions Checkbox */}
        <div className="sh-register-terms-group">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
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
              style={{
                accentColor: 'var(--sh-primary)',
                cursor: 'pointer',
                width: 17,
                height: 17,
                marginTop: 2,
                flexShrink: 0,
              }}
            />
            <label
              htmlFor="terms"
              style={{
                fontSize: '0.8125rem',
                color: 'var(--sh-text-secondary)',
                cursor: 'pointer',
                lineHeight: 1.45,
              }}
            >
              {t('auth.terms_agreement', "I agree to ServiceHub's Terms of Service and Privacy Policy.")}{' '}
              <span style={{ color: '#E11D48', marginLeft: 2, fontWeight: 700 }} title="Required">*</span>
            </label>
          </div>
          {touched.termsAccepted && fieldErrors.termsAccepted && (
            <span className="sh-form-error" style={{ marginTop: 6 }}>
              <AlertCircle size={14} style={{ flexShrink: 0 }} />
              <span>{fieldErrors.termsAccepted}</span>
            </span>
          )}
        </div>

        {/* Primary Action Button: Real Disabled State until Form is Valid */}
        <Button
          type="submit"
          variant={isFormFullyValid ? 'primary' : 'secondary'}
          size="lg"
          fullWidth
          disabled={!isFormFullyValid || isLoading}
          isLoading={isLoading}
          id="register-submit-btn"
          className={`sh-register-submit-btn ${!isFormFullyValid ? 'disabled' : ''}`}
        >
          {isLoading ? (
            language === 'hi' ? 'सत्यापन कोड भेजा जा रहा है...' : 'Verifying & Sending OTP...'
          ) : (
            <>
              <span style={{ fontWeight: 700, letterSpacing: '0.02em' }}>
                {language === 'hi' ? 'आगे बढ़ें और खाता बनाएं' : 'CONTINUE & CREATE ACCOUNT'}
              </span>
              <ArrowRight size={17} />
            </>
          )}
        </Button>

        {/* Credible, Restrained Trust Note (No unsupported claims) */}
        <div className="sh-register-trust-note">
          <Lock size={12} style={{ flexShrink: 0 }} />
          <span>
            {language === 'hi'
              ? 'सुरक्षित खाता निर्माण • आपकी जानकारी सुरक्षित है'
              : 'Secure account creation • Your information is protected'}
          </span>
        </div>
      </form>

      {/* Already Have an Account Link */}
      <div
        style={{
          marginTop: 18,
          paddingTop: 14,
          borderTop: '1px solid var(--sh-border)',
          textAlign: 'center',
          fontSize: '0.84rem',
          color: 'var(--sh-text-secondary)',
        }}
      >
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
            fontSize: '0.84rem',
          }}
        >
          {t('auth.login', 'Sign in')}
        </button>
      </div>
    </div>
  );
};

