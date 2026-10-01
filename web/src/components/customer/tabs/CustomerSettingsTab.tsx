import React, { useState } from 'react';
import { Download, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { CustomerRegionalPreferences } from '../settings/CustomerRegionalPreferences';
import { CustomerNotificationMatrix } from '../settings/CustomerNotificationMatrix';
import { CustomerDoorstepPrivacySettings } from '../settings/CustomerDoorstepPrivacySettings';
import { CustomerBillingInvoicingSettings } from '../settings/CustomerBillingInvoicingSettings';
import { CustomerMembershipTierCard } from '../settings/CustomerMembershipTierCard';
import { CustomerSettingsQuickActionsCard } from '../settings/CustomerSettingsQuickActionsCard';
import { CustomerDedicatedConciergeCard } from '../settings/CustomerDedicatedConciergeCard';

export interface CustomerSettingsTabProps {
  language: 'en' | 'hi';
  toggleLanguage: () => void;
  theme: string;
  toggleTheme: () => void;
  user: any;
  savedAddresses: any[];
  walletBalance: number;
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerSettingsTab: React.FC<CustomerSettingsTabProps> = ({
  language,
  toggleLanguage,
  theme,
  toggleTheme,
  user,
  savedAddresses,
  walletBalance,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  showToast,
}) => {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [promotionalAlerts, setPromotionalAlerts] = useState(false);
  const [currency, setCurrency] = useState<'INR' | 'USD' | 'EUR'>('INR');
  const [dateFormat, setDateFormat] = useState<'DD/MM/YYYY' | 'MM/DD/YYYY'>('DD/MM/YYYY');
  const [liveLocationSharing, setLiveLocationSharing] = useState(true);
  const [phoneMasking, setPhoneMasking] = useState(true);
  const [doorstepNotes, setDoorstepNotes] = useState('Please ring doorbell twice. Call upon arrival at security gate.');
  const [gstType, setGstType] = useState<'PERSONAL' | 'BUSINESS'>('PERSONAL');
  const [gstinNumber, setGstinNumber] = useState('29AABCU9603R1ZM');
  const [businessLegalName, setBusinessLegalName] = useState('Apex Tech Enterprises Pvt Ltd');
  const [paymentPreference, setPaymentPreference] = useState<'WALLET' | 'UPI' | 'CARD'>('WALLET');
  const [settingsFilterTab, setSettingsFilterTab] = useState<'ALL' | 'REGIONAL' | 'ALERTS' | 'PRIVACY' | 'BILLING'>('ALL');

  const handleExportClientData = () => {
    const exportData = {
      user: {
        name: (user as any)?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Valued Customer',
        email: user?.email,
        phone: user?.phone,
      },
      addresses: savedAddresses,
      preferences: {
        language,
        theme,
        currency,
        dateFormat,
        whatsappAlerts,
        smsAlerts,
        emailAlerts,
        pushAlerts,
        promotionalAlerts,
        liveLocationSharing,
        phoneMasking,
        doorstepNotes,
        paymentPreference,
      },
      billing: {
        gstType,
        gstinNumber: gstType === 'BUSINESS' ? gstinNumber : null,
        businessLegalName: gstType === 'BUSINESS' ? businessLegalName : null,
      },
      exportedAt: new Date().toISOString(),
      platform: 'ServiceHub Enterprise Client Portal',
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `servicehub-account-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Your complete account profile & preferences downloaded as JSON!', 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
      {/* Header Title & Subtitle */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
                {language === 'hi' ? 'सिस्टम सेटिंग्स एवं प्राथमिकताएं' : 'System Preferences & Settings'}
              </h2>
              <span
                style={{
                  backgroundColor: '#FEF3C7',
                  color: '#B45309',
                  border: '1px solid #FDE68A',
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 999,
                  letterSpacing: '0.04em',
                }}
              >
                ENTERPRISE TIER
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: textSecondary, margin: 0 }}>
              {language === 'hi'
                ? 'भाषा, थीम, बहु-चैनल सूचनाएं, डोरस्टेप गोपनीयता एवं जीएसटी बिलिंग'
                : 'Manage regional localization, communication matrix, doorstep privacy, and GST invoicing'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={handleExportClientData}
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                border: `1px solid ${borderColor}`,
                backgroundColor: subtleBg,
                color: textPrimary,
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                transition: 'all 0.15s ease',
              }}
            >
              <Download size={14} />
              <span>{language === 'hi' ? 'खाता डेटा डाउनलोड (JSON)' : 'Export Account Data'}</span>
            </button>
          </div>
        </div>

        {/* Section Pill Nav */}
        <div style={{ display: 'flex', gap: 8, marginTop: 16, overflowX: 'auto', paddingBottom: 4 }}>
          {[
            { id: 'ALL', label: language === 'hi' ? 'सभी सेटिंग्स' : 'All Settings' },
            { id: 'REGIONAL', label: language === 'hi' ? 'भाषा व थीम' : 'Regional & Theme' },
            { id: 'ALERTS', label: language === 'hi' ? 'सूचनाएं' : 'Alert Matrix' },
            { id: 'PRIVACY', label: language === 'hi' ? 'डोरस्टेप प्राइवेसी' : 'Doorstep Privacy' },
            { id: 'BILLING', label: language === 'hi' ? 'जीएसटी बिलिंग' : 'GST & Invoicing' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSettingsFilterTab(tab.id as any)}
              style={{
                padding: '7px 16px',
                borderRadius: 20,
                border: settingsFilterTab === tab.id ? '1px solid #E11D48' : `1px solid ${borderColor}`,
                backgroundColor: settingsFilterTab === tab.id ? '#E11D48' : cardBg,
                color: settingsFilterTab === tab.id ? '#FFFFFF' : textSecondary,
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Responsive Layout (Main Controls + Side Section) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
          gap: 24,
          alignItems: 'start',
          width: '100%',
        }}
      >
        {/* LEFT COLUMN: Main Configuration Suites */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          {/* 1. REGIONAL & LOCALIZATION CARD */}
          {(settingsFilterTab === 'ALL' || settingsFilterTab === 'REGIONAL') && (
            <CustomerRegionalPreferences
              language={language}
              toggleLanguage={toggleLanguage}
              theme={theme}
              toggleTheme={toggleTheme}
              currency={currency}
              setCurrency={setCurrency}
              dateFormat={dateFormat}
              setDateFormat={setDateFormat}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              showToast={showToast}
            />
          )}

          {/* 2. NOTIFICATION MATRIX CARD */}
          {(settingsFilterTab === 'ALL' || settingsFilterTab === 'ALERTS') && (
            <CustomerNotificationMatrix
              language={language}
              isDark={isDark}
              emailAlerts={emailAlerts}
              setEmailAlerts={setEmailAlerts}
              smsAlerts={smsAlerts}
              setSmsAlerts={setSmsAlerts}
              whatsappAlerts={whatsappAlerts}
              setWhatsappAlerts={setWhatsappAlerts}
              pushAlerts={pushAlerts}
              setPushAlerts={setPushAlerts}
              promotionalAlerts={promotionalAlerts}
              setPromotionalAlerts={setPromotionalAlerts}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              showToast={showToast}
            />
          )}

          {/* 3. DOORSTEP PRIVACY & IDENTITY MASKING */}
          {(settingsFilterTab === 'ALL' || settingsFilterTab === 'PRIVACY') && (
            <CustomerDoorstepPrivacySettings
              language={language}
              isDark={isDark}
              liveLocationSharing={liveLocationSharing}
              setLiveLocationSharing={setLiveLocationSharing}
              phoneMasking={phoneMasking}
              setPhoneMasking={setPhoneMasking}
              doorstepNotes={doorstepNotes}
              setDoorstepNotes={setDoorstepNotes}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              inputBg={isDark ? '#0F172A' : '#FFFFFF'}
              showToast={showToast}
            />
          )}

          {/* 4. GST INVOICING & DEFAULT SETTLEMENT */}
          {(settingsFilterTab === 'ALL' || settingsFilterTab === 'BILLING') && (
            <CustomerBillingInvoicingSettings
              language={language}
              isDark={isDark}
              gstType={gstType}
              setGstType={setGstType}
              gstinNumber={gstinNumber}
              setGstinNumber={setGstinNumber}
              businessLegalName={businessLegalName}
              setBusinessLegalName={setBusinessLegalName}
              paymentPreference={paymentPreference}
              setPaymentPreference={setPaymentPreference}
              walletBalance={walletBalance}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              inputBg={isDark ? '#0F172A' : '#FFFFFF'}
              showToast={showToast}
            />
          )}
        </div>

        {/* RIGHT COLUMN (SIDE SECTION): Membership, Data Tools, VIP Concierge */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          {/* 1. Membership Tier & Privileges Card */}
          <CustomerMembershipTierCard
            language={language}
            isDark={isDark}
            walletBalance={walletBalance}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            showToast={showToast}
          />

          {/* 2. Quick Settings Actions & Data Controls */}
          <CustomerSettingsQuickActionsCard
            language={language}
            isDark={isDark}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            onExportData={handleExportClientData}
            showToast={showToast}
          />

          {/* 3. Dedicated Enterprise Support Concierge */}
          <CustomerDedicatedConciergeCard
            language={language}
            isDark={isDark}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            cardBg={cardBg}
            subtleBg={subtleBg}
            borderColor={borderColor}
            showToast={showToast}
          />
        </div>
      </div>
    </div>
  );
};
