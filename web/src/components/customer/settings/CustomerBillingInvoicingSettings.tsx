import React from 'react';
import { CreditCard, Check } from 'lucide-react';

export interface CustomerBillingInvoicingSettingsProps {
  language: 'en' | 'hi';
  isDark: boolean;
  gstType: 'PERSONAL' | 'BUSINESS';
  setGstType: (t: 'PERSONAL' | 'BUSINESS') => void;
  gstinNumber: string;
  setGstinNumber: (num: string) => void;
  businessLegalName: string;
  setBusinessLegalName: (name: string) => void;
  paymentPreference: 'WALLET' | 'UPI' | 'CARD';
  setPaymentPreference: (p: 'WALLET' | 'UPI' | 'CARD') => void;
  walletBalance: number;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  inputBg: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerBillingInvoicingSettings: React.FC<CustomerBillingInvoicingSettingsProps> = ({
  language,
  isDark,
  gstType,
  setGstType,
  gstinNumber,
  setGstinNumber,
  businessLegalName,
  setBusinessLegalName,
  paymentPreference,
  setPaymentPreference,
  walletBalance,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  inputBg,
  showToast,
}) => {
  const handleSaveBillingPreferences = (e: React.FormEvent) => {
    e.preventDefault();
    if (gstType === 'BUSINESS') {
      if (!gstinNumber || gstinNumber.trim().length !== 15) {
        showToast('Please enter a valid 15-character GSTIN number', 'error');
        return;
      }
      if (!businessLegalName) {
        showToast('Please enter registered business entity name', 'error');
        return;
      }
    }
    showToast('Billing and GST invoicing preferences updated successfully!', 'success');
  };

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
            backgroundColor: isDark ? 'rgba(139,92,246,0.2)' : '#F5F3FF',
            color: '#8B5CF6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CreditCard size={20} />
        </div>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 2px 0' }}>
            {language === 'hi' ? 'जीएसटी चालान एवं प्राथमिक भुगतान प्रणाली' : 'GST Invoicing & Default Settlement'}
          </h3>
          <span style={{ fontSize: '0.78rem', color: textSecondary }}>
            {language === 'hi'
              ? 'व्यावसायिक इनपुट टैक्स क्रेडिट और डिफ़ॉल्ट 1-क्लिक भुगतान मोड'
              : 'Claim input tax credit (ITC) on commercial bookings and expedite checkout defaults'}
          </span>
        </div>
      </div>

      <form onSubmit={handleSaveBillingPreferences} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Account Classification */}
        <div style={{ padding: '16px', borderRadius: 14, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 10 }}>
            TAX ENTITY CLASSIFICATION
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => setGstType('PERSONAL')}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 10,
                border: gstType === 'PERSONAL' ? '2px solid #E91E63' : `1px solid ${borderColor}`,
                backgroundColor: gstType === 'PERSONAL' ? (isDark ? 'rgba(233,30,99,0.15)' : '#FFF0F5') : cardBg,
                color: gstType === 'PERSONAL' ? '#E91E63' : textPrimary,
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              Personal Consumer (B2C)
            </button>
            <button
              type="button"
              onClick={() => setGstType('BUSINESS')}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 10,
                border: gstType === 'BUSINESS' ? '2px solid #E91E63' : `1px solid ${borderColor}`,
                backgroundColor: gstType === 'BUSINESS' ? (isDark ? 'rgba(233,30,99,0.15)' : '#FFF0F5') : cardBg,
                color: gstType === 'BUSINESS' ? '#E91E63' : textPrimary,
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              Registered Business (B2B + ITC)
            </button>
          </div>
        </div>

        {/* GSTIN and Legal Name inputs if BUSINESS */}
        {gstType === 'BUSINESS' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                15-Digit GSTIN Number <span style={{ color: '#E91E63' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="29AABCU9603R1ZM"
                value={gstinNumber}
                maxLength={15}
                onChange={(e) => setGstinNumber(e.target.value.toUpperCase())}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: inputBg,
                  color: textPrimary,
                  fontSize: '0.875rem',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                Registered Business Legal Entity Name <span style={{ color: '#E91E63' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Apex Tech Enterprises Pvt Ltd"
                value={businessLegalName}
                onChange={(e) => setBusinessLegalName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: inputBg,
                  color: textPrimary,
                  fontSize: '0.875rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>
        )}

        {/* Preferred Payment Method */}
        <div style={{ padding: '16px', borderRadius: 14, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 8 }}>
            ONE-CLICK CHECKOUT PREFERRED METHOD
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {([
              { id: 'WALLET', label: 'Wallet Escrow', sub: `₹${walletBalance.toLocaleString('en-IN')}` },
              { id: 'UPI', label: 'Instant UPI', sub: 'GPay/PhonePe' },
              { id: 'CARD', label: 'Corporate Card', sub: 'Saved Visa/MC' },
            ] as const).map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => setPaymentPreference(method.id)}
                style={{
                  padding: '10px',
                  borderRadius: 10,
                  border: paymentPreference === method.id ? '2px solid #E91E63' : `1px solid ${borderColor}`,
                  backgroundColor: paymentPreference === method.id ? (isDark ? 'rgba(233,30,99,0.15)' : '#FFF0F5') : cardBg,
                  color: paymentPreference === method.id ? '#E91E63' : textPrimary,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 800 }}>{method.label}</div>
                <div style={{ fontSize: '0.7rem', color: textSecondary }}>{method.sub}</div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
          <button
            type="submit"
            style={{
              padding: '10px 22px',
              borderRadius: 10,
              border: 'none',
              backgroundColor: '#E91E63',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.84rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 4px 12px rgba(233, 30, 99, 0.25)',
            }}
          >
            <Check size={16} />
            <span>Save Billing &amp; Tax Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};
