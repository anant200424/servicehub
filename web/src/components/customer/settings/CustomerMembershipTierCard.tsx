import React, { useState } from 'react';
import {
  Award,
  Zap,
  ShieldCheck,
  Percent,
  Sparkles,
  ArrowRight,
  CreditCard,
  CheckCircle2,
} from 'lucide-react';

export interface CustomerMembershipTierCardProps {
  language: 'en' | 'hi';
  isDark: boolean;
  walletBalance: number;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerMembershipTierCard: React.FC<CustomerMembershipTierCardProps> = ({
  language,
  isDark,
  walletBalance,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  showToast,
}) => {
  const [isUpgrading, setIsUpgrading] = useState(false);

  const handleUpgradeTier = () => {
    setIsUpgrading(true);
    setTimeout(() => {
      setIsUpgrading(false);
      showToast(
        language === 'hi'
          ? 'प्लैटिनम सदस्यता अनुरोध प्राप्त हुआ! आपके खाते को प्राथमिकता दी गई है।'
          : 'Platinum Concierge upgrade request submitted! Priority processing active.',
        'success'
      );
    }, 1000);
  };

  const benefits = [
    {
      id: 'sla',
      icon: <Zap size={14} color="#F59E0B" />,
      title: language === 'hi' ? '30-मिनट एक्सप्रेस तकनीशियन प्रेषण' : '30-Min Priority Express Dispatch',
      desc: language === 'hi' ? 'सभी सेवाओं पर सर्वोच्च शेड्यूलिंग स्लॉट' : 'Guaranteed first-available specialist matching',
    },
    {
      id: 'escrow',
      icon: <ShieldCheck size={14} color="#10B981" />,
      title: language === 'hi' ? '100% एस्क्रो क्षति सुरक्षा गारंटी' : '100% Escrow Protection & Insurance',
      desc: language === 'hi' ? 'काम पूरा व सत्यापित होने तक फंड्स सुरक्षित' : 'Funds held safely in escrow until milestone sign-off',
    },
    {
      id: 'fees',
      icon: <Percent size={14} color="#3B82F6" />,
      title: language === 'hi' ? 'शून्य सुविधा शुल्क व तत्काल रिफंड' : 'Zero Platform Fees on Wallet Deposits',
      desc: language === 'hi' ? 'वॉलेट भुगतानों पर 0% अतिरिक्त शुल्क' : 'Free instant refunds directly into ServiceHub Wallet',
    },
    {
      id: 'gst',
      icon: <CheckCircle2 size={14} color="#8B5CF6" />,
      title: language === 'hi' ? 'स्वचालित आईटीसी जीएसटी चालान' : 'Automated B2B GST Invoices with ITC',
      desc: language === 'hi' ? 'हर बुकिंग पर मासिक टैक्स लेजर डाउनलोड' : 'Compliant tax invoices generated for every service booking',
    },
  ];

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
        gap: 18,
      }}
    >
      {/* Tier Header with Gold Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
            }}
          >
            <Award size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                {language === 'hi' ? 'गोल्ड एंटरप्राइज मेंबर' : 'Gold Enterprise Tier'}
              </h3>
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 6,
                  backgroundColor: '#FEF3C7',
                  color: '#B45309',
                  border: '1px solid #FDE68A',
                }}
              >
                ACTIVE
              </span>
            </div>
            <span style={{ fontSize: '0.74rem', color: textSecondary }}>
              {language === 'hi' ? 'सदस्यता सक्रिय: अक्टूबर 2024 से' : 'Member in good standing since Oct 2024'}
            </span>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.6875rem', color: textSecondary, textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
            Wallet Balance
          </span>
          <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#10B981' }}>
            ₹{walletBalance.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Progress to Next Tier */}
      <div
        style={{
          borderRadius: 14,
          padding: '14px 16px',
          backgroundColor: subtleBg,
          border: `1px solid ${borderColor}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: textPrimary }}>
            Progress to Platinum Concierge
          </span>
          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#F59E0B' }}>
            85% Complete
          </span>
        </div>

        {/* Progress Bar */}
        <div
          style={{
            height: 7,
            borderRadius: 999,
            backgroundColor: isDark ? '#334155' : '#E2E8F0',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: '85%',
              height: '100%',
              borderRadius: 999,
              background: 'linear-gradient(90deg, #F59E0B 0%, #10B981 100%)',
            }}
          />
        </div>

        <span style={{ fontSize: '0.7rem', color: textSecondary }}>
          Book 1 more service to unlock 24/7 dedicated telephone dispatch agent
        </span>
      </div>

      {/* Benefits List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ fontSize: '0.72rem', color: textSecondary, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {language === 'hi' ? 'सक्रिय सदस्यता लाभ' : 'Included Membership Privileges'}
        </span>

        {benefits.map((b) => (
          <div
            key={b.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              padding: '8px 10px',
              borderRadius: 10,
              backgroundColor: isDark ? 'rgba(30, 41, 59, 0.4)' : '#F8FAFC',
              border: `1px solid ${borderColor}`,
            }}
          >
            <div style={{ marginTop: 2 }}>{b.icon}</div>
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: textPrimary, display: 'block' }}>
                {b.title}
              </span>
              <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                {b.desc}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Upgrade CTA */}
      <button
        type="button"
        onClick={handleUpgradeTier}
        disabled={isUpgrading}
        style={{
          padding: '10px 16px',
          borderRadius: 12,
          border: 'none',
          backgroundColor: '#E11D48',
          color: '#FFFFFF',
          fontWeight: 700,
          fontSize: '0.8125rem',
          cursor: isUpgrading ? 'wait' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          boxShadow: '0 4px 12px rgba(225,29,72,0.22)',
          transition: 'all 0.15s ease',
        }}
      >
        <Sparkles size={15} />
        <span>{isUpgrading ? 'Processing...' : (language === 'hi' ? 'प्लैटिनम में अपग्रेड करें' : 'Upgrade to Platinum Concierge')}</span>
        <ArrowRight size={14} />
      </button>
    </div>
  );
};
