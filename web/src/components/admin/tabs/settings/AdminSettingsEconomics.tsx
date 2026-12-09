import React from 'react';
import { DollarSign, Percent, ShieldCheck } from 'lucide-react';

export interface AdminSettingsEconomicsProps {
  isDark: boolean;
  language: string;
  platformCommissionRate: number;
  setPlatformCommissionRate: (v: number) => void;
  customerBookingFee: number;
  setCustomerBookingFee: (v: number) => void;
  providerOnboardingDeposit: number;
  setProviderOnboardingDeposit: (v: number) => void;
  cancellationGracePeriod: number;
  setCancellationGracePeriod: (v: number) => void;
  cancellationPenalty: number;
  setCancellationPenalty: (v: number) => void;
}

export const AdminSettingsEconomics: React.FC<AdminSettingsEconomicsProps> = ({
  isDark,
  language,
  platformCommissionRate,
  setPlatformCommissionRate,
  customerBookingFee,
  setCustomerBookingFee,
  providerOnboardingDeposit,
  setProviderOnboardingDeposit,
  cancellationGracePeriod,
  setCancellationGracePeriod,
  cancellationPenalty,
  setCancellationPenalty,
}) => {
  return (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 20 }}>
                  {/* Platform Commission Rate */}
                  <div
                    className="sh-admin-card"
                    style={{
                      backgroundColor: isDark ? '#111827' : '#FFFFFF',
                      borderRadius: 14,
                      padding: 24,
                      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                      boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 16,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
                          color: '#E11D48',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Percent size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          {language === 'hi' ? 'प्लेटफ़ॉर्म कमीशन दर (Platform Take Rate)' : 'Platform Commission Take Rate'}
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          {language === 'hi' ? 'प्रत्येक पूर्ण बुकिंग से सर्विसहब द्वारा काटी जाने वाली प्रतिशत राशि' : 'Percentage deducted from completed visits for platform processing'}
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Current Commission:
                        </span>
                        <span
                          style={{
                            padding: '4px 12px',
                            borderRadius: 8,
                            backgroundColor: '#E11D48',
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '0.9rem',
                          }}
                        >
                          {platformCommissionRate}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="30"
                        step="1"
                        value={platformCommissionRate}
                        onChange={(e) => setPlatformCommissionRate(Number(e.target.value))}
                        style={{ width: '100%', accentColor: '#E11D48', cursor: 'pointer' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 6 }}>
                        <span>5% (Discount Fleet)</span>
                        <span>15% (Industry Standard)</span>
                        <span>30% (Premium Concierge)</span>
                      </div>
                    </div>

                    <div style={{ padding: '12px 14px', borderRadius: 10, backgroundColor: isDark ? 'rgba(16, 185, 129, 0.1)' : '#ECFDF5', border: '1px solid rgba(16, 185, 129, 0.25)', fontSize: '0.8rem', color: isDark ? '#34D399' : '#059669', lineHeight: 1.45 }}>
                      💡 <strong>Revenue Modeling Example:</strong> On a ₹1,000 doorstep service, ServiceHub retains <strong>₹{Math.round(1000 * (platformCommissionRate / 100))}</strong> and transfers <strong>₹{1000 - Math.round(1000 * (platformCommissionRate / 100))}</strong> directly to the specialist.
                    </div>
                  </div>

                  {/* Booking Protection Fee & Deposit */}
                  <div
                    className="sh-admin-card"
                    style={{
                      backgroundColor: isDark ? '#111827' : '#FFFFFF',
                      borderRadius: 14,
                      padding: 24,
                      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                      boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 18,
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
                        <ShieldCheck size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Customer Safety Fees & Deposits
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          Standard platform insurance, kit deposits, and cancellation parameters
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 6 }}>
                          Customer Tech & Safety Fee (₹)
                        </label>
                        <input
                          type="number"
                          value={customerBookingFee}
                          onChange={(e) => setCustomerBookingFee(Number(e.target.value))}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 10,
                            border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                            background: isDark ? '#0F172A' : '#FFFFFF',
                            color: isDark ? '#F8FAFC' : '#1E293B',
                            fontSize: '0.875rem',
                            fontWeight: 700,
                            outline: 'none',
                            boxSizing: 'border-box',
                          }}
                        />
                        <span style={{ fontSize: '0.7rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4, display: 'block' }}>
                          Added per invoice for doorstep insurance
                        </span>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 6 }}>
                          Specialist Onboarding Deposit (₹)
                        </label>
                        <input
                          type="number"
                          value={providerOnboardingDeposit}
                          onChange={(e) => setProviderOnboardingDeposit(Number(e.target.value))}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 10,
                            border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                            background: isDark ? '#0F172A' : '#FFFFFF',
                            color: isDark ? '#F8FAFC' : '#1E293B',
                            fontSize: '0.875rem',
                            fontWeight: 700,
                            outline: 'none',
                            boxSizing: 'border-box',
                          }}
                        />
                        <span style={{ fontSize: '0.7rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4, display: 'block' }}>
                          Refundable tool kit security deposit
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 6 }}>
                          Cancellation Grace Window
                        </label>
                        <select
                          value={cancellationGracePeriod}
                          onChange={(e) => setCancellationGracePeriod(Number(e.target.value))}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            borderRadius: 10,
                            border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                            background: isDark ? '#0F172A' : '#FFFFFF',
                            color: isDark ? '#F8FAFC' : '#1E293B',
                            fontSize: '0.85rem',
                            outline: 'none',
                            boxSizing: 'border-box',
                          }}
                        >
                          <option value={15}>15 Minutes</option>
                          <option value={30}>30 Minutes (Recommended)</option>
                          <option value={60}>60 Minutes (1 Hour)</option>
                          <option value={120}>2 Hours</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 6 }}>
                          Late Cancellation Penalty (₹)
                        </label>
                        <input
                          type="number"
                          value={cancellationPenalty}
                          onChange={(e) => setCancellationPenalty(Number(e.target.value))}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 10,
                            border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                            background: isDark ? '#0F172A' : '#FFFFFF',
                            color: isDark ? '#F8FAFC' : '#1E293B',
                            fontSize: '0.875rem',
                            fontWeight: 700,
                            outline: 'none',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
  );
};
