import React from 'react';
import {
  Sunrise,
  SunMedium,
  Sunset,
  MoonStar,
  Sparkles,
  Calendar,
  ShieldCheck,
  Wallet,
} from 'lucide-react';

export interface CustomerGreetingBannerProps {
  isDark: boolean;
  language: string;
  profileName: string;
  user: any;
  walletBalance: number;
  setActiveNav: (nav: any) => void;
  setIsAddMoneyOpen: (open: boolean) => void;
}

export const getCustomerGreetingData = (language: string) => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      text: language === 'hi' ? 'शुभ प्रभात' : 'Good Morning',
      period: language === 'hi' ? 'प्रभात बेला' : 'Morning Slot',
      timeWindow: '05:00 - 12:00',
      iconType: 'sunrise' as const,
      accentColor: '#E11D48',
      bgLight: '#FFF1F2',
      bgDark: 'rgba(225, 29, 72, 0.15)',
      borderLight: '#FECDD3',
      borderDark: 'rgba(225, 29, 72, 0.3)',
      glowLight: '0 2px 8px rgba(225, 29, 72, 0.12)',
      glowDark: '0 0 16px rgba(225, 29, 72, 0.25)',
    };
  } else if (hour >= 12 && hour < 17) {
    return {
      text: language === 'hi' ? 'शुभ दोपहर' : 'Good Afternoon',
      period: language === 'hi' ? 'दोपहर सत्र' : 'Midday Dispatch',
      timeWindow: '12:00 - 17:00',
      iconType: 'sun' as const,
      accentColor: '#E11D48',
      bgLight: '#FFF1F2',
      bgDark: 'rgba(225, 29, 72, 0.15)',
      borderLight: '#FECDD3',
      borderDark: 'rgba(225, 29, 72, 0.3)',
      glowLight: '0 2px 8px rgba(225, 29, 72, 0.12)',
      glowDark: '0 0 16px rgba(225, 29, 72, 0.25)',
    };
  } else if (hour >= 17 && hour < 22) {
    return {
      text: language === 'hi' ? 'शुभ संध्या' : 'Good Evening',
      period: language === 'hi' ? 'संध्या सत्र' : 'Twilight Concierge',
      timeWindow: '17:00 - 22:00',
      iconType: 'sunset' as const,
      accentColor: '#E11D48',
      bgLight: '#FFF1F2',
      bgDark: 'rgba(225, 29, 72, 0.18)',
      borderLight: '#FECDD3',
      borderDark: 'rgba(225, 29, 72, 0.35)',
      glowLight: '0 2px 8px rgba(225, 29, 72, 0.15)',
      glowDark: '0 0 18px rgba(225, 29, 72, 0.3)',
    };
  } else {
    return {
      text: language === 'hi' ? 'शुभ रात्रि' : 'Good Night',
      period: language === 'hi' ? 'रात्रि सत्र' : 'Night Shield',
      timeWindow: '22:00 - 05:00',
      iconType: 'moon' as const,
      accentColor: '#6366F1',
      bgLight: '#EEF2FF',
      bgDark: 'rgba(99, 102, 241, 0.18)',
      borderLight: '#C7D2FE',
      borderDark: 'rgba(99, 102, 241, 0.35)',
      glowLight: '0 2px 8px rgba(99, 102, 241, 0.15)',
      glowDark: '0 0 18px rgba(99, 102, 241, 0.3)',
    };
  }
};

export const renderCustomerGreetingIcon = (data: ReturnType<typeof getCustomerGreetingData>, size = 26) => {
  const props = { size, color: data.accentColor, strokeWidth: 2.2 };
  switch (data.iconType) {
    case 'sunrise':
      return <Sunrise {...props} />;
    case 'sun':
      return <SunMedium {...props} />;
    case 'sunset':
      return <Sunset {...props} />;
    case 'moon':
      return <MoonStar {...props} />;
  }
};

