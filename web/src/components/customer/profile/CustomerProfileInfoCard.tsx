import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Lock,
  Edit3,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export interface CustomerProfileInfoCardProps {
  language: 'en' | 'hi';
  isDark: boolean;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  user?: any;
}

export const CustomerProfileInfoCard: React.FC<CustomerProfileInfoCardProps> = ({
  language,
  isDark,
  showToast,
  user,
}) => {
  const defaultName = user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Johnson';
  const defaultEmail = user?.email || 'alex@servicehub.com';
  const defaultPhone = user?.phone ? user.phone.replace(/[^0-9]/g, '').slice(-10) : '9876543212';

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(defaultName);
  const [profileEmail, setProfileEmail] = useState(defaultEmail);
  const [profilePhone, setProfilePhone] = useState(defaultPhone);
  const [savedProfileName, setSavedProfileName] = useState(defaultName);
  const [savedProfileEmail, setSavedProfileEmail] = useState(defaultEmail);
  const [savedProfilePhone, setSavedProfilePhone] = useState(defaultPhone);
  const [profileTouched, setProfileTouched] = useState<{ [k: string]: boolean }>({});

  const getProfileValidationErrors = (nameVal: string, emailVal: string, phoneVal: string) => {
    const errors: { [key: string]: string } = {};

    const cleanName = nameVal.trim();
    if (!cleanName) {
      errors.name = language === 'hi' ? 'पूरा नाम दर्ज करना अनिवार्य है' : 'Full name is required';
    } else if (cleanName.length < 3) {
      errors.name = language === 'hi' ? 'नाम कम से कम 3 अक्षरों का होना चाहिए' : 'Name must be at least 3 characters long';
    } else if (!/^[a-zA-Z\s.'-]+$/.test(cleanName)) {
      errors.name = language === 'hi' ? 'नाम में केवल अक्षर और स्पेस मान्य हैं' : 'Name can only contain letters and spaces';
    }

    const cleanEmail = emailVal.trim();
    if (!cleanEmail) {
      errors.email = language === 'hi' ? 'ईमेल पता दर्ज करना अनिवार्य है' : 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = language === 'hi' ? 'मान्य ईमेल पता दर्ज करें (उदा. user@domain.com)' : 'Please enter a valid email address (e.g. user@domain.com)';
    }

    const cleanPhone = phoneVal.replace(/[^0-9]/g, '');
    if (!cleanPhone) {
      errors.phone = language === 'hi' ? 'मोबाइल नंबर दर्ज करना अनिवार्य है' : '10-digit mobile number is required';
    } else if (cleanPhone.length !== 10) {
      errors.phone = language === 'hi' ? `10 अंक आवश्यक हैं (वर्तमान: ${cleanPhone.length}/10)` : `Must be exactly 10 digits (currently ${cleanPhone.length}/10)`;
    } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phone = language === 'hi' ? 'मोबाइल नंबर 6, 7, 8 या 9 से शुरू होना चाहिए' : 'Mobile number must start with 6, 7, 8, or 9';
    }

    return errors;
  };

  const profileValidationErrors = getProfileValidationErrors(profileName, profileEmail, profilePhone);
  const isProfileFormValid = Object.keys(profileValidationErrors).length === 0;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileTouched({ name: true, email: true, phone: true });

    if (!isProfileFormValid) {
      showToast(language === 'hi' ? 'कृपया सभी फ़ील्ड सही तरीके से भरें' : 'Please fix the validation errors before saving', 'error');
      return;
    }

    setSavedProfileName(profileName.trim());
    setSavedProfileEmail(profileEmail.trim());
    setSavedProfilePhone(profilePhone.trim());
    setIsEditingProfile(false);
    setProfileTouched({});
    showToast(language === 'hi' ? 'व्यक्तिगत विवरण सफलतापूर्वक सहेज लिया गया!' : 'Profile information updated successfully!', 'success');
  };

  const handleCancelEditProfile = () => {
    setProfileName(savedProfileName);
    setProfileEmail(savedProfileEmail);
    setProfilePhone(savedProfilePhone);
    setProfileTouched({});
    setIsEditingProfile(false);
  };

  return (
    <div
      style={{
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        borderRadius: 16,
        border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
        padding: '24px',
        boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.3)' : '0 2px 6px rgba(0,0,0,0.02)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', margin: 0 }}>
            {language === 'hi' ? 'व्यक्तिगत विवरण' : 'Personal Details'}
          </h3>
          <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#5F6878' }}>
            {language === 'hi' ? 'सत्यापित संपर्क जानकारी व ग्राहक प्रोफ़ाइल' : 'Verified contact information & account identity'}
          </p>
        </div>

        {!isEditingProfile ? (
          <button
            type="button"
            onClick={() => {
              setIsEditingProfile(true);
              setProfileTouched({});
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 8,
              border: isDark ? '1px solid rgba(233, 30, 99, 0.4)' : '1px solid #FCE4EC',
              backgroundColor: isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF5F8',
              color: '#E91E63',
              fontWeight: 700,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <Edit3 size={14} />
            <span>{language === 'hi' ? 'विवरण बदलें' : 'Edit Details'}</span>
          </button>
        ) : (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 800,
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FEF3C7',
              color: '#D97706',
              border: '1px solid rgba(245, 158, 11, 0.3)',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#D97706' }} />
            <span>{language === 'hi' ? 'संपादन मोड सक्रिय' : 'Editing Mode Active'}</span>
          </span>
        )}
      </div>

      {!isEditingProfile ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Read-Only: Full Name */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 12,
              backgroundColor: isDark ? '#162032' : '#F8FAFC',
              border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#5F6878', textTransform: 'uppercase' }}>
                {language === 'hi' ? 'पूरा नाम' : 'Full Name'}
              </span>
              <span style={{ fontSize: '0.6875rem', color: '#16A34A', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={12} /> {language === 'hi' ? 'सत्यापित' : 'Verified'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <User size={16} color="#E91E63" />
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033' }}>
                {savedProfileName}
              </span>
            </div>
          </div>

          {/* Read-Only: Email */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 12,
              backgroundColor: isDark ? '#162032' : '#F8FAFC',
              border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#5F6878', textTransform: 'uppercase' }}>
                {language === 'hi' ? 'ईमेल पता' : 'Email Address'}
              </span>
              <span style={{ fontSize: '0.6875rem', color: '#16A34A', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={12} /> {language === 'hi' ? 'प्राइमरी' : 'Primary'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Mail size={16} color="#2563EB" />
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033' }}>
                {savedProfileEmail}
              </span>
            </div>
          </div>

          {/* Read-Only: Phone */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 12,
              backgroundColor: isDark ? '#162032' : '#F8FAFC',
              border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#5F6878', textTransform: 'uppercase' }}>
                {language === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}
              </span>
              <span style={{ fontSize: '0.6875rem', color: '#16A34A', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={12} /> {language === 'hi' ? 'ओटीपी सुरक्षित' : 'OTP Enabled'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Phone size={16} color="#16A34A" />
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033' }}>
                +91 {savedProfilePhone}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Edit Mode Form */
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Input: Name */}
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#CBD5E1' : '#475569', marginBottom: 6 }}>
              {language === 'hi' ? 'पूरा नाम' : 'Full Legal Name'}
            </label>
            <input
              type="text"
              value={profileName}
              maxLength={50}
              onBlur={() => setProfileTouched((prev) => ({ ...prev, name: true }))}
              onChange={(e) => setProfileName(e.target.value.slice(0, 50))}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: profileTouched.name && profileValidationErrors.name
                  ? '1.5px solid #EF4444'
                  : isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                backgroundColor: isDark ? '#162032' : '#FFFFFF',
                color: isDark ? '#F8FAFC' : '#1E293B',
                fontSize: '0.875rem',
                fontWeight: 600,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            {profileTouched.name && profileValidationErrors.name && (
              <span style={{ fontSize: '0.72rem', color: '#EF4444', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <AlertCircle size={12} /> {profileValidationErrors.name}
              </span>
            )}
          </div>

          {/* Input: Email */}
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#CBD5E1' : '#475569', marginBottom: 6 }}>
              {language === 'hi' ? 'ईमेल पता' : 'Email Address'}
            </label>
            <input
              type="email"
              value={profileEmail}
              maxLength={64}
              onBlur={() => setProfileTouched((prev) => ({ ...prev, email: true }))}
              onChange={(e) => setProfileEmail(e.target.value.slice(0, 64))}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: profileTouched.email && profileValidationErrors.email
                  ? '1.5px solid #EF4444'
                  : isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                backgroundColor: isDark ? '#162032' : '#FFFFFF',
                color: isDark ? '#F8FAFC' : '#1E293B',
                fontSize: '0.875rem',
                fontWeight: 600,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            {profileTouched.email && profileValidationErrors.email && (
              <span style={{ fontSize: '0.72rem', color: '#EF4444', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <AlertCircle size={12} /> {profileValidationErrors.email}
              </span>
            )}
          </div>

          {/* Input: Phone */}
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#CBD5E1' : '#475569', marginBottom: 6 }}>
              {language === 'hi' ? 'मोबाइल नंबर (10 अंक)' : '10-Digit Mobile Number'}
            </label>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span
                style={{
                  padding: '10px 12px',
                  backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                  border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                  borderRight: 'none',
                  borderRadius: '10px 0 0 10px',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  color: isDark ? '#94A3B8' : '#64748B',
                }}
              >
                +91
              </span>
              <input
                type="tel"
                value={profilePhone}
                maxLength={10}
                onBlur={() => setProfileTouched((prev) => ({ ...prev, phone: true }))}
                onChange={(e) => setProfilePhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  borderRadius: '0 10px 10px 0',
                  border: profileTouched.phone && profileValidationErrors.phone
                    ? '1.5px solid #EF4444'
                    : isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                  backgroundColor: isDark ? '#162032' : '#FFFFFF',
                  color: isDark ? '#F8FAFC' : '#1E293B',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            {profileTouched.phone && profileValidationErrors.phone && (
              <span style={{ fontSize: '0.72rem', color: '#EF4444', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <AlertCircle size={12} /> {profileValidationErrors.phone}
              </span>
            )}
          </div>

          {/* Form Actions */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button
              type="button"
              onClick={handleCancelEditProfile}
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                background: 'transparent',
                color: isDark ? '#94A3B8' : '#64748B',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={!isProfileFormValid}
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: isProfileFormValid ? '#E91E63' : '#8A93A3',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: isProfileFormValid ? 'pointer' : 'not-allowed',
                boxShadow: isProfileFormValid ? '0 2px 8px rgba(233,30,99,0.22)' : 'none',
              }}
            >
              {language === 'hi' ? 'सहेजें' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
