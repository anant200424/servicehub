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
      accentColor: '#E91E63',
      bgLight: '#FFF5F8',
      bgDark: 'rgba(233, 30, 99, 0.15)',
      borderLight: '#FCE4EC',
      borderDark: 'rgba(233, 30, 99, 0.3)',
      glowLight: '0 2px 8px rgba(233, 30, 99, 0.12)',
      glowDark: '0 0 16px rgba(233, 30, 99, 0.25)',
    };
  } else if (hour >= 12 && hour < 17) {
    return {
      text: language === 'hi' ? 'शुभ दोपहर' : 'Good Afternoon',
      period: language === 'hi' ? 'दोपहर सत्र' : 'Midday Dispatch',
      timeWindow: '12:00 - 17:00',
      iconType: 'sun' as const,
      accentColor: '#E91E63',
      bgLight: '#FFF5F8',
      bgDark: 'rgba(233, 30, 99, 0.15)',
      borderLight: '#FCE4EC',
      borderDark: 'rgba(233, 30, 99, 0.3)',
      glowLight: '0 2px 8px rgba(233, 30, 99, 0.12)',
      glowDark: '0 0 16px rgba(233, 30, 99, 0.25)',
    };
  } else if (hour >= 17 && hour < 22) {
    return {
      text: language === 'hi' ? 'शुभ संध्या' : 'Good Evening',
      period: language === 'hi' ? 'संध्या सत्र' : 'Twilight Concierge',
      timeWindow: '17:00 - 22:00',
      iconType: 'sunset' as const,
      accentColor: '#E91E63',
      bgLight: '#FFF5F8',
      bgDark: 'rgba(233, 30, 99, 0.18)',
      borderLight: '#FCE4EC',
      borderDark: 'rgba(233, 30, 99, 0.35)',
      glowLight: '0 2px 8px rgba(233, 30, 99, 0.15)',
      glowDark: '0 0 18px rgba(233, 30, 99, 0.3)',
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
        gap: 16,
        padding: '16px 20px',
        borderRadius: 14,
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px rgba(0, 0, 0, 0.03)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF5F8',
            border: isDark ? '1px solid rgba(233, 30, 99, 0.25)' : '1px solid #FCE4EC',
            flexShrink: 0,
          }}
        >
          {renderCustomerGreetingIcon(greeting, 20)}
        </div>

        <div>
          <h1
            style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              color: isDark ? '#F8FAFC' : '#172033',
              margin: 0,
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
            }}
          >
            <span>{greeting.text}, </span>
            <span style={{ color: '#E91E63' }}>
              {profileName.split(' ')[0] || user?.firstName || 'Alex'}
            </span>
          </h1>
          <p
            style={{
              margin: '3px 0 0 0',
              fontSize: '0.8125rem',
              color: isDark ? '#94A3B8' : '#5F6878',
            }}
          >
            {language === 'hi'
              ? 'आज आपको कौन सी सेवा की आवश्यकता है?'
              : 'Book trusted doorstep services and verified specialists.'}
          </p>
        </div>
      </div>

      {/* Right Actions: Primary Book Service CTA + Wallet */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setActiveNav('services')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 16px',
            borderRadius: 8,
            backgroundColor: '#E91E63',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '0.8125rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(233, 30, 99, 0.22)',
            transition: 'all 0.15s ease',
          }}
        >
          <Sparkles size={14} />
          <span>{language === 'hi' ? 'सेवा बुक करें' : 'Book a Service'}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsAddMoneyOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 8,
            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
            color: isDark ? '#F8FAFC' : '#172033',
            border: isDark ? '1px solid #334155' : '1px solid #E8EBF0',
            fontSize: '0.8125rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Wallet size={14} color="#D97706" />
          <span>Wallet: ₹{walletBalance.toLocaleString('en-IN')}</span>
        </button>
      </div>
    </div>
  );
};
