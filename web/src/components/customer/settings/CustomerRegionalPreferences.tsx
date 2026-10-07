import React from 'react';
import { Globe, Sun, Moon } from 'lucide-react';

export interface CustomerRegionalPreferencesProps {
  language: 'en' | 'hi';
  toggleLanguage: () => void;
  theme: string;
  toggleTheme: () => void;
  currency: 'INR' | 'USD' | 'EUR';
  setCurrency: (c: 'INR' | 'USD' | 'EUR') => void;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY';
  setDateFormat: (f: 'DD/MM/YYYY' | 'MM/DD/YYYY') => void;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerRegionalPreferences: React.FC<CustomerRegionalPreferencesProps> = ({
  language,
  toggleLanguage,
  theme,
  toggleTheme,
  currency,
  setCurrency,
  dateFormat,
  setDateFormat,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  showToast,
}) => {
  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 20,
        border: `1px solid ${borderColor}`,
        padding: '24px 26px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: theme === 'dark' ? 'rgba(59,130,246,0.2)' : '#EFF6FF',
            color: '#3B82F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Globe size={20} />
        </div>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 2px 0' }}>
            {language === 'hi' ? 'क्षेत्रीय और स्थानीयकरण प्राथमिकताएं' : 'Regional & Localization Preferences'}
          </h3>
          <span style={{ fontSize: '0.78rem', color: textSecondary }}>
            {language === 'hi'
              ? 'पोर्टल प्रदर्शन भाषा, रंग मोड, मुद्रा प्रारूप और दिनांक प्रदर्शन कॉन्फ़िगर करें'
              : 'Configure portal display language, theme mode, currency format, and date standard'}
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
        {/* Language Toggle */}
        <div style={{ padding: '16px', borderRadius: 14, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 8 }}>
            INTERFACE LANGUAGE
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: textPrimary }}>
                {language === 'hi' ? 'हिन्दी (Hindi)' : 'English (India)'}
              </div>
              <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                {language === 'hi' ? 'द्विभाषी अनुवाद सक्रिय' : 'Default system language'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleLanguage();
                showToast(`Language switched to ${language === 'hi' ? 'English' : 'हिंदी'}`, 'info');
              }}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: cardBg,
                color: textPrimary,
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              {language === 'hi' ? 'Switch to EN' : 'Switch to हिन्दी'}
            </button>
          </div>
        </div>

        {/* Theme Toggle */}
        <div style={{ padding: '16px', borderRadius: 14, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 8 }}>
            APPEARANCE THEME
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: textPrimary }}>
                {theme === 'dark' ? 'Onyx Dark Mode' : 'Clean Light Mode'}
              </div>
              <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                {theme === 'dark' ? 'High-contrast dark tokens' : 'Soft natural sunlight palette'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleTheme();
                showToast(`Switched to ${theme === 'dark' ? 'Light' : 'Dark'} theme`, 'info');
              }}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: cardBg,
                color: textPrimary,
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {theme === 'dark' ? <Sun size={14} color="#F59E0B" /> : <Moon size={14} color="#6366F1" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Currency Selector */}
        <div style={{ padding: '16px', borderRadius: 14, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 8 }}>
            PRICE DISPLAY CURRENCY
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['INR', 'USD', 'EUR'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => {
                  setCurrency(curr);
                  showToast(`Default currency set to ${curr}`, 'info');
                }}
                style={{
                  flex: 1,
                  padding: '7px 0',
                  borderRadius: 8,
                  border: currency === curr ? '1.5px solid #E91E63' : `1px solid ${borderColor}`,
                  backgroundColor: currency === curr ? (theme === 'dark' ? 'rgba(233,30,99,0.2)' : '#FFF0F5') : cardBg,
                  color: currency === curr ? '#E91E63' : textPrimary,
                  fontWeight: currency === curr ? 800 : 600,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                {curr === 'INR' ? '₹ INR' : curr === 'USD' ? '$ USD' : '€ EUR'}
              </button>
            ))}
          </div>
        </div>

        {/* Date Format Selector */}
        <div style={{ padding: '16px', borderRadius: 14, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 8 }}>
            DATE DISPLAY FORMAT
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['DD/MM/YYYY', 'MM/DD/YYYY'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => {
                  setDateFormat(fmt);
                  showToast(`Date format updated to ${fmt}`, 'info');
                }}
                style={{
                  flex: 1,
                  padding: '7px 0',
                  borderRadius: 8,
                  border: dateFormat === fmt ? '1.5px solid #E91E63' : `1px solid ${borderColor}`,
                  backgroundColor: dateFormat === fmt ? (theme === 'dark' ? 'rgba(233,30,99,0.2)' : '#FFF0F5') : cardBg,
                  color: dateFormat === fmt ? '#E91E63' : textPrimary,
                  fontWeight: dateFormat === fmt ? 800 : 600,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
