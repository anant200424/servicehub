import React from 'react';
import { CreditCard, DollarSign } from 'lucide-react';

export interface AdminSettingsPaymentsProps {
  isDark: boolean;
  language: string;
  primaryGateway: 'RAZORPAY' | 'STRIPE' | 'CASHFREE';
  setPrimaryGateway: (v: 'RAZORPAY' | 'STRIPE' | 'CASHFREE') => void;
  isGatewayLiveMode: boolean;
  setIsGatewayLiveMode: (v: boolean) => void;
  escrowHoldHours: number;
  setEscrowHoldHours: (v: number) => void;
  instantWalletRefund: boolean;
  setInstantWalletRefund: (v: boolean) => void;
}

export const AdminSettingsPayments: React.FC<AdminSettingsPaymentsProps> = ({
  isDark,
  language,
  primaryGateway,
  setPrimaryGateway,
  isGatewayLiveMode,
  setIsGatewayLiveMode,
  escrowHoldHours,
  setEscrowHoldHours,
  instantWalletRefund,
  setInstantWalletRefund,
}) => {
  return (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 20 }}>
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
                        <CreditCard size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Payment Processor Gateway
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          Primary merchant routing configuration and gateway environment
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {([
                        { id: 'RAZORPAY', name: 'Razorpay India', subtitle: 'UPI Autopay, RuPay, Visa/Mastercard & NetBanking (Recommended for India)' },
                        { id: 'STRIPE', name: 'Stripe Global', subtitle: 'Cross-border card processing & international clients' },
                        { id: 'CASHFREE', name: 'Cashfree Payments', subtitle: 'Secondary instant payouts & batch settlement gateway' },
                      ] as const).map((gw) => (
                        <div
                          key={gw.id}
                          onClick={() => setPrimaryGateway(gw.id)}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 12,
                            border: primaryGateway === gw.id ? '1.5px solid #3B82F6' : (isDark ? '1px solid #1E293B' : '1px solid #E2E8F0'),
                            backgroundColor: primaryGateway === gw.id ? (isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF') : (isDark ? '#0F172A' : '#F8FAFC'),
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                              {gw.name}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 2 }}>
                              {gw.subtitle}
                            </div>
                          </div>
                          <input
                            type="radio"
                            name="primaryGateway"
                            checked={primaryGateway === gw.id}
                            onChange={() => setPrimaryGateway(gw.id)}
                            style={{ accentColor: '#3B82F6', cursor: 'pointer' }}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Live Production vs Sandbox Staging */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        borderRadius: 12,
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Gateway Environment Mode
                        </div>
                        <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          Current: {isGatewayLiveMode ? 'Production Live Webhooks' : 'Mock Sandbox Test Keys'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsGatewayLiveMode(!isGatewayLiveMode)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: isGatewayLiveMode ? '#10B981' : '#F59E0B',
                          color: '#FFFFFF',
                          fontWeight: 800,
                          fontSize: '0.78rem',
                          cursor: 'pointer',
                        }}
                      >
                        {isGatewayLiveMode ? 'LIVE PRODUCTION' : 'SANDBOX STAGING'}
                      </button>
                    </div>
                  </div>

                  {/* Escrow Hold & Auto Refund */}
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
                          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                          color: '#10B981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <DollarSign size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Escrow Holding & Wallet Refunds
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          Settlement safety release windows protecting customer funds
                        </p>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 6 }}>
                        Specialist Payout Escrow Hold Duration
                      </label>
                      <select
                        value={escrowHoldHours}
                        onChange={(e) => setEscrowHoldHours(Number(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: 10,
                          border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                          background: isDark ? '#0F172A' : '#FFFFFF',
                          color: isDark ? '#F8FAFC' : '#1E293B',
                          fontSize: '0.875rem',
                          outline: 'none',
                        }}
                      >
                        <option value={0}>Immediate upon 4-digit Doorstep OTP verification</option>
                        <option value={12}>12 Hours (Fast Resolution Window)</option>
                        <option value={24}>24 Hours Standard (Recommended for Quality Assurance)</option>
                        <option value={48}>48 Hours Extended (For High-Value Appliance Repairs)</option>
                      </select>
                      <span style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4, display: 'block' }}>
                        Allows clients to file workmanship disputes before funds are released to provider bank accounts.
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '14px 16px',
                        borderRadius: 12,
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: 16 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                          Instant 1-Click Wallet Refund
                        </div>
                        <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', lineHeight: 1.4, marginTop: 2 }}>
                          Instantly credits cancelled booking fees directly to client ServiceHub Wallet with 0 payment gateway turnaround delay.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={instantWalletRefund}
                        onChange={(e) => setInstantWalletRefund(e.target.checked)}
                        style={{ width: 20, height: 20, accentColor: '#10B981', cursor: 'pointer' }}
                      />
                    </div>
                  </div>
                </div>
  );
};
