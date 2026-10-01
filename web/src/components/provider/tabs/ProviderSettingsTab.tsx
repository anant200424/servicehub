import React from 'react';
import {
  Settings,
  Save,
  MapPin,
  Zap,
  DollarSign,
  Bell,
  Volume2,
  Globe,
  Sun,
  Moon,
  RefreshCw,
  Sliders,
} from 'lucide-react';
import { Button } from '../../common/Button.js';
import { useToast } from '../../common/ToastContext.js';
import { ProviderPayoutCard } from './ProviderPayoutCard.js';

export interface ProviderSettingsTabProps {
  isOnline?: boolean;
  handleToggleAvailability?: () => void;
  isUpdating?: boolean;
  isDark: boolean;
  language: string;
  setLanguage: (lang: any) => void;
  toggleTheme: () => void;
  providerSettingsCategory: 'ALL' | 'DUTY' | 'PAYOUT' | 'NOTIFICATIONS' | 'PREFERENCES' | 'SECURITY' | 'REGIONAL';
  setProviderSettingsCategory: (cat: 'ALL' | 'DUTY' | 'PAYOUT' | 'NOTIFICATIONS' | 'PREFERENCES' | 'SECURITY' | 'REGIONAL') => void;
  serviceRadiusKm: number;
  setServiceRadiusKm: (r: number) => void;
  minNoticeMinutes: number;
  setMinNoticeMinutes: (m: number) => void;
  surgeOptIn: boolean;
  setSurgeOptIn: (opt: boolean) => void;
  payoutFrequency: 'DAILY' | 'WEEKLY';
  setPayoutFrequency: (freq: 'DAILY' | 'WEEKLY') => void;
  providerUpiVpa: string;
  setProviderUpiVpa: (vpa: string) => void;
  isVpaVerified: boolean;
  setIsVpaVerified: (v: boolean) => void;
  accountHolderName: string;
  setAccountHolderName: (name: string) => void;
  bankIfscCode: string;
  setBankIfscCode: (code: string) => void;
  autoTdsDeduction: boolean;
  setAutoTdsDeduction: (auto: boolean) => void;
  alertSoundChime: boolean;
  setAlertSoundChime: (chime: boolean) => void;
  whatsappJobAlerts: boolean;
  setWhatsappJobAlerts: (alert: boolean) => void;
  smsUrgentBackup: boolean;
  setSmsUrgentBackup: (sms: boolean) => void;
  instantChatPush: boolean;
  setInstantChatPush: (push: boolean) => void;
  isSavingProviderSettings: boolean;
  handleSaveProviderSettings: () => Promise<void> | void;
  setIsProviderProfileModalOpen: (open: boolean) => void;
  logout: () => void;
  user: any;
}

