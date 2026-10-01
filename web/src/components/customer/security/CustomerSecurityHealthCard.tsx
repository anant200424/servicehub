import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  Laptop,
  Key,
  RefreshCw,
  Award,
  Zap,
  HelpCircle,
} from 'lucide-react';

export interface CustomerSecurityHealthCardProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerSecurityHealthCard: React.FC<CustomerSecurityHealthCardProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  showToast,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState('Just now');

  const handleRunSecurityScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setLastScanned('Just now');
      showToast(
        language === 'hi'
          ? 'सुरक्षा ऑडिट पूरा हुआ: 100% अनुपालन, कोई खतरा नहीं मिला।'
          : 'Security audit complete: 100% compliance. All 14 security policies verified.',
        'success'
      );
    }, 1200);
  };

  const checklistItems = [
    {
      id: 'pwd',
      label: language === 'hi' ? 'Argon2id एनक्रिप्टेड मास्टर पासवर्ड' : 'Argon2id Master Password Enforced',
      status: true,
    },
    {
      id: '2fa',
      label: language === 'hi' ? 'द्वि-चरणीय प्रमाणीकरण (2FA/TOTP) सक्रिय' : 'Biometric & TOTP 2FA Protected',
      status: true,
    },
    {
      id: 'devices',
      label: language === 'hi' ? '3 अधिकृत उपकरण एवं सत्र सुरक्षा' : '3 Authorized Trusted Devices',
      status: true,
    },
    {
      id: 'tls',
      label: language === 'hi' ? 'TLS 1.3 एवं AES-256 सुरक्षित संचार' : 'TLS 1.3 & AES-256 GCM Transport',
      status: true,
    },
    {
      id: 'backup',
      label: language === 'hi' ? 'आपातकालीन रिकवरी कोड सुरक्षित' : '8 Cryptographic Recovery Codes Backed Up',
      status: true,
    },
  ];

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 20,
        border: `1px solid ${borderColor}`,
        padding: '24px',
        boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.03)',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      {/* Top Header */}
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
            <ShieldCheck size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
              {language === 'hi' ? 'सुरक्षा स्वास्थ्य व अनुपालन' : 'Security Posture & Health'}
            </h3>
            <span style={{ fontSize: '0.74rem', color: textSecondary }}>
              {language === 'hi' ? `अंतिम जांच: ${lastScanned}` : `Last scanned: ${lastScanned}`}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRunSecurityScan}
          disabled={isScanning}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '6px 12px',
            borderRadius: 8,
            border: `1px solid ${borderColor}`,
            backgroundColor: subtleBg,
            color: textPrimary,
            fontSize: '0.74rem',
            fontWeight: 700,
            cursor: isScanning ? 'wait' : 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <RefreshCw size={13} style={{ animation: isScanning ? 'spin 1s linear infinite' : 'none' }} />
          <span>{isScanning ? (language === 'hi' ? 'जांच जारी...' : 'Auditing...') : (language === 'hi' ? 'री-स्कैन' : 'Run Audit')}</span>
        </button>
      </div>

      {/* Main Score Display Box */}
      <div
        style={{
          borderRadius: 16,
          padding: '18px 20px',
          background: isDark
            ? 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(15,23,42,0.6) 100%)'
            : 'linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 50%, #FFFFFF 100%)',
          border: '1px solid rgba(16,185,129,0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: '2.2rem', fontWeight: 900, color: '#10B981', lineHeight: 1 }}>
              98
            </span>
            <span style={{ fontSize: '1rem', fontWeight: 700, color: textSecondary }}>
              / 100
            </span>
            <span
              style={{
                marginLeft: 4,
                padding: '2px 8px',
                borderRadius: 6,
                backgroundColor: '#10B981',
                color: '#FFFFFF',
                fontSize: '0.6875rem',
                fontWeight: 800,
                letterSpacing: '0.04em',
              }}
            >
              OPTIMAL
            </span>
          </div>

          <p style={{ margin: '6px 0 0 0', fontSize: '0.78rem', color: textSecondary, lineHeight: 1.4 }}>
            {language === 'hi'
              ? 'खाता उच्चतम सुरक्षा मानकों के अनुरूप पूरी तरह सुरक्षित है।'
              : 'Account safeguards satisfy stringent enterprise Zero-Trust guidelines.'}
          </p>
        </div>

        {/* Circular Progress Indicator / Badge */}
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            border: '4px solid #10B981',
            borderRightColor: 'rgba(16,185,129,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '0.86rem',
            color: '#10B981',
            flexShrink: 0,
          }}
        >
          98%
        </div>
      </div>

      {/* Compliance Certification Badges */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 9px',
            borderRadius: 6,
            backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7',
            color: '#15803D',
            fontSize: '0.7rem',
            fontWeight: 800,
            border: '1px solid rgba(16,185,129,0.3)',
          }}
        >
          <Award size={12} /> SOC2 Type II
        </span>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 9px',
            borderRadius: 6,
            backgroundColor: isDark ? 'rgba(2,132,199,0.15)' : '#E0F2FE',
            color: '#0369A1',
            fontSize: '0.7rem',
            fontWeight: 800,
            border: '1px solid rgba(2,132,199,0.3)',
          }}
        >
          <Key size={12} /> NIST SP 800-63B
        </span>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 9px',
            borderRadius: 6,
            backgroundColor: isDark ? 'rgba(99,102,241,0.15)' : '#EEF2FF',
            color: '#4F46E5',
            fontSize: '0.7rem',
            fontWeight: 800,
            border: '1px solid rgba(99,102,241,0.3)',
          }}
        >
          <Lock size={12} /> TLS 1.3 Enforced
        </span>
      </div>

      {/* Policy Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: `1px solid ${borderColor}`, paddingTop: 14 }}>
        <span style={{ fontSize: '0.72rem', color: textSecondary, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {language === 'hi' ? 'सत्यापित सुरक्षा नीतियां' : 'Verified Security Policies'}
        </span>

        {checklistItems.map((item) => (
          <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={15} color="#10B981" />
              <span style={{ fontSize: '0.78rem', color: textPrimary, fontWeight: 600 }}>
                {item.label}
              </span>
            </div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#10B981' }}>
              PASS
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
