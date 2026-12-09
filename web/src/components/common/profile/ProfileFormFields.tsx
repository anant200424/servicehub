import React from 'react';
import {
  User,
  Phone,
  Mail,
  Star,
  Save,
} from 'lucide-react';

interface ProfileFormFieldsProps {
  customTitle?: string;
  roleTitle: string;
  providerExtraData?: {
    businessName?: string;
    experienceYears?: number;
    rating?: number;
    city?: string;
  };
  firstName: string;
  setFirstName: (val: string) => void;
  lastName: string;
  setLastName: (val: string) => void;
  email: string;
  phone: string;
  setPhone: (val: string) => void;
  bio: string;
  setBio: (val: string) => void;
  isSaving: boolean;
  onClose: () => void;
  handleSaveProfile: (e: React.FormEvent) => void;
  isDark: boolean;
  cardBg: string;
  borderCol: string;
  inputBg: string;
  textPrimary: string;
  textMuted: string;
}

export const ProfileFormFields: React.FC<ProfileFormFieldsProps> = ({
  customTitle,
  roleTitle,
  providerExtraData,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  email,
  phone,
  setPhone,
  bio,
  setBio,
  isSaving,
  onClose,
  handleSaveProfile,
  isDark,
  cardBg,
  borderCol,
  inputBg,
  textPrimary,
  textMuted,
}) => {
  return (
    <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
          {customTitle || roleTitle}
        </h3>
        <p style={{ fontSize: '0.8125rem', color: textMuted, margin: '4px 0 0 0' }}>
          Manage your verified credentials, contact details, and display preferences.
        </p>
      </div>

      {/* Provider Extra Banner (if provider) */}
      {providerExtraData && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 14,
            backgroundColor: isDark ? 'rgba(139, 92, 246, 0.15)' : '#F5F3FF',
            border: '1px solid rgba(139, 92, 246, 0.25)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 800, color: textPrimary }}>
              {providerExtraData.businessName || 'Elite Home Services'}
            </div>
            <div style={{ fontSize: '0.72rem', color: textMuted }}>
              {providerExtraData.city || 'Bangalore'} • {providerExtraData.experienceYears || 5}+ Years Experience
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#D97706', fontWeight: 800 }}>
            <Star size={14} fill="#D97706" />
            <span>{providerExtraData.rating || 5.0}</span>
          </div>
        </div>
      )}

      {/* Name Fields Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
            First Name
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px 14px 10px 36px',
                borderRadius: 12,
                border: `1px solid ${borderCol}`,
                backgroundColor: inputBg,
                color: textPrimary,
                fontSize: '0.875rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            <User size={16} color={textMuted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
            Last Name
          </label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 12,
              border: `1px solid ${borderCol}`,
              backgroundColor: inputBg,
              color: textPrimary,
              fontSize: '0.875rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Contact Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
            Email Address (Identity Anchor)
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type="email"
              value={email || 'admin@servicehub.com'}
              disabled
              style={{
                width: '100%',
                padding: '10px 14px 10px 36px',
                borderRadius: 12,
                border: `1px solid ${borderCol}`,
                backgroundColor: cardBg,
                color: textMuted,
                fontSize: '0.875rem',
                outline: 'none',
                cursor: 'not-allowed',
                boxSizing: 'border-box',
              }}
            />
            <Mail size={16} color={textMuted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
            Direct Phone Number
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              style={{
                width: '100%',
                padding: '10px 14px 10px 36px',
                borderRadius: 12,
                border: `1px solid ${borderCol}`,
                backgroundColor: inputBg,
                color: textPrimary,
                fontSize: '0.875rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            <Phone size={16} color={textMuted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>
      </div>

      {/* Bio / Enterprise Scope */}
      <div>
        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
          Profile Description & Enterprise Bio
        </label>
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Enterprise operations lead, platform controller, or specialist bio..."
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: 12,
            border: `1px solid ${borderCol}`,
            backgroundColor: inputBg,
            color: textPrimary,
            fontSize: '0.875rem',
            outline: 'none',
            resize: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Modal Actions */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 12, paddingTop: 16, borderTop: `1px solid ${borderCol}` }}>
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          style={{
            padding: '10px 18px',
            borderRadius: 12,
            border: `1px solid ${borderCol}`,
            backgroundColor: 'transparent',
            color: textPrimary,
            fontSize: '0.84rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSaving}
          style={{
            padding: '10px 22px',
            borderRadius: 12,
            backgroundColor: '#E11D48',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '0.84rem',
            fontWeight: 700,
            cursor: isSaving ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 4px 12px rgba(225, 29, 72, 0.25)',
          }}
        >
          <Save size={15} />
          <span>{isSaving ? 'Saving Changes...' : 'Save Profile'}</span>
        </button>
      </div>
    </form>
  );
};
