import React from 'react';
import { Filter, CreditCard, CheckCircle } from 'lucide-react';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';

export type ProviderTimeframeType = 'TODAY' | '1_WEEK' | '1_MONTH' | '1_YEAR' | 'ALL';

export interface ProviderEarningsTabProps {
  isDark: boolean;
  language: string;
  providerTimeframe: ProviderTimeframeType;
  setProviderTimeframe: (tf: ProviderTimeframeType) => void;
  filteredTransactions: any[];
  netProviderEarnings: number;
  completedBookings: any[];
}

export const ProviderEarningsTab: React.FC<ProviderEarningsTabProps> = ({
  isDark,
  language,
  providerTimeframe,
  setProviderTimeframe,
  filteredTransactions,
  netProviderEarnings,
  completedBookings,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const totalGrossEarnings = Math.round((netProviderEarnings / 0.9) || netProviderEarnings);
  const platformCommissionFee = Math.round(totalGrossEarnings * 0.1);
  const providerTransactions = filteredTransactions;

  return (
          
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Timeframe Filter Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  padding: '12px 20px',
                  border: `1px solid ${borderColor}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Filter size={16} color={textSecondary} />
                  <span style={{ fontSize: '0.84rem', fontWeight: 700, color: textPrimary }}>
                    Earnings Period:
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[
                    { id: 'TODAY', label: 'Today' },
                    { id: '1_WEEK', label: '1 Week' },
                    { id: '1_MONTH', label: '1 Month' },
                    { id: '1_YEAR', label: '1 Year' },
                    { id: 'ALL', label: 'All Time' },
                  ].map((tf) => (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => setProviderTimeframe(tf.id as ProviderTimeframeType)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 20,
                        border: 'none',
                        backgroundColor: providerTimeframe === tf.id ? '#E11D48' : (isDark ? '#1E293B' : '#F1F5F9'),
                        color: providerTimeframe === tf.id ? '#FFFFFF' : textSecondary,
                        fontSize: '0.8125rem',
                        fontWeight: providerTimeframe === tf.id ? 700 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Financial Summary Cards */}
              <div className="sh-dashboard-metrics-grid">
                <div
                  style={{
                    backgroundColor: cardBg,
                    borderRadius: 20,
                    border: `1px solid ${borderColor}`,
                    padding: 24,
                    boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase' }}>
                    Total Gross Booked
                  </span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: textPrimary, marginTop: 8 }}>
                    ₹{totalGrossEarnings.toLocaleString()}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4, display: 'block' }}>
                    100% Client-billed amount before platform fees
                  </span>
                </div>

                <div
                  style={{
                    backgroundColor: cardBg,
                    borderRadius: 20,
                    border: `1px solid ${borderColor}`,
                    padding: 24,
                    boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase' }}>
                    Platform Commission (10%)
                  </span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#E11D48', marginTop: 8 }}>
                    -₹{platformCommissionFee.toLocaleString()}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4, display: 'block' }}>
                    Covers insurance, payment gateway & customer lead gen
                  </span>
                </div>

                <div
                  style={{
                    backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                    borderRadius: 20,
                    border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
                    padding: 24,
                    boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#34D399' : '#047857', textTransform: 'uppercase' }}>
                    Net Partner Take-Home (90%)
                  </span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10B981', marginTop: 8 }}>
                    ₹{netProviderEarnings.toLocaleString()}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: isDark ? '#6EE7B7' : '#065F46', marginTop: 4, display: 'block' }}>
                    Deposited directly to your verified HDFC bank account
                  </span>
                </div>
              </div>

              {/* Bank Account & Payout Details */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 20,
                  border: `1px solid ${borderColor}`,
                  padding: 24,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      backgroundColor: isDark ? 'rgba(37, 99, 235, 0.2)' : '#EFF6FF',
                      color: '#3B82F6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CreditCard size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: textPrimary }}>
                      Registered Payout Account: HDFC Bank Ltd
                    </h3>
                    <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: '4px 0 0 0' }}>
                      A/C: •••• •••• 9281 • IFSC: HDFC0001824 • UPI: vikram.patel@hdfcbank
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#DCFCE7',
                    color: '#10B981',
                    padding: '6px 14px',
                    borderRadius: 20,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <CheckCircle size={14} />
                  <span>Instant T+1 Settlement Active</span>
                </div>
              </div>

              {/* Settlement History Table */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 20,
                  border: `1px solid ${borderColor}`,
                  overflow: 'hidden',
                  boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                }}
              >
                <div style={{ padding: '18px 24px', borderBottom: `1px solid ${borderColor}` }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: textPrimary }}>
                    Recent Payout Dispatches
                  </h3>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                    <thead>
                      <tr style={{ backgroundColor: subtleBg, borderBottom: `1px solid ${borderColor}`, color: textSecondary }}>
                        <th style={{ padding: '12px 24px', fontWeight: 700 }}>Settlement ID</th>
                        <th style={{ padding: '12px 24px', fontWeight: 700 }}>Booking Ref</th>
                        <th style={{ padding: '12px 24px', fontWeight: 700 }}>Gross Amount</th>
                        <th style={{ padding: '12px 24px', fontWeight: 700 }}>Platform Fee</th>
                        <th style={{ padding: '12px 24px', fontWeight: 700 }}>Net Dispatched</th>
                        <th style={{ padding: '12px 24px', fontWeight: 700 }}>Status</th>
                        <th style={{ padding: '12px 24px', fontWeight: 700, textAlign: 'right' }}>Voucher / Export</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(providerTransactions.length > 0 ? providerTransactions : [
                        { id: 'SET-99120', transactionId: 'TXN-PRV-89412', bookingNumber: 'BK-2026-89412', customerName: 'Alex Morgan', serviceName: 'Premium Haircut & Beard Sculpting', amount: 799, platformFee: 120, netPayout: 679, status: 'CAPTURED', createdAt: '2026-09-23T08:00:00.000Z' },
                        { id: 'SET-99121', transactionId: 'TXN-PRV-78210', bookingNumber: 'BK-2026-78210', customerName: 'Alex Johnson', serviceName: 'Deep Home Sanitization', amount: 1499, platformFee: 225, netPayout: 1274, status: 'CAPTURED', createdAt: '2026-09-20T10:00:00.000Z' },
                      ]).map((row: any, idx: number) => {
                        const txnBooking = {
                          _id: row.transactionId || row.id,
                          totalAmount: row.amount || row.gross || 799,
                          serviceId: { title: row.serviceName || 'Doorstep Service' },
                          customerId: {
                            firstName: row.customerName?.split(' ')[0] || 'Client',
                            lastName: row.customerName?.split(' ')[1] || '',
                          },
                          createdAt: row.createdAt || new Date().toISOString(),
                        };

                        return (
                          <tr key={row.id || idx} style={{ borderBottom: `1px solid ${borderColor}` }}>
                            <td style={{ padding: '14px 24px' }}>
                              <InvoiceDownloadMenu
                                variant="transaction-id"
                                booking={txnBooking}
                                isDark={isDark}
                              />
                            </td>
                            <td style={{ padding: '14px 24px', color: textSecondary }}>
                              <div style={{ fontWeight: 600, color: textPrimary }}>{row.bookingNumber || row.bk}</div>
                              <div style={{ fontSize: '0.75rem', color: textSecondary }}>{row.serviceName} • {row.customerName}</div>
                            </td>
                            <td style={{ padding: '14px 24px', fontWeight: 600, color: textPrimary }}>₹{row.amount || row.gross}</td>
                            <td style={{ padding: '14px 24px', color: '#E11D48' }}>-₹{row.platformFee || row.fee}</td>
                            <td style={{ padding: '14px 24px', fontWeight: 800, color: '#10B981' }}>₹{row.netPayout || row.net}</td>
                            <td style={{ padding: '14px 24px' }}>
                              <span style={{ backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#DCFCE7', color: '#10B981', padding: '3px 8px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 700 }}>
                                {row.status || 'CAPTURED'}
                              </span>
                            </td>
                            <td style={{ padding: '14px 24px', textAlign: 'right' }}>
                              <InvoiceDownloadMenu
                                variant="button"
                                booking={txnBooking}
                                isDark={isDark}
                                buttonLabel="Payout Slip"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
  );
};

export default ProviderEarningsTab;