export const CustomerGreetingBanner: React.FC<CustomerGreetingBannerProps> = ({
  isDark,
  language,
  profileName,
  user,
  walletBalance,
  setActiveNav,
  setIsAddMoneyOpen,
}) => {
  const greeting = getCustomerGreetingData(language);
  const todayFormatted = new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 14,
        padding: '12px 18px',
        borderRadius: 14,
        background: isDark
          ? 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)'
          : '#FFFFFF',
        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
        boxShadow: isDark
          ? '0 4px 20px rgba(0, 0, 0, 0.4)'
          : '0 2px 12px -2px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.02)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0, flex: '1 1 auto' }}>
        {/* Luxury Ambient Icon Container with Radial Glow */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isDark ? greeting.bgDark : greeting.bgLight,
            border: isDark ? greeting.borderDark : `1px solid ${greeting.borderLight}`,
            boxShadow: isDark ? greeting.glowDark : greeting.glowLight,
            flexShrink: 0,
            transition: 'transform 0.2s ease',
          }}
        >
          {renderCustomerGreetingIcon(greeting, 22)}
        </div>

        {/* Header Titles & Enterprise Status */}
        <div style={{ minWidth: 0 }}>
          {/* Main Greeting & Name with VIP Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h1
              style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                color: isDark ? '#F8FAFC' : '#0F172A',
                margin: 0,
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span>{greeting.text},</span>
              <span
                style={{
                  color: '#E11D48',
                  fontWeight: 900,
                }}
              >
                {profileName.split(' ')[0] || user?.firstName || 'Alex'}
              </span>
            </h1>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 7px',
                borderRadius: 6,
                backgroundColor: isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2',
                border: '1px solid rgba(225, 29, 72, 0.25)',
                color: '#E11D48',
                fontSize: '0.675rem',
                fontWeight: 800,
                letterSpacing: '0.03em',
                textTransform: 'uppercase',
              }}
            >
              <Sparkles size={10} /> VIP Client
            </span>
          </div>

          {/* Status Line: Concierge + Date + Escrow */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap', fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                color: '#10B981',
                fontWeight: 700,
              }}
            >
              <span className="sh-live-pulse-dot" style={{ backgroundColor: '#10B981', width: 6, height: 6 }} />
              <span>{language === 'hi' ? '24/7 AI द्वारपाल सक्रिय' : '24/7 AI Concierge Active'}</span>
            </span>

            <span style={{ color: isDark ? '#475569' : '#CBD5E1' }}>•</span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontWeight: 600,
              }}
            >
              <Calendar size={11} color="#94A3B8" />
              <span>{todayFormatted}</span>
            </span>

            <span style={{ color: isDark ? '#475569' : '#CBD5E1' }}>•</span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                color: isDark ? '#60A5FA' : '#2563EB',
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={11} />
              <span>{language === 'hi' ? 'सत्यापित एस्क्रो सुरक्षित' : 'Escrow Protected'}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="sh-greeting-actions" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setActiveNav('services')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 10,
            background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '0.8rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(225, 29, 72, 0.3)',
            transition: 'all 0.16s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 5px 14px rgba(225, 29, 72, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 3px 10px rgba(225, 29, 72, 0.3)';
          }}
        >
          <Sparkles size={14} />
          <span>{language === 'hi' ? 'सेवा बुक करें' : 'Book Service'}</span>
        </button>
        <button
          type="button"
          onClick={() => setIsAddMoneyOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 13px',
            borderRadius: 10,
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.85)' : '#FFFFFF',
            color: isDark ? '#F8FAFC' : '#0F172A',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E2E8F0',
            fontSize: '0.8rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            transition: 'all 0.16s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#D97706';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <Wallet size={14} color="#D97706" />
          <span>Wallet: ₹{walletBalance.toLocaleString('en-IN')}</span>
        </button>
      </div>
    </div>
  );
};
