import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../components/common/ToastContext.js';
import { apiRequest } from '../../services/apiClient.js';
import {
  customerRegisterZodSchema,
  providerRegisterZodSchema,
  validateEmailFormat,
  validateFirstName,
  validateLastName,
  indianPhoneRegex,
} from '../../utils/validation.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { AuthShell } from '../../components/auth/AuthShell.js';

import { RegisterProgressHeader } from '../../components/auth/RegisterProgressHeader.js';
import { RegisterFormFields } from '../../components/auth/RegisterFormFields.js';
import { RegisterOtpVerification } from '../../components/auth/RegisterOtpVerification.js';
import { RegisterShowcaseHero } from '../../components/auth/RegisterShowcaseHero.js';

interface RegisterPageProps {
  onNavigate: (route: string, params?: any) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  const { setSession } = useAuth();
  const { showToast } = useToast();
  const { theme, language, t } = useThemeLanguage();

  // Registration step: 'FORM' or 'OTP'
  const [step, setStep] = useState<'FORM' | 'OTP'>('FORM');
  const [role, setRole] = useState<'CUSTOMER' | 'PROVIDER'>('CUSTOMER');

  // Form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Field validation errors & touched tracking
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Loading & general errors
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // OTP Verification state
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password criteria checks
  const pwdChecks = {
    length: password.length >= 8 && password.length <= 64,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
  const pwdScore = Object.values(pwdChecks).filter(Boolean).length;

  // Real-time validation checks to control Create Account button appearance
  const isFirstNameValid = validateFirstName(firstName);
  const isLastNameValid = validateLastName(lastName);
  const isEmailValid = validateEmailFormat(email);
  const isPhoneValid = indianPhoneRegex.test(phone);
  const isPasswordValid =
    password.length >= 8 &&
    password.length <= 64 &&
    pwdChecks.length &&
    pwdChecks.upper &&
    pwdChecks.lower &&
    pwdChecks.number &&
    pwdChecks.special;
  const isConfirmPasswordValid = confirmPassword.length >= 8 && confirmPassword === password;
  const isTermsValid = termsAccepted === true;
  const isBusinessNameValid = role === 'PROVIDER' ? (businessName.trim().length >= 3 && businessName.trim().length <= 60) : true;
  const isCityValid = role === 'PROVIDER' ? (city.trim().length >= 2 && city.trim().length <= 50) : true;

  const totalFields = role === 'PROVIDER' ? 9 : 7;
  const validFieldsCount = [
    isFirstNameValid,
    isLastNameValid,
    isEmailValid,
    isPhoneValid,
    isPasswordValid,
    isConfirmPasswordValid,
    isTermsValid,
    ...(role === 'PROVIDER' ? [isBusinessNameValid, isCityValid] : []),
  ].filter(Boolean).length;

  const isFormFullyValid =
    validFieldsCount === totalFields &&
    !fieldErrors.firstName &&
    !fieldErrors.lastName &&
    !fieldErrors.email &&
    !fieldErrors.phone &&
    !fieldErrors.password &&
    !fieldErrors.confirmPassword &&
    (role !== 'PROVIDER' || (!fieldErrors.businessName && !fieldErrors.city));

  // Field change sanitizers with automatic first-character capitalization
  const handleNameChange = (field: 'firstName' | 'lastName', value: string) => {
    if (field === 'firstName') {
      // First name: letters only, reject spaces, auto-capitalize initial letter
      let clean = value.replace(/[^a-zA-Z]/g, '').slice(0, 30);
      if (clean.length > 0) {
        clean = clean.charAt(0).toUpperCase() + clean.slice(1);
      }
      setFirstName(clean);

      if (touched.firstName) {
        if (clean.length < 2) {
          setFieldErrors((prev) => ({
            ...prev,
            firstName: t('validation.first_name_required', 'First name must be at least 2 characters.'),
          }));
        } else if (!validateFirstName(clean)) {
          setFieldErrors((prev) => ({
            ...prev,
            firstName: t('validation.first_name_letters_only', 'Only letters are allowed with no spaces.'),
          }));
        } else {
          setFieldErrors((prev) => {
            const next = { ...prev };
            delete next.firstName;
            return next;
          });
        }
      }
    } else {
      // Last name: letters and single spaces between words, auto-capitalize each word's initial
      let clean = value.replace(/[^a-zA-Z\s]/g, '').replace(/\s{2,}/g, ' ').slice(0, 30);
      clean = clean.replace(/\b[a-zA-Z]/g, (c) => c.toUpperCase());
      setLastName(clean);

      if (touched.lastName) {
        if (clean.trim().length < 1) {
          setFieldErrors((prev) => ({
            ...prev,
            lastName: t('validation.last_name_required', 'Last name is required.'),
          }));
        } else if (!validateLastName(clean)) {
          setFieldErrors((prev) => ({
            ...prev,
            lastName: t('validation.last_name_invalid', 'Last name can only contain letters with single spaces between words.'),
          }));
        } else {
          setFieldErrors((prev) => {
            const next = { ...prev };
            delete next.lastName;
            return next;
          });
        }
      }
    }
  };

  const handleEmailChange = (val: string) => {
    const clean = val.replace(/\s+/g, '').slice(0, 60);
    setEmail(clean);
    if (touched.email) {
      if (!validateEmailFormat(clean)) {
        setFieldErrors((prev) => ({
          ...prev,
          email: t('validation.email_invalid', 'Please enter a valid email address (e.g. name@domain.com).'),
        }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.email;
          return next;
        });
      }
    }
  };

  const handlePhoneChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 10);
    setPhone(clean);
    if (touched.phone) {
      if (!indianPhoneRegex.test(clean)) {
        setFieldErrors((prev) => ({
          ...prev,
          phone: t('validation.phone_invalid', 'Must be a valid 10-digit mobile number.'),
        }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.phone;
          return next;
        });
      }
    }
  };

  const handlePasswordChange = (val: string) => {
    const clean = val.slice(0, 64);
    setPassword(clean);
    if (touched.password) {
      if (clean.length < 8) {
        setFieldErrors((prev) => ({
          ...prev,
          password: t('validation.password_too_short', 'Password must be at least 8 characters.'),
        }));
      } else if (!pwdChecks.upper || !pwdChecks.lower || !pwdChecks.number || !pwdChecks.special) {
        setFieldErrors((prev) => ({
          ...prev,
          password: t('validation.password_requirements', 'Must contain uppercase, lowercase, number and special character.'),
        }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.password;
          return next;
        });
      }
    }
    if (touched.confirmPassword && confirmPassword) {
      if (confirmPassword !== clean) {
        setFieldErrors((prev) => ({
          ...prev,
          confirmPassword: t('validation.passwords_do_not_match', 'Passwords do not match.'),
        }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.confirmPassword;
          return next;
        });
      }
    }
  };

  const handleConfirmPasswordChange = (val: string) => {
    const clean = val.slice(0, 64);
    setConfirmPassword(clean);
    if (touched.confirmPassword) {
      if (clean !== password) {
        setFieldErrors((prev) => ({
          ...prev,
          confirmPassword: t('validation.passwords_do_not_match', 'Passwords do not match.'),
        }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.confirmPassword;
          return next;
        });
      }
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === 'firstName') {
      if (!firstName || firstName.length === 0) {
        setFieldErrors((prev) => ({ ...prev, firstName: t('validation.first_name_required', 'First name is required.') }));
      } else if (firstName.length < 2) {
        setFieldErrors((prev) => ({ ...prev, firstName: t('validation.first_name_too_short', 'First name must be at least 2 characters.') }));
      } else if (!validateFirstName(firstName)) {
        setFieldErrors((prev) => ({ ...prev, firstName: t('validation.first_name_letters_only', 'Only letters are allowed with no spaces.') }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.firstName;
          return next;
        });
      }
    } else if (field === 'lastName') {
      if (!lastName || lastName.length === 0) {
        setFieldErrors((prev) => ({ ...prev, lastName: t('validation.last_name_required', 'Last name is required.') }));
      } else if (lastName.startsWith(' ') || lastName.endsWith(' ')) {
        setFieldErrors((prev) => ({ ...prev, lastName: t('validation.last_name_spaces', 'Last name cannot contain leading or trailing spaces.') }));
      } else if (/\s{2,}/.test(lastName)) {
        setFieldErrors((prev) => ({ ...prev, lastName: t('validation.last_name_double_spaces', 'Last name cannot contain multiple consecutive spaces.') }));
      } else if (!validateLastName(lastName)) {
        setFieldErrors((prev) => ({ ...prev, lastName: t('validation.last_name_invalid', 'Last name can only contain letters with single spaces between words.') }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.lastName;
          return next;
        });
      }
    } else if (field === 'email') {
      if (!email || email.length === 0) {
        setFieldErrors((prev) => ({ ...prev, email: t('validation.email_required', 'Email address is required.') }));
      } else if (!validateEmailFormat(email)) {
        setFieldErrors((prev) => ({ ...prev, email: t('validation.email_invalid', 'Please enter a valid email address.') }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.email;
          return next;
        });
      }
    } else if (field === 'phone') {
      if (!phone || phone.length === 0) {
        setFieldErrors((prev) => ({ ...prev, phone: t('validation.phone_required', 'Mobile number is required.') }));
      } else if (!indianPhoneRegex.test(phone)) {
        setFieldErrors((prev) => ({ ...prev, phone: t('validation.phone_invalid', 'Enter a valid 10-digit mobile number.') }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.phone;
          return next;
        });
      }
    } else if (field === 'password') {
      if (!password) {
        setFieldErrors((prev) => ({ ...prev, password: t('validation.password_required', 'Password is required.') }));
      } else if (password.length < 8 || pwdScore < 5) {
        setFieldErrors((prev) => ({ ...prev, password: t('validation.password_requirements', 'Must meet all password strength criteria.') }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.password;
          return next;
        });
      }
    } else if (field === 'confirmPassword') {
      if (!confirmPassword) {
        setFieldErrors((prev) => ({ ...prev, confirmPassword: t('validation.confirm_password_required', 'Please confirm your password.') }));
      } else if (confirmPassword !== password) {
        setFieldErrors((prev) => ({ ...prev, confirmPassword: t('validation.passwords_do_not_match', 'Passwords do not match.') }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.confirmPassword;
          return next;
        });
      }
    } else if (field === 'businessName' && role === 'PROVIDER') {
      if (!businessName || businessName.trim().length < 3) {
        setFieldErrors((prev) => ({ ...prev, businessName: t('validation.business_name_required', 'Business name must be at least 3 characters.') }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.businessName;
          return next;
        });
      }
    } else if (field === 'city' && role === 'PROVIDER') {
      if (!city || city.trim().length < 2) {
        setFieldErrors((prev) => ({ ...prev, city: t('validation.city_required', 'City must be at least 2 characters.') }));
      } else {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.city;
          return next;
        });
      }
    }
  };

  // Resend OTP countdown timer
  useEffect(() => {
    let interval: any;
    if (step === 'OTP' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    } else if (resendTimer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  const handleInitiateRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');

    const allFields = ['firstName', 'lastName', 'email', 'phone', 'password', 'confirmPassword', 'termsAccepted'];
    if (role === 'PROVIDER') {
      allFields.push('businessName', 'city');
    }
    const touchMap: Record<string, boolean> = {};
    allFields.forEach((f) => (touchMap[f] = true));
    setTouched(touchMap);

    const formData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      confirmPassword,
      role,
      businessName: role === 'PROVIDER' ? businessName.trim() : undefined,
      city: role === 'PROVIDER' ? city.trim() : undefined,
      termsAccepted,
    };

    const schema = role === 'CUSTOMER' ? customerRegisterZodSchema : providerRegisterZodSchema;
    const validation = schema.safeParse(formData);

    if (!validation.success) {
      const errors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const fieldName = issue.path[0] as string;
        if (!errors[fieldName]) {
          errors[fieldName] = issue.message;
        }
      });
      setFieldErrors(errors);
      showToast(t('validation.please_fix_errors', 'Please fix the errors indicated on the form.'), 'error');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest('/auth/initiate-register', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      if (!response.success) {
        const errorMsg = response.error?.message || t('auth.reg_failed', 'Registration failed. Please try again.');
        setApiError(errorMsg);
        showToast(errorMsg, 'error');
        setIsLoading(false);
        return;
      }

      showToast(t('auth.otp_sent_success', 'Verification code sent to your registered contact!'), 'success');
      setStep('OTP');
      setResendTimer(60);
      setCanResend(false);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpError('');
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    } catch {
      const errorMsg = t('auth.network_error', 'Network error. Please check your connection and try again.');
      setApiError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const char = value.slice(-1).replace(/\D/g, '');
    const newDigits = [...otpDigits];
    newDigits[index] = char;
    setOtpDigits(newDigits);
    setOtpError('');

    if (char && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    setCanResend(false);
    setResendTimer(60);
    setOtpError('');

    try {
      const response = await apiRequest('/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), role }),
      });

      if (response.success) {
        showToast(t('auth.otp_resent_success', 'New verification code sent!'), 'success');
      } else {
        showToast(response.error?.message || t('auth.resend_failed', 'Failed to resend code'), 'error');
      }
    } catch {
      showToast(t('auth.resend_failed', 'Failed to resend code'), 'error');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      setOtpError(t('auth.otp_incomplete', 'Please enter all 6 digits of your verification code'));
      return;
    }

    setIsVerifyingOtp(true);
    setOtpError('');

    try {
      const response = await apiRequest('/auth/verify-register', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp,
          role,
        }),
      });

      if (!response.success || !response.data) {
        const errorMsg = response.error?.message || t('auth.invalid_otp', 'Invalid or expired verification code');
        setOtpError(errorMsg);
        showToast(errorMsg, 'error');
        setIsVerifyingOtp(false);
        return;
      }

      setSession({
        user: response.data.user,
        accessToken: response.data.token,
        providerId: response.data.providerId,
      });
      showToast(t('auth.welcome_message', 'Welcome to ServiceHub! Your account is active.'), 'success');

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

      // Default routing based on verified role
      if (response.data.user.role === 'ADMIN') {
        onNavigate('admin');
      } else if (response.data.user.role === 'PROVIDER') {
        onNavigate('provider');
      } else {
        onNavigate('customer');
      }
    } catch {
      setOtpError(t('auth.network_error', 'Network error. Please try again.'));
      showToast(t('auth.network_error', 'Network error. Please try again.'), 'error');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const getMaskedEmail = (e: string) => {
    const parts = e.split('@');
    if (parts.length < 2) return e;
    const name = parts[0];
    const maskedName = name.length > 2 ? `${name[0]}***${name[name.length - 1]}` : `${name[0]}*`;
    return `${maskedName}@${parts[1]}`;
  };

  return (
    <AuthShell
      backButtonId="register-back-to-home-btn"
      onNavigate={onNavigate}
      maxWidth={step === 'OTP' ? 480 : 1200}
      showcaseHero={
        step === 'FORM' ? (
          <RegisterShowcaseHero
            role={role}
            language={language}
            isDark={theme === 'dark'}
          />
        ) : undefined
      }
    >
      {/* Clean Auth Card Header */}
      <header className="sh-auth-card-header">
        <h1 id="sh-register-main-heading" className="sh-register-main-title sh-auth-main-title">
          {step === 'OTP'
            ? t('auth.verify_title', 'Verify your account')
            : t('auth.create_account_title', 'Create your account')}
        </h1>
        <p className="sh-register-main-subtitle sh-auth-main-subtitle">
          {step === 'OTP'
            ? t('auth.verify_subtitle', 'Enter the 6-digit verification code sent to your email and phone.')
            : (role === 'CUSTOMER'
                ? (language === 'hi'
                    ? 'विश्वसनीय घरेलू सेवाओं के लिए आज ही ServiceHub शुरू करें।'
                    : 'Start using ServiceHub today for verified home services')
                : (language === 'hi'
                    ? 'पेशेवर नेटवर्क से जुड़ें और अपनी सेवाएं बढ़ाएं।'
                    : 'Join our professional network and grow your service trade'))}
        </p>
      </header>

      {/* Stepper Progress Indicator Inside Card */}
      <RegisterProgressHeader
        step={step}
        theme={theme}
        t={t}
      />

      {step === 'FORM' && (
        <RegisterFormFields
          role={role}
          setRole={setRole}
          apiError={apiError}
          firstName={firstName}
          lastName={lastName}
          handleNameChange={handleNameChange}
          email={email}
          handleEmailChange={handleEmailChange}
          phone={phone}
          handlePhoneChange={handlePhoneChange}
          businessName={businessName}
          setBusinessName={setBusinessName}
          city={city}
          setCity={setCity}
          password={password}
          handlePasswordChange={handlePasswordChange}
          confirmPassword={confirmPassword}
          handleConfirmPasswordChange={handleConfirmPasswordChange}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          showConfirmPassword={showConfirmPassword}
          setShowConfirmPassword={setShowConfirmPassword}
          pwdChecks={pwdChecks}
          pwdScore={pwdScore}
          termsAccepted={termsAccepted}
          setTermsAccepted={setTermsAccepted}
          touched={touched}
          fieldErrors={fieldErrors}
          setFieldErrors={setFieldErrors}
          handleBlur={handleBlur}
          isFormFullyValid={isFormFullyValid}
          validFieldsCount={validFieldsCount}
          totalFields={totalFields}
          isLoading={isLoading}
          handleInitiateRegistration={handleInitiateRegistration}
          onNavigate={onNavigate}
          language={language}
          t={t}
        />
      )}

      {step === 'OTP' && (
        <RegisterOtpVerification
          phone={phone}
          email={email}
          otpDigits={otpDigits}
          otpError={otpError}
          resendTimer={resendTimer}
          canResend={canResend}
          isVerifyingOtp={isVerifyingOtp}
          otpInputRefs={otpInputRefs}
          handleOtpChange={handleOtpChange}
          handleOtpKeyDown={handleOtpKeyDown}
          handleResendOtp={handleResendOtp}
          handleVerifyOtp={handleVerifyOtp}
          onBackToForm={() => setStep('FORM')}
          getMaskedEmail={getMaskedEmail}
          language={language}
          t={t}
        />
      )}
    </AuthShell>
  );
};
