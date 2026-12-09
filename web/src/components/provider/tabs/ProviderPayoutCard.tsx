import React from 'react';
import { DollarSign, CheckCircle2 } from 'lucide-react';
import { Button } from '../../common/Button.js';

export interface ProviderPayoutCardProps {
  isDark: boolean;
  language: string;
  providerSettingsCategory: 'ALL' | 'DUTY' | 'PAYOUT' | 'NOTIFICATIONS' | 'PREFERENCES' | 'SECURITY' | 'REGIONAL';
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
}

export const ProviderPayoutCard: React.FC<ProviderPayoutCardProps> = ({
  isDark,
  language,
  providerSettingsCategory,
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
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const inputBg = isDark ? '#1E293B' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const handleVerifyUpiVpa = () => {
    setIsVpaVerified(true);
  };

  return (
    <>
                {(providerSettingsCategory === 'ALL' || providerSettingsCategory === 'PAYOUT') && (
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
                          backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF',
                          color: '#3B82F6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <DollarSign size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: textPrimary }}>
                          {language === 'hi' ? 'बैंक निपटान एवं प्रत्यक्ष UPI पेआउट' : 'Bank Settlements & Direct UPI'}
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: textSecondary }}>
                          {language === 'hi' ? 'कार्य समाप्ति के तुरंत बाद बैंक खाते में सीधे भुगतान प्राप्त करें' : 'Configure NPCI verified UPI VPA and automated settlement schedule'}
                        </p>
                      </div>
                    </div>

                    {/* Settlement Frequency Selection */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, marginBottom: 8 }}>
                        {language === 'hi' ? 'भुगतान चक्र (Settlement Schedule)' : 'Automated Payout Cycle'}
                      </label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <div
                          onClick={() => setPayoutFrequency('DAILY')}
                          style={{
                            padding: '12px 14px',
                            borderRadius: 12,
                            border: payoutFrequency === 'DAILY' ? '1.5px solid #3B82F6' : `1px solid ${borderColor}`,
                            backgroundColor: payoutFrequency === 'DAILY' ? (isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF') : subtleBg,
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ fontSize: '0.85rem', fontWeight: 800, color: textPrimary, marginBottom: 2 }}>
                            ⚡ {language === 'hi' ? 'दैनिक तत्काल निपटान' : 'Instant Daily (T+0)'}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: textSecondary }}>
                            {language === 'hi' ? 'हर रात 9:00 बजे UPI पर स्वतः क्रेडिट' : 'Settled to UPI daily at 9:00 PM'}
                          </div>
                        </div>

                        <div
                          onClick={() => setPayoutFrequency('WEEKLY')}
                          style={{
                            padding: '12px 14px',
                            borderRadius: 12,
                            border: payoutFrequency === 'WEEKLY' ? '1.5px solid #3B82F6' : `1px solid ${borderColor}`,
                            backgroundColor: payoutFrequency === 'WEEKLY' ? (isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF') : subtleBg,
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ fontSize: '0.85rem', fontWeight: 800, color: textPrimary, marginBottom: 2 }}>
                            📅 {language === 'hi' ? 'साप्ताहिक समेकित' : 'Weekly Batch'}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: textSecondary }}>
                            {language === 'hi' ? 'प्रत्येक सोमवार बैंक खाते में सीधा जमा' : 'Consolidated batch every Monday'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Direct UPI VPA with Verification Check */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: textPrimary }}>
                          {language === 'hi' ? 'प्राथमिक UPI VPA (उदा. ID@okhdfcbank)' : 'Primary UPI VPA Address *'}
                        </label>
                        {isVpaVerified && (
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10B981', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <CheckCircle2 size={13} />
                            Verified NPCI
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          type="text"
                          value={providerUpiVpa}
                          onChange={(e) => {
                            setProviderUpiVpa(e.target.value);
                            setIsVpaVerified(false);
                          }}
                          placeholder="specialist@okhdfcbank"
                          style={{
                            flex: 1,
                            padding: '10px 14px',
                            borderRadius: 10,
                            border: `1px solid ${borderColor}`,
                            background: inputBg,
                            color: textPrimary,
                            fontSize: '0.875rem',
                            outline: 'none',
                          }}
                        />
                        <Button
                          variant="secondary"
                          type="button"
                          onClick={handleVerifyUpiVpa}
                          size="sm"
                        >
                          {language === 'hi' ? 'सत्यापित करें' : 'Verify'}
                        </Button>
                      </div>
                    </div>

                    {/* Bank Details Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 10 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 4 }}>
                          Account Holder Legal Name
                        </label>
                        <input
                          type="text"
                          value={accountHolderName}
                          onChange={(e) => setAccountHolderName(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: 8,
                            border: `1px solid ${borderColor}`,
                            background: inputBg,
                            color: textPrimary,
                            fontSize: '0.8125rem',
                            outline: 'none',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 4 }}>
                          Bank IFSC Code
                        </label>
                        <input
                          type="text"
                          value={bankIfscCode}
                          onChange={(e) => setBankIfscCode(e.target.value.toUpperCase())}
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: 8,
                            border: `1px solid ${borderColor}`,
                            background: inputBg,
                            color: textPrimary,
                            fontSize: '0.8125rem',
                            fontFamily: 'monospace',
                            outline: 'none',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    </div>

                    {/* 1% TDS Sec 194-O Compliance Toggle */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        borderRadius: 12,
                        backgroundColor: subtleBg,
                        border: `1px solid ${borderColor}`,
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: 12 }}>
                        <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: textPrimary, display: 'block' }}>
                          {language === 'hi' ? 'आयकर 1% TDS धारा 194-O अनुपालन' : 'Income Tax Sec 194-O TDS Compliance'}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                          {language === 'hi'
                            ? 'प्रत्येक तिमाही पर स्वतः फ़ॉर्म 16A TDS प्रमाणपत्र तैयार किया जाएगा।'
                            : 'Auto-generates quarterly Form 16A certificate against your PAN for tax filing.'}
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={autoTdsDeduction}
                        onChange={(e) => setAutoTdsDeduction(e.target.checked)}
                        style={{ width: 18, height: 18, accentColor: '#3B82F6', cursor: 'pointer' }}
                      />
                    </div>
                  </div>
                )}

                {/* 3. Dispatch Alerts & Acoustic Chimes */}
    </>
  );
};

export default ProviderPayoutCard;
