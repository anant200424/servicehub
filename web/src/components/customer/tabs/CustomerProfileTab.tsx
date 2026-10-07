import React from 'react';
import {
  Camera,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Award,
  Wallet,
  Calendar,
  MapPin,
  Lock,
} from 'lucide-react';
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
  user?: any;
  walletBalance?: number;
  onNavigateTab?: (tab: any) => void;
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
  user,
  walletBalance = 2450,
  onNavigateTab,
}) => {
  const displayName = `${user?.firstName || 'Alex'} ${user?.lastName || 'Morgan'}`.trim();
  const displayEmail = user?.email || 'alex.morgan@servicehub.com';
  const displayPhone = user?.phone || '+91 98765 43210';
  const initials = `${(user?.firstName || 'Alex')[0]}${(user?.lastName || 'Morgan')[0]}`.toUpperCase();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
      {/* 1. Amazon-Style Breadcrumb Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: textSecondary }}>
        <span>{language === 'hi' ? 'आपका खाता' : 'Your Account'}</span>
        <ChevronRight size={13} />
        <span style={{ fontWeight: 700, color: textPrimary }}>
          {language === 'hi' ? 'प्रोफ़ाइल एवं वितरण पते' : 'Personal Profile & Address Book'}
        </span>
      </div>

      {/* 2. Amazon / Swiggy / Flipkart Profile Hero Banner Card */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: '24px 28px',
          boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.03)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20,
        }}
      >
        {/* Left: Avatar with photo edit trigger and user identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, minWidth: 260 }}>
          <div style={{ position: 'relative' }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #E91E63 0%, #BE185D 100%)',
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: '1.6rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(233, 30, 99, 0.35)',
                border: '3px solid #FFFFFF',
              }}
            >
              {initials}
            </div>

            {/* Online Status Dot */}
            <span
              style={{
                position: 'absolute',
                bottom: 2,
                right: 2,
                width: 14,
                height: 14,
                borderRadius: '50%',
                backgroundColor: '#10B981',
                border: '2px solid #FFFFFF',
              }}
            />

            {/* Camera Edit Trigger */}
            <button
              type="button"
              title={language === 'hi' ? 'प्रोफ़ाइल फ़ोटो बदलें' : 'Change profile photo'}
              onClick={() => setIsProfileModalOpen(true)}
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                border: `1.5px solid ${borderColor}`,
                color: textPrimary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            >
              <Camera size={13} />
            </button>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
                {displayName}
              </h2>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '2px 8px',
                  borderRadius: 6,
                  backgroundColor: '#FEF3C7',
                  color: '#B45309',
                  border: '1px solid #FDE68A',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                }}
              >
                <Award size={12} />
                <span>GOLD MEMBER</span>
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: '0.78rem', color: textSecondary, marginBottom: 8 }}>
              <span>{displayEmail}</span>
              <span>•</span>
              <span>{displayPhone}</span>
            </div>

            {/* Verified Badges Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 8px',
                  borderRadius: 6,
                  backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7',
                  color: '#15803D',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                }}
              >
                <CheckCircle2 size={11} />
                <span>Email Verified</span>
              </span>

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 8px',
                  borderRadius: 6,
                  backgroundColor: isDark ? 'rgba(59,130,246,0.15)' : '#EFF6FF',
                  color: '#1D4ED8',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                }}
              >
                <CheckCircle2 size={11} />
                <span>Phone OTP Secured</span>
              </span>

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 8px',
                  borderRadius: 6,
                  backgroundColor: isDark ? 'rgba(233,30,99,0.12)' : '#FFF0F5',
                  color: '#BE185D',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                }}
              >
                <ShieldCheck size={11} />
                <span>KYC Tier 1</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Account Metrics Strip & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          {/* Quick Metrics */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 12,
              padding: '12px 18px',
              borderRadius: 14,
              backgroundColor: subtleBg,
              border: `1px solid ${borderColor}`,
            }}
          >
            <div style={{ textAlign: 'center', padding: '0 8px' }}>
              <span style={{ fontSize: '0.6875rem', color: textSecondary, textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                Escrow Wallet
              </span>
              <span style={{ fontSize: '1.05rem', fontWeight: 900, color: '#10B981' }}>
                ₹{walletBalance.toLocaleString('en-IN')}
              </span>
            </div>

            <div style={{ textAlign: 'center', padding: '0 8px', borderLeft: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}` }}>
              <span style={{ fontSize: '0.6875rem', color: textSecondary, textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                Addresses
              </span>
              <span style={{ fontSize: '1.05rem', fontWeight: 900, color: textPrimary }}>
                {savedAddresses.length}
              </span>
            </div>

            <div style={{ textAlign: 'center', padding: '0 8px' }}>
              <span style={{ fontSize: '0.6875rem', color: textSecondary, textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                Security Score
              </span>
              <span style={{ fontSize: '1.05rem', fontWeight: 900, color: '#3B82F6' }}>
                98/100
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              onClick={() => setIsProfileModalOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '9px 18px',
                borderRadius: 10,
                backgroundColor: '#E91E63',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(233,30,99,0.25)',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              <Camera size={15} />
              <span>{language === 'hi' ? 'फ़ोटो व प्रोफ़ाइल संपादित करें' : 'Edit Profile & Photos'}</span>
            </button>

            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('security')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '8px 16px',
                  borderRadius: 10,
                  backgroundColor: 'transparent',
                  color: textSecondary,
                  border: `1px solid ${borderColor}`,
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Lock size={13} />
                <span>{language === 'hi' ? 'सुरक्षा सेटिंग्स देखें' : 'Security & Login'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Balanced Two-Column Responsive Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: 24,
          alignItems: 'start',
          width: '100%',
        }}
      >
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
