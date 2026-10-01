import React from 'react';
import { Camera } from 'lucide-react';
import { CustomerProfileInfoCard } from '../profile/CustomerProfileInfoCard';
import { CustomerSavedAddressesCard } from '../profile/CustomerSavedAddressesCard';

export interface CustomerProfileTabProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  savedAddresses: any[];
  setSavedAddresses: React.Dispatch<React.SetStateAction<any[]>>;
  setIsProfileModalOpen: (open: boolean) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerProfileTab: React.FC<CustomerProfileTabProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  savedAddresses,
  setSavedAddresses,
  setIsProfileModalOpen,
  showToast,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: 0 }}>
            {language === 'hi' ? 'प्रोफ़ाइल एवं पते' : 'My Profile & Address Book'}
          </h2>
          <span style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B' }}>
            Manage personal information, cover photo, avatar, and doorstep delivery destinations
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsProfileModalOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 12,
            backgroundColor: '#E11D48',
            color: '#FFFFFF',
            border: 'none',
            fontWeight: 700,
            fontSize: '0.8125rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(225,29,72,0.25)',
          }}
        >
          <Camera size={14} />
          <span>{language === 'hi' ? 'फ़ोटो व प्रोफ़ाइल संपादित करें' : 'Edit Profile & Photos'}</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 24 }}>
        {/* 1. Personal Information Form */}
        <CustomerProfileInfoCard
          language={language}
          isDark={isDark}
          showToast={showToast}
        />

        {/* 2. Saved Addresses List */}
        <CustomerSavedAddressesCard
          language={language}
          isDark={isDark}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          cardBg={cardBg}
          subtleBg={subtleBg}
          borderColor={borderColor}
          savedAddresses={savedAddresses}
          setSavedAddresses={setSavedAddresses}
          showToast={showToast}
        />
      </div>
    </div>
  );
};
