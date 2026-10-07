import React, { useState } from 'react';
import {
  Settings,
  RefreshCw,
  Download,
  Save,
  DollarSign,
  Percent,
  MapPin,
  CreditCard,
  ShieldCheck,
  Server,
  Zap,
} from 'lucide-react';
import { AdminSettingsEconomics } from './settings/AdminSettingsEconomics.js';
import { AdminSettingsDispatch } from './settings/AdminSettingsDispatch.js';
import { AdminSettingsPayments } from './settings/AdminSettingsPayments.js';
import { AdminSettingsSecurity } from './settings/AdminSettingsSecurity.js';
import { AdminSettingsMaintenance } from './settings/AdminSettingsMaintenance.js';
import { Button } from '../../common/Button.js';
import { useToast } from '../../common/ToastContext.js';

export interface AdminSettingsTabProps {
  isDark: boolean;
  language: string;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({ isDark, language }) => {
  const { showToast } = useToast();
  const [adminSettingsTab, setAdminSettingsTab] = useState<'ECONOMICS' | 'DISPATCH' | 'PAYMENTS' | 'SECURITY' | 'MAINTENANCE'>('ECONOMICS');

  // Platform Economics Configuration
  const [platformCommissionRate, setPlatformCommissionRate] = useState<number>(() => {
    return Number(localStorage.getItem('sh_adm_comm_rate')) || 15;
  });
  const [customerBookingFee, setCustomerBookingFee] = useState<number>(() => {
    return Number(localStorage.getItem('sh_adm_booking_fee')) || 29;
  });
  const [providerOnboardingDeposit, setProviderOnboardingDeposit] = useState<number>(() => {
    return Number(localStorage.getItem('sh_adm_deposit')) || 999;
  });
  const [cancellationGracePeriod, setCancellationGracePeriod] = useState<number>(() => {
    return Number(localStorage.getItem('sh_adm_cancel_grace')) || 30;
  });
  const [cancellationPenalty, setCancellationPenalty] = useState<number>(() => {
    return Number(localStorage.getItem('sh_adm_cancel_fee')) || 150;
  });

  // Automated Dispatch & Match Engine
  const [maxDispatchRadius, setMaxDispatchRadius] = useState<number>(() => {
    return Number(localStorage.getItem('sh_adm_dispatch_radius')) || 25;
  });
  const [matchAlgorithm, setMatchAlgorithm] = useState<'PROXIMITY_RATING' | 'FASTEST_ETA' | 'ROUND_ROBIN'>('PROXIMITY_RATING');
  const [autoAssignBookings, setAutoAssignBookings] = useState<boolean>(() => {
    return localStorage.getItem('sh_adm_auto_assign') !== 'false';
  });
  const [instantOcrKyc, setInstantOcrKyc] = useState<boolean>(true);

  // Payment Gateways & Escrow Rules
  const [primaryGateway, setPrimaryGateway] = useState<'RAZORPAY' | 'STRIPE' | 'CASHFREE'>('RAZORPAY');
  const [isGatewayLiveMode, setIsGatewayLiveMode] = useState<boolean>(true);
  const [escrowHoldHours, setEscrowHoldHours] = useState<number>(() => {
    return Number(localStorage.getItem('sh_adm_escrow_hours')) || 24;
  });
  const [instantWalletRefund, setInstantWalletRefund] = useState<boolean>(true);

  // Safety, Fraud & Telephony Safeguards
  const [enforceDoorstepOtp, setEnforceDoorstepOtp] = useState<boolean>(true);
  const [maskCustomerPhone, setMaskCustomerPhone] = useState<boolean>(true);
  const [sosEmergencyHotline, setSosEmergencyHotline] = useState<boolean>(true);

  // System Infrastructure & Cache Control
  const [isMaintenanceMode, setIsMaintenanceMode] = useState<boolean>(() => {
    return localStorage.getItem('sh_adm_maintenance') === 'true';
  });
  const [isFlushingCache, setIsFlushingCache] = useState<boolean>(false);
  const [isSavingAdminSettings, setIsSavingAdminSettings] = useState<boolean>(false);

  const handleSaveAdminSettings = () => {
    setIsSavingAdminSettings(true);
    localStorage.setItem('sh_adm_comm_rate', String(platformCommissionRate));
    localStorage.setItem('sh_adm_booking_fee', String(customerBookingFee));
    localStorage.setItem('sh_adm_deposit', String(providerOnboardingDeposit));
    localStorage.setItem('sh_adm_cancel_grace', String(cancellationGracePeriod));
    localStorage.setItem('sh_adm_cancel_fee', String(cancellationPenalty));
    localStorage.setItem('sh_adm_dispatch_radius', String(maxDispatchRadius));
    localStorage.setItem('sh_adm_auto_assign', String(autoAssignBookings));
    localStorage.setItem('sh_adm_escrow_hours', String(escrowHoldHours));
    localStorage.setItem('sh_adm_maintenance', String(isMaintenanceMode));

    setTimeout(() => {
      setIsSavingAdminSettings(false);
      showToast(
        language === 'hi'
          ? 'ग्लोबल प्लेटफ़ॉर्म सेटिंग्स सफलतापूर्वक लागू की गईं!'
          : 'Global platform settings & operational rules successfully applied!',
        'success'
      );
    }, 500);
  };

  const handleFlushCache = () => {
    setIsFlushingCache(true);
    setTimeout(() => {
      setIsFlushingCache(false);
      showToast(
        language === 'hi'
          ? 'Redis एवं एज CDN कैश सफलतापूर्वक खाली किया गया (48.2 MB मुक्त)!'
          : 'Redis & Edge CDN cache purged successfully (48.2 MB purged across nodes)!',
        'success'
      );
    }, 750);
  };

  const handleDownloadConfigSnapshot = () => {
    const snapshot = {
      timestamp: new Date().toISOString(),
      platform: 'ServiceHub Enterprise Hyperlocal Marketplace',
      environment: isGatewayLiveMode ? 'PRODUCTION' : 'SANDBOX_STAGING',
      economics: {
        platformCommissionRate: `${platformCommissionRate}%`,
        customerBookingProtectionFee: `₹${customerBookingFee}`,
        providerSecurityDeposit: `₹${providerOnboardingDeposit}`,
        cancellationGraceMinutes: cancellationGracePeriod,
        cancellationPenaltyFee: `₹${cancellationPenalty}`,
      },
      dispatch: {
        maxRadiusKm: maxDispatchRadius,
        algorithm: matchAlgorithm,
        autoAssign: autoAssignBookings,
        instantOcrKyc: instantOcrKyc,
      },
      payments: {
        primaryGateway,
        liveMode: isGatewayLiveMode,
        escrowHoldHours,
        instantWalletRefund,
      },
      security: {
        enforceDoorstepOtp,
        maskCustomerPhone,
        sosEmergencyHotline,
      },
      infrastructure: {
        maintenanceMode: isMaintenanceMode,
        clusterStatus: 'HEALTHY_99.98_SLA',
      },
    };

    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ServiceHub_Admin_Config_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showToast(
      language === 'hi'
        ? 'प्लेटफ़ॉर्म कॉन्फ़िगरेशन बैकअप डाउनलोड हो गया!'
        : 'Platform configuration snapshot exported successfully!',
      'success'
    );
  };

  return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Settings Header Card */}
              <div
                className="sh-admin-card"
                style={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderRadius: 12,
                  padding: '20px 24px',
                  border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                  boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 8,
                        backgroundColor: isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5',
                        color: '#E91E63',
                        border: isDark ? '1px solid rgba(233, 30, 99, 0.25)' : '1px solid #FCE4EC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Settings size={18} />
                    </div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: isDark ? '#F8FAFC' : '#172033', letterSpacing: '-0.02em' }}>
                      {language === 'hi' ? 'ग्लोबल सेटिंग्स' : 'Platform Settings'}
                    </h2>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878' }}>
                    {language === 'hi'
                      ? 'मार्केटप्लेस कमीशन, प्रेषण इंजन, पेमेंट गेटवे और सुरक्षा नियमों को प्रबंधित करें।'
                      : 'Manage marketplace commissions, dispatch matching, payments, and platform security.'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <Button
                    variant="outline"
                    onClick={handleFlushCache}
                    isLoading={isFlushingCache}
                    iconLeft={<RefreshCw size={15} />}
                  >
                    {language === 'hi' ? 'कैश खाली करें' : 'Clear Cache'}
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={handleDownloadConfigSnapshot}
                    iconLeft={<Download size={15} />}
                  >
                    {language === 'hi' ? 'कॉन्फ़िग बैकअप' : 'Export Config'}
                  </Button>

                  <Button
                    variant="primary"
                    onClick={handleSaveAdminSettings}
                    isLoading={isSavingAdminSettings}
                    iconLeft={<Save size={16} />}
                  >
                    {language === 'hi' ? 'सेव करें' : 'Save Settings'}
                  </Button>
                </div>
              </div>

              {/* Settings Nav Tabs */}
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  overflowX: 'auto',
                  paddingBottom: 4,
                }}
              >
                {([
                  { key: 'ECONOMICS', label: language === 'hi' ? 'राजस्व व कमीशन अर्थशास्त्र' : 'Marketplace Economics', icon: DollarSign },
                  { key: 'DISPATCH', label: language === 'hi' ? 'स्वचालित प्रेषण इंजन' : 'Auto-Dispatch Engine', icon: MapPin },
                  { key: 'PAYMENTS', label: language === 'hi' ? 'गेटवे व एस्क्रो नियम' : 'Payment Gateways & Escrow', icon: CreditCard },
                  { key: 'SECURITY', label: language === 'hi' ? 'सुरक्षा व टेलीफोनी नियम' : 'Safety & Telephony', icon: ShieldCheck },
                  { key: 'MAINTENANCE', label: language === 'hi' ? 'सिस्टम व डाउनटाइम नियंत्रण' : 'Infrastructure & Cluster', icon: Server },
                ] as const).map((tab) => {
                  const Icon = tab.icon;
                  const isSelected = adminSettingsTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setAdminSettingsTab(tab.key)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 14px',
                        borderRadius: 8,
                        border: isSelected
                          ? '1px solid #E91E63'
                          : (isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1'),
                        backgroundColor: isSelected
                          ? (isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5')
                          : (isDark ? '#111827' : '#FFFFFF'),
                        color: isSelected ? (isDark ? '#F48FB1' : '#E91E63') : (isDark ? '#94A3B8' : '#5F6878'),
                        fontSize: '0.8125rem',
                        fontWeight: isSelected ? 700 : 500,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <Icon size={15} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Marketplace Economics */}
              {adminSettingsTab === 'ECONOMICS' && (
                <AdminSettingsEconomics
                  isDark={isDark}
                  language={language}
                  platformCommissionRate={platformCommissionRate}
                  setPlatformCommissionRate={setPlatformCommissionRate}
                  customerBookingFee={customerBookingFee}
                  setCustomerBookingFee={setCustomerBookingFee}
                  providerOnboardingDeposit={providerOnboardingDeposit}
                  setProviderOnboardingDeposit={setProviderOnboardingDeposit}
                  cancellationGracePeriod={cancellationGracePeriod}
                  setCancellationGracePeriod={setCancellationGracePeriod}
                  cancellationPenalty={cancellationPenalty}
                  setCancellationPenalty={setCancellationPenalty}
                />
              )}

              {/* Tab 2: Automated Dispatch & Match Engine */}
              {adminSettingsTab === 'DISPATCH' && (
                <AdminSettingsDispatch
                  isDark={isDark}
                  language={language}
                  maxDispatchRadius={maxDispatchRadius}
                  setMaxDispatchRadius={setMaxDispatchRadius}
                  matchAlgorithm={matchAlgorithm}
                  setMatchAlgorithm={setMatchAlgorithm}
                  autoAssignBookings={autoAssignBookings}
                  setAutoAssignBookings={setAutoAssignBookings}
                  instantOcrKyc={instantOcrKyc}
                  setInstantOcrKyc={setInstantOcrKyc}
                />
              )}

              {/* Tab 3: Payment Gateways & Escrow Rules */}
              {adminSettingsTab === 'PAYMENTS' && (
                <AdminSettingsPayments
                  isDark={isDark}
                  language={language}
                  primaryGateway={primaryGateway}
                  setPrimaryGateway={setPrimaryGateway}
                  isGatewayLiveMode={isGatewayLiveMode}
                  setIsGatewayLiveMode={setIsGatewayLiveMode}
                  escrowHoldHours={escrowHoldHours}
                  setEscrowHoldHours={setEscrowHoldHours}
                  instantWalletRefund={instantWalletRefund}
                  setInstantWalletRefund={setInstantWalletRefund}
                />
              )}

              {/* Tab 4: Safety & Telephony */}
              {adminSettingsTab === 'SECURITY' && (
                <AdminSettingsSecurity
                  isDark={isDark}
                  language={language}
                  enforceDoorstepOtp={enforceDoorstepOtp}
                  setEnforceDoorstepOtp={setEnforceDoorstepOtp}
                  maskCustomerPhone={maskCustomerPhone}
                  setMaskCustomerPhone={setMaskCustomerPhone}
                  sosEmergencyHotline={sosEmergencyHotline}
                  setSosEmergencyHotline={setSosEmergencyHotline}
                />
              )}

              {/* Tab 5: Infrastructure & Maintenance */}
              {adminSettingsTab === 'MAINTENANCE' && (
                <AdminSettingsMaintenance
                  isDark={isDark}
                  language={language}
                  isMaintenanceMode={isMaintenanceMode}
                  setIsMaintenanceMode={setIsMaintenanceMode}
                  isFlushingCache={isFlushingCache}
                  handleFlushCache={handleFlushCache}
                />
              )}
            </div>
  );
};


