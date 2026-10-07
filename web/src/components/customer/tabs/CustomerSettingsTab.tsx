import React, { useState } from 'react';
import {
  Download,
  Award,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Globe,
  Bell,
  Shield,
  CreditCard,
  Headphones,
  SlidersHorizontal,
} from 'lucide-react';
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

type SettingsFilterKey = 'ALL' | 'REGIONAL' | 'ALERTS' | 'PRIVACY' | 'BILLING' | 'MEMBERSHIP';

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
  const [settingsFilterTab, setSettingsFilterTab] = useState<SettingsFilterKey>('ALL');

  const displayName = `${user?.firstName || 'Alex'} ${user?.lastName || 'Morgan'}`.trim();
  const displayEmail = user?.email || 'alex.morgan@servicehub.com';
  const displayPhone = user?.phone || '+91 98765 43210';
  const initials = `${(user?.firstName || 'Alex')[0]}${(user?.lastName || 'Morgan')[0]}`.toUpperCase();
  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  const handleExportClientData = () => {
    const exportData = {
      user: {
        name: displayName,
        email: displayEmail,
        phone: displayPhone,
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
    showToast(language === 'hi' ? 'संपूर्ण खाता प्राथमिकताएं JSON के रूप में डाउनलोड हुईं!' : 'Your complete account profile & preferences downloaded as JSON!', 'success');
  };

  const navTabs: Array<{ id: SettingsFilterKey; label: string; icon: React.ReactNode }> = [
    { id: 'ALL', label: language === 'hi' ? 'सभी सेटिंग्स' : 'All Settings', icon: <SlidersHorizontal size={14} /> },
    { id: 'REGIONAL', label: language === 'hi' ? 'भाषा व थीम' : 'Regional & Theme', icon: <Globe size={14} /> },
    { id: 'ALERTS', label: language === 'hi' ? 'संचार मैट्रिक्स' : 'Alert Matrix', icon: <Bell size={14} /> },
    { id: 'PRIVACY', label: language === 'hi' ? 'डोरस्टेप प्राइवेसी' : 'Doorstep Privacy', icon: <Shield size={14} /> },
    { id: 'BILLING', label: language === 'hi' ? 'जीएसटी बिलिंग' : 'GST & Invoicing', icon: <CreditCard size={14} /> },
    { id: 'MEMBERSHIP', label: language === 'hi' ? 'मेंबरशिप व कंसीयर्ज' : 'Membership & Concierge', icon: <Award size={14} /> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
      {/* 1. Amazon-Style Breadcrumb Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: textSecondary }}>
        <span>{language === 'hi' ? 'आपका खाता' : 'Your Account'}</span>
        <ChevronRight size={13} />
        <span style={{ fontWeight: 700, color: textPrimary }}>
          {language === 'hi' ? 'खाता प्राथमिकताएं एवं सिस्टम सेटिंग्स' : 'Account Preferences & System Settings'}
        </span>
      </div>

      {/* 2. Amazon / Flipkart Executive Account Overview Strip */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: '20px 24px',
          boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        {/* Left: User Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #E91E63 0%, #BE185D 100%)',
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 3px 10px rgba(233, 30, 99, 0.3)',
              flexShrink: 0,
            }}
          >
            {initials}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 900, color: textPrimary, margin: 0 }}>
                {displayName}
              </h2>
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 6,
                  backgroundColor: '#FEF3C7',
                  color: '#B45309',
                  border: '1px solid #FDE68A',
                }}
              >
                GOLD ENTERPRISE
              </span>
            </div>

            <div style={{ fontSize: '0.78rem', color: textSecondary, marginTop: 2, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span>{displayEmail}</span>
              <span>•</span>
              <span>{displayPhone}</span>
              {defaultAddr && (
                <>
                  <span>•</span>
                  <span>{defaultAddr.street}, {defaultAddr.city}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Key Summary Pills & Export JSON Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7',
              color: '#15803D',
              border: isDark ? '1px solid rgba(16,185,129,0.25)' : '1px solid #BBF7D0',
              fontSize: '0.76rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span>₹{walletBalance.toLocaleString('en-IN')} Wallet</span>
          </span>

          <span
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(59,130,246,0.15)' : '#EFF6FF',
              color: '#1D4ED8',
              border: isDark ? '1px solid rgba(59,130,246,0.25)' : '1px solid #DBEAFE',
              fontSize: '0.76rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <ShieldCheck size={13} />
            <span>98/100 Optimal</span>
          </span>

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
            <Download size={14} color="#E91E63" />
            <span>{language === 'hi' ? 'खाता डेटा (.JSON)' : 'Export Account Data'}</span>
          </button>
        </div>
      </div>

      {/* 3. Section Category Filter Nav (Amazon / Flipkart Style Tabs) */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          paddingBottom: 4,
          borderBottom: `1px solid ${borderColor}`,
          scrollbarWidth: 'none',
        }}
      >
        {navTabs.map((tab) => {
          const isActive = settingsFilterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSettingsFilterTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 10,
                fontSize: '0.8125rem',
                fontWeight: isActive ? 700 : 600,
                backgroundColor: isActive ? '#E91E63' : 'transparent',
                color: isActive ? '#FFFFFF' : textSecondary,
                border: isActive ? '1px solid #E91E63' : `1px solid transparent`,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
                flexShrink: 0,
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. Balanced Production Layout Matrix */}
      {/* CASE A: ALL SETTINGS (Full 2-Column Responsive Layout) */}
      {settingsFilterTab === 'ALL' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
            gap: 24,
            alignItems: 'start',
            width: '100%',
          }}
        >
          {/* LEFT COLUMN: Main Preferences Suites */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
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
          </div>

          {/* RIGHT COLUMN: Membership, VIP Concierge & Quick Tools */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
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
          </div>
        </div>
      )}

      {/* CASE B: FOCUSED CATEGORY VIEWS (Harmoniously paired with matching side companion - ZERO BLANK SPACES) */}
      {settingsFilterTab === 'REGIONAL' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
            gap: 24,
            alignItems: 'start',
            width: '100%',
          }}
        >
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
        </div>
      )}

      {settingsFilterTab === 'ALERTS' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
            gap: 24,
            alignItems: 'start',
            width: '100%',
          }}
        >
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
      )}

      {settingsFilterTab === 'PRIVACY' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
            gap: 24,
            alignItems: 'start',
            width: '100%',
          }}
        >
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
      )}

      {settingsFilterTab === 'BILLING' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
            gap: 24,
            alignItems: 'start',
            width: '100%',
          }}
        >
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
        </div>
      )}

      {settingsFilterTab === 'MEMBERSHIP' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
            gap: 24,
            alignItems: 'start',
            width: '100%',
          }}
        >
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
      )}
    </div>
  );
};
