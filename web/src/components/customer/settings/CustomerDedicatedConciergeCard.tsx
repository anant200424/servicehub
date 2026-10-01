import React, { useState } from 'react';
import {
  Headphones,
  PhoneCall,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Lock,
} from 'lucide-react';

export interface CustomerDedicatedConciergeCardProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerDedicatedConciergeCard: React.FC<CustomerDedicatedConciergeCardProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  showToast,
}) => {
  const [isRequestingCall, setIsRequestingCall] = useState(false);

  const handleRequestCallback = () => {
    setIsRequestingCall(true);
    setTimeout(() => {
      setIsRequestingCall(false);
      showToast(
        language === 'hi'
          ? 'प्राथमिकता कॉलबैक अनुरोध दर्ज किया गया! प्रिया शर्मा 3 मिनट में संपर्क करेंगी।'
          : 'Priority callback booked! Priya Sharma will call within 3 minutes.',
        'success'
      );
    }, 900);
  };

  const handleOpenChat = () => {
    showToast(
      language === 'hi'
        ? 'VIP लाइव सपोर्ट चैट प्रारंभ की जा रही है...'
        : 'Connecting directly to Enterprise Support Concierge...',
      'info'
    );
  };

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 20,
        border: `1px solid ${borderColor}`,
        padding: '24px',
        boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.25)' : '0 2px 12px rgba(0,0,0,0.02)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
              color: '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Headphones size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
              {language === 'hi' ? 'समर्पित क्लाइंट प्रबंधक' : 'Dedicated Support Concierge'}
            </h3>
            <span style={{ fontSize: '0.74rem', color: textSecondary }}>
              Personal account manager & priority SLA
            </span>
          </div>
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '2px 8px',
            borderRadius: 6,
            backgroundColor: '#DCFCE7',
            color: '#15803D',
            fontSize: '0.6875rem',
            fontWeight: 800,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A', display: 'inline-block' }} />
          ONLINE NOW
        </span>
      </div>

      {/* Concierge Profile Card */}
      <div
        style={{
          borderRadius: 14,
          padding: '14px 16px',
          backgroundColor: subtleBg,
          border: `1px solid ${borderColor}`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            backgroundColor: '#E11D48',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(225,29,72,0.25)',
            flexShrink: 0,
          }}
        >
          PS
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: textPrimary }}>
              Priya Sharma
            </span>
            <CheckCircle2 size={14} color="#10B981" />
          </div>
          <span style={{ fontSize: '0.74rem', color: textSecondary, display: 'block' }}>
            Senior Enterprise Client Partner
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, fontSize: '0.7rem', color: textSecondary }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Clock size={11} /> Response SLA &lt; 5 min
            </span>
            <span>•</span>
            <span>⭐ 4.98 Client Rating</span>
          </div>
        </div>
      </div>

      {/* Direct Contact Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <button
          type="button"
          onClick={handleOpenChat}
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: `1px solid ${borderColor}`,
            backgroundColor: cardBg,
            color: textPrimary,
            fontSize: '0.78rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            transition: 'all 0.15s ease',
          }}
        >
          <MessageSquare size={14} color="#3B82F6" />
          <span>Message</span>
        </button>

        <button
          type="button"
          onClick={handleRequestCallback}
          disabled={isRequestingCall}
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: 'none',
            backgroundColor: '#10B981',
            color: '#FFFFFF',
            fontSize: '0.78rem',
            fontWeight: 700,
            cursor: isRequestingCall ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            boxShadow: '0 2px 8px rgba(16,185,129,0.25)',
            transition: 'all 0.15s ease',
          }}
        >
          <PhoneCall size={14} />
          <span>{isRequestingCall ? 'Requesting...' : 'Callback'}</span>
        </button>
      </div>

      {/* Compliance Notice */}
      <div
        style={{
          borderTop: `1px solid ${borderColor}`,
          paddingTop: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: '0.7rem',
          color: textSecondary,
        }}
      >
        <Lock size={12} color="#10B981" />
        <span>India DPDP Act 2023 & ISO 27001 Data Privacy Certified</span>
      </div>
    </div>
  );
};