export const ProviderSettingsTab: React.FC<ProviderSettingsTabProps> = ({
  isDark,
  language,
  setLanguage,
  toggleTheme,
  providerSettingsCategory,
  setProviderSettingsCategory,
  serviceRadiusKm,
  setServiceRadiusKm,
  minNoticeMinutes,
  setMinNoticeMinutes,
  surgeOptIn,
  setSurgeOptIn,
  payoutFrequency,
  setPayoutFrequency,
  providerUpiVpa,
  setProviderUpiVpa,
  isVpaVerified,
  setIsVpaVerified,
  accountHolderName,
  setAccountHolderName,
  bankIfscCode,
  setBankIfscCode,
  autoTdsDeduction,
  setAutoTdsDeduction,
  alertSoundChime,
  setAlertSoundChime,
  whatsappJobAlerts,
  setWhatsappJobAlerts,
  smsUrgentBackup,
  setSmsUrgentBackup,
  instantChatPush,
  setInstantChatPush,
  isSavingProviderSettings,
  handleSaveProviderSettings,
  setIsProviderProfileModalOpen,
  logout,
  user,
  isOnline = false,
  handleToggleAvailability,
  isUpdating = false,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const inputBg = isDark ? '#1E293B' : '#F8FAFC';
  const { showToast } = useToast();
  const toggleLanguage = () => setLanguage(language === 'hi' ? 'en' : 'hi');
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const handleTestAudioChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
        showToast(language === 'hi' ? 'ऑडियो अलर्ट घंटी बजी!' : 'Audio alert chime tested successfully!', 'info');
      }
    } catch {
      showToast('Sound chime notification alert enabled', 'info');
    }
  };

  return (
          
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Settings Header Banner */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 20,
                  padding: '24px 28px',
                  border: `1px solid ${borderColor}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFF1F2',
                        color: '#E11D48',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Settings size={20} />
                    </div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: textPrimary }}>
                      {language === 'hi' ? 'विशेषज्ञ संचालन व प्राथमिकता सेटिंग्स' : 'Specialist Operational & Payout Settings'}
                    </h2>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: textSecondary }}>
                    {language === 'hi'
                      ? 'कार्यक्षेत्र दायरा, आपातकालीन सर्ज बुकिंग, तत्काल दैनिक बैंक पेआउट और साउंड अलर्ट प्रबंधित करें।'
                      : 'Control your service coverage radius, express emergency surge jobs, instant daily UPI settlements, and arrival sound chimes.'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    type="button"
                    onClick={handleToggleAvailability}
                    disabled={isUpdating}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 16px',
                      borderRadius: 12,
                      border: isOnline ? '1px solid #10B981' : `1px solid ${borderColor}`,
                      backgroundColor: isOnline
                        ? (isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5')
                        : (isDark ? 'rgba(148, 163, 184, 0.1)' : '#F1F5F9'),
                      color: isOnline ? '#10B981' : textSecondary,
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        backgroundColor: isOnline ? '#10B981' : '#94A3B8',
                        boxShadow: isOnline ? '0 0 8px #10B981' : 'none',
                      }}
                    />
                    <span>{isOnline ? (language === 'hi' ? 'लाइव ऑन-ड्यूटी' : 'Live On-Duty') : (language === 'hi' ? 'ऑफ-ड्यूटी' : 'Off-Duty')}</span>
                  </button>

                  <Button
                    variant="primary"
                    onClick={handleSaveProviderSettings}
                    isLoading={isSavingProviderSettings}
                    iconLeft={<Save size={16} />}
                  >
                    {language === 'hi' ? 'सेटिंग्स सहेजें' : 'Save Changes'}
                  </Button>
                </div>
              </div>

              {/* Category Filter Pills */}
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  overflowX: 'auto',
                  paddingBottom: 4,
                }}
              >
                {[
                  { key: 'ALL', label: language === 'hi' ? 'सभी सेटिंग्स' : 'All Settings', icon: Sliders },
                  { key: 'DUTY', label: language === 'hi' ? 'कार्यक्षेत्र व सर्ज' : 'Radius & Surge Jobs', icon: MapPin },
                  { key: 'PAYOUT', label: language === 'hi' ? 'पेआउट व बैंक खाता' : 'Bank Payouts & Tax', icon: DollarSign },
                  { key: 'NOTIFICATIONS', label: language === 'hi' ? 'अलर्ट व घंटी' : 'Dispatch & Sound Alerts', icon: Bell },
                  { key: 'REGIONAL', label: language === 'hi' ? 'भाषा व थीम' : 'Regional & Theme', icon: Globe },
                ].map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = providerSettingsCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setProviderSettingsCategory(cat.key as any)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 16px',
                        borderRadius: 12,
                        border: isSelected
                          ? '1.5px solid #E11D48'
                          : `1px solid ${borderColor}`,
                        backgroundColor: isSelected
                          ? (isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2')
                          : cardBg,
                        color: isSelected ? '#E11D48' : textSecondary,
                        fontSize: '0.8125rem',
                        fontWeight: isSelected ? 800 : 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <Icon size={15} />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Grid of Settings Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 20 }}>
                {/* 1. Operating Radius & Surge Jobs */}
                {(providerSettingsCategory === 'ALL' || providerSettingsCategory === 'DUTY') && (
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 18,
                      padding: 24,
                      border: `1px solid ${borderColor}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 20,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                          color: '#10B981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <MapPin size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: textPrimary }}>
                          {language === 'hi' ? 'सेवा कवरेज दायरा व उपलब्धता' : 'Service Radius & Dispatch Velocity'}
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: textSecondary }}>
                          {language === 'hi' ? 'ग्राहक खोज और तत्काल बुकिंग के लिए दूरी निर्धारित करें' : 'Set your maximum travel boundary from your home base'}
                        </p>
                      </div>
                    </div>

                    {/* Coverage Radius Slider */}
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        backgroundColor: subtleBg,
                        border: `1px solid ${borderColor}`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                          {language === 'hi' ? 'अधिकतम यात्रा दायरा (किलोमीटर)' : 'Maximum Travel Radius'}
                        </span>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 8,
                            backgroundColor: '#10B981',
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '0.85rem',
                          }}
                        >
                          {serviceRadiusKm} km
                        </span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="35"
                        step="1"
                        value={serviceRadiusKm}
                        onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
                        style={{ width: '100%', accentColor: '#10B981', cursor: 'pointer' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: textSecondary, marginTop: 4 }}>
                        <span>5 km (Hyperlocal)</span>
                        <span>18 km (Standard Metro)</span>
                        <span>35 km (Max Citywide)</span>
                      </div>
                    </div>

                    {/* Minimum Notice Time */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, marginBottom: 6 }}>
                        {language === 'hi' ? 'न्यूनतम पूर्व सूचना समय (Minimum Lead Notice)' : 'Minimum Lead Notice Before Arrival'}
                      </label>
                      <select
                        value={minNoticeMinutes}
                        onChange={(e) => setMinNoticeMinutes(Number(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '11px 14px',
                          borderRadius: 10,
                          border: `1px solid ${borderColor}`,
                          background: inputBg,
                          color: textPrimary,
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          outline: 'none',
                        }}
                      >
                        <option value={15}>15 minutes (Instant On-Demand Arrival)</option>
                        <option value={30}>30 minutes (Standard Recommended)</option>
                        <option value={45}>45 minutes</option>
                        <option value={60}>60 minutes (1 Hour Lead Time)</option>
                        <option value={120}>120 minutes (2 Hours)</option>
                      </select>
                    </div>

                    {/* Express Emergency Surge Booking Opt-in */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '14px 16px',
                        borderRadius: 14,
                        backgroundColor: surgeOptIn
                          ? (isDark ? 'rgba(245, 158, 11, 0.12)' : '#FFFBEB')
                          : subtleBg,
                        border: surgeOptIn ? '1px solid rgba(245, 158, 11, 0.3)' : `1px solid ${borderColor}`,
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                          <Zap size={16} color="#F59E0B" />
                          <span style={{ fontSize: '0.875rem', fontWeight: 800, color: textPrimary }}>
                            {language === 'hi' ? 'आपातकालीन एक्सप्रेस सर्ज बुकिंग्स' : 'Express Surge Jobs Opt-In'}
                          </span>
                          <span
                            style={{
                              fontSize: '0.6875rem',
                              fontWeight: 800,
                              padding: '2px 7px',
                              borderRadius: 4,
                              backgroundColor: '#F59E0B',
                              color: '#FFFFFF',
                            }}
                          >
                            +20% SURGE PAY
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.78rem', color: textSecondary, lineHeight: 1.4 }}>
                          {language === 'hi'
                            ? 'उच्च मांग वाले तात्कालिक दौरों के लिए प्राथमिकता कॉल प्राप्त करें और 20% अतिरिक्त मानदेय पाएं।'
                            : 'Receive priority dispatch calls during peak demand hours. Customers pay an express premium released instantly to you.'}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={surgeOptIn}
                        onChange={(e) => setSurgeOptIn(e.target.checked)}
                        style={{ width: 20, height: 20, accentColor: '#F59E0B', cursor: 'pointer' }}
                      />
                    </div>
                  </div>
                )}

                {/* 2. Bank Settlement & Direct UPI Payouts */}
                <ProviderPayoutCard
                  isDark={isDark}
                  language={language}
                  providerSettingsCategory={providerSettingsCategory}
                  payoutFrequency={payoutFrequency}
                  setPayoutFrequency={setPayoutFrequency}
                  providerUpiVpa={providerUpiVpa}
                  setProviderUpiVpa={setProviderUpiVpa}
                  isVpaVerified={isVpaVerified}
                  setIsVpaVerified={setIsVpaVerified}
                  accountHolderName={accountHolderName}
                  setAccountHolderName={setAccountHolderName}
                  bankIfscCode={bankIfscCode}
                  setBankIfscCode={setBankIfscCode}
                  autoTdsDeduction={autoTdsDeduction}
                  setAutoTdsDeduction={setAutoTdsDeduction}
                />
                {(providerSettingsCategory === 'ALL' || providerSettingsCategory === 'NOTIFICATIONS') && (
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 18,
                      padding: 24,
                      border: `1px solid ${borderColor}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 20,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
                          color: '#F59E0B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Bell size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: textPrimary }}>
                          {language === 'hi' ? 'कार्य प्रेषण सूचनाएं एवं ऑडियो घंटी' : 'Dispatch Alerts & Audio Chimes'}
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: textSecondary }}>
                          {language === 'hi' ? 'नए कार्य आवंटन पर व्हाट्सएप, एसएमएस और ऑडियो अलर्ट' : 'Immediate real-time job notifications so you never miss a client visit'}
                        </p>
                      </div>
                    </div>

                    {/* Notification Channel Rows */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {/* WhatsApp Dispatch */}
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          borderRadius: 12,
                          backgroundColor: subtleBg,
                          border: `1px solid ${borderColor}`,
                          cursor: 'pointer',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                            {language === 'hi' ? 'व्हाट्सएप रियल-टाइम कार्य सूचना' : 'WhatsApp Real-Time Job Dispatch'}
                          </div>
                          <div style={{ fontSize: '0.73rem', color: textSecondary }}>
                            {language === 'hi' ? 'ग्राहक का पता, मैप लिंक और ओटीपी विवरण सीधे व्हाट्सएप पर पाएं' : 'Includes doorstep GPS navigation link and booking requirements'}
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={whatsappJobAlerts}
                          onChange={(e) => setWhatsappJobAlerts(e.target.checked)}
                          style={{ width: 18, height: 18, accentColor: '#10B981', cursor: 'pointer' }}
                        />
                      </label>

                      {/* SMS Emergency Fallback */}
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          borderRadius: 12,
                          backgroundColor: subtleBg,
                          border: `1px solid ${borderColor}`,
                          cursor: 'pointer',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                            {language === 'hi' ? 'एसएमएस तत्काल बैकअप अलर्ट' : 'SMS Booking Alert Fallback'}
                          </div>
                          <div style={{ fontSize: '0.73rem', color: textSecondary }}>
                            {language === 'hi' ? 'कम इंटरनेट कनेक्टिविटी होने पर भी एसएमएस द्वारा तत्काल सूचना' : 'Guarantees delivery during weak mobile data connectivity'}
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={smsUrgentBackup}
                          onChange={(e) => setSmsUrgentBackup(e.target.checked)}
                          style={{ width: 18, height: 18, accentColor: '#E11D48', cursor: 'pointer' }}
                        />
                      </label>

                      {/* Sound Chimes with Live Test Button */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          borderRadius: 12,
                          backgroundColor: alertSoundChime ? (isDark ? 'rgba(225, 29, 72, 0.1)' : '#FFF1F2') : subtleBg,
                          border: alertSoundChime ? '1px solid rgba(225, 29, 72, 0.3)' : `1px solid ${borderColor}`,
                        }}
                      >
                        <div style={{ flex: 1, paddingRight: 10 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Volume2 size={16} color="#E11D48" />
                            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                              {language === 'hi' ? 'उच्च आवृत्ति ऑडियो घंटी (Sound Chime)' : 'High-Priority Dispatch Audio Chime'}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.73rem', color: textSecondary, marginTop: 2 }}>
                            {language === 'hi' ? 'नया ऑर्डर आने पर तुरंत श्रव्य बीप और ध्वनि संकेत' : 'Distinct acoustic synthesizer ringtone for doorstep requests'}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <button
                            type="button"
                            onClick={handleTestAudioChime}
                            style={{
                              padding: '5px 10px',
                              borderRadius: 8,
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              backgroundColor: isDark ? '#334155' : '#E2E8F0',
                              color: textPrimary,
                              border: 'none',
                              cursor: 'pointer',
                            }}
                          >
                            ▶ {language === 'hi' ? 'टेस्ट करें' : 'Test Sound'}
                          </button>
                          <input
                            type="checkbox"
                            checked={alertSoundChime}
                            onChange={(e) => setAlertSoundChime(e.target.checked)}
                            style={{ width: 18, height: 18, accentColor: '#E11D48', cursor: 'pointer' }}
                          />
                        </div>
                      </div>

                      {/* In-App Client Chat Push */}
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          borderRadius: 12,
                          backgroundColor: subtleBg,
                          border: `1px solid ${borderColor}`,
                          cursor: 'pointer',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                            {language === 'hi' ? 'क्लाइंट चैट संदेश पुश' : 'In-App Client Chat Push'}
                          </div>
                          <div style={{ fontSize: '0.73rem', color: textSecondary }}>
                            {language === 'hi' ? 'गेट कोड और लैंडमार्क संदेशों के लिए त्वरित पॉपअप' : 'Instant popups for gate entry codes and arrival instructions'}
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={instantChatPush}
                          onChange={(e) => setInstantChatPush(e.target.checked)}
                          style={{ width: 18, height: 18, accentColor: '#10B981', cursor: 'pointer' }}
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* 4. Regional & Display Settings */}
                {(providerSettingsCategory === 'ALL' || providerSettingsCategory === 'REGIONAL') && (
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 18,
                      padding: 24,
                      border: `1px solid ${borderColor}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 20,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          backgroundColor: isDark ? 'rgba(139, 92, 246, 0.15)' : '#F5F3FF',
                          color: '#8B5CF6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Globe size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: textPrimary }}>
                          {language === 'hi' ? 'क्षेत्रीय भाषा एवं इंटरफ़ेस थीम' : 'Regional Language & Theme'}
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: textSecondary }}>
                          {language === 'hi' ? 'अपनी सुविधानुसार हिंदी या अंग्रेजी भाषा और डार्क मोड चुनें' : 'Customize specialist dashboard display and locale preferences'}
                        </p>
                      </div>
                    </div>

                    {/* Language Switch Card */}
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        backgroundColor: subtleBg,
                        border: `1px solid ${borderColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                          {language === 'hi' ? 'डैशबोर्ड भाषा (Language)' : 'Dashboard Working Language'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: textSecondary }}>
                          {language === 'hi' ? 'वर्तमान भाषा: हिन्दी (India)' : 'Current: English (Global / India)'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={toggleLanguage}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 14px',
                          borderRadius: 10,
                          border: `1px solid ${borderColor}`,
                          backgroundColor: cardBg,
                          color: '#E11D48',
                          fontWeight: 700,
                          fontSize: '0.8125rem',
                          cursor: 'pointer',
                        }}
                      >
                        <Globe size={15} />
                        <span>{language === 'hi' ? 'Switch to English' : 'हिन्दी में बदलें'}</span>
                      </button>
                    </div>

                    {/* Theme Mode Toggle Card */}
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        backgroundColor: subtleBg,
                        border: `1px solid ${borderColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                          {language === 'hi' ? 'विज़ुअल थीम (Theme Mode)' : 'Appearance Theme'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: textSecondary }}>
                          {isDark ? 'Dark Mode (OLED Slate)' : 'Light Mode (Crisp White)'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={toggleTheme}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 14px',
                          borderRadius: 10,
                          border: `1px solid ${borderColor}`,
                          backgroundColor: cardBg,
                          color: textPrimary,
                          fontWeight: 700,
                          fontSize: '0.8125rem',
                          cursor: 'pointer',
                        }}
                      >
                        {isDark ? <Sun size={15} color="#F59E0B" /> : <Moon size={15} color="#8B5CF6" />}
                        <span>{isDark ? 'Switch to Light' : 'Switch to Dark'}</span>
                      </button>
                    </div>

                    {/* Quick reset button */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
                      <Button
                        variant="ghost"
                        size="sm"
                        iconLeft={<RefreshCw size={14} />}
                        onClick={() => {
                          setServiceRadiusKm(18);
                          setMinNoticeMinutes(30);
                          setSurgeOptIn(true);
                          setPayoutFrequency('DAILY');
                          setAlertSoundChime(true);
                          setWhatsappJobAlerts(true);
                          setSmsUrgentBackup(true);
                          showToast(language === 'hi' ? 'मानक डिफ़ॉल्ट सेटिंग्स बहाल की गईं' : 'Reset to recommended fleet defaults', 'info');
                        }}
                      >
                        {language === 'hi' ? 'डिफ़ॉल्ट सेटिंग्स रीसेट करें' : 'Reset to Fleet Defaults'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
  );
};

export default ProviderSettingsTab;
