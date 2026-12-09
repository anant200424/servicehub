import React, { useMemo } from 'react';
import { Filter, CreditCard, CheckCircle } from 'lucide-react';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';
import { DataTable, ColumnDef } from '../../common/DataTable.js';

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

  const columns: ColumnDef<any>[] = useMemo(() => [
    {
      header: 'Settlement ID',
      render: (row) => {
        const txnBooking = {
          _id: row.transactionId || row.id,
          totalAmount: row.amount || row.totalAmount || row.gross || 799,
          serviceId: { title: row.serviceName || 'Doorstep Service' },
          customerId: {
            firstName: row.customerName?.split(' ')[0] || 'Client',
            lastName: row.customerName?.split(' ')[1] || '',
          },
          createdAt: row.createdAt || row.payoutDate || new Date().toISOString(),
        };
        return (
          <InvoiceDownloadMenu
            variant="transaction-id"
            booking={txnBooking}
            isDark={isDark}
          />
        );
      },
    },
    {
      header: 'Booking Ref',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600, color: textPrimary }}>{row.bookingNumber || row.bookingId || row.bk}</div>
          <div style={{ fontSize: '0.75rem', color: textSecondary }}>{row.serviceName} • {row.customerName}</div>
        </div>
      ),
    },
    {
      header: 'Gross Amount',
      render: (row) => <span style={{ fontWeight: 600, color: textPrimary }}>₹{(row.amount ?? row.totalAmount ?? row.gross ?? 0).toLocaleString()}</span>,
    },
    {
      header: 'Platform Fee',
      render: (row) => <span style={{ color: '#E11D48' }}>-₹{(row.platformFee ?? row.commissionDeducted ?? row.fee ?? 0).toLocaleString()}</span>,
    },
    {
      header: 'Net Dispatched',
      render: (row) => <span style={{ fontWeight: 800, color: '#10B981' }}>₹{(row.netPayout ?? row.providerPayout ?? row.net ?? 0).toLocaleString()}</span>,
    },
    {
      header: 'Status',
      render: (row) => (
        <span style={{ backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#DCFCE7', color: '#10B981', padding: '3px 8px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 700 }}>
          {row.status || 'CAPTURED'}
        </span>
      ),
    },
    {
      header: 'Voucher / Export',
      align: 'right',
      render: (row) => {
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
          <InvoiceDownloadMenu
            variant="button"
            booking={txnBooking}
            isDark={isDark}
            buttonLabel="Payout Slip"
          />
        );
      },
    },
  ], [isDark, textPrimary, textSecondary]);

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
            borderRadius: 14,
            border: `1px solid ${borderColor}`,
            padding: '20px 22px',
            boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.4)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
          }}
        >
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase' }}>
            Total Gross Booked
          </span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: textPrimary, marginTop: 6 }}>
            ₹{totalGrossEarnings.toLocaleString()}
          </div>
          <span style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4, display: 'block' }}>
            Client-billed amount before platform fees
          </span>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: 14,
            border: `1px solid ${borderColor}`,
            padding: '20px 22px',
            boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.4)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
          }}
        >
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase' }}>
            Platform Commission (10%)
          </span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#E11D48', marginTop: 6 }}>
            -₹{platformCommissionFee.toLocaleString()}
          </div>
          <span style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4, display: 'block' }}>
            Payment processing & platform support
          </span>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: 14,
            border: `1px solid ${borderColor}`,
            padding: '20px 22px',
            boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.4)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
          }}
        >
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>
            Net Partner Take-Home (90%)
          </span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#059669', marginTop: 6 }}>
            ₹{netProviderEarnings.toLocaleString()}
          </div>
          <span style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4, display: 'block' }}>
            Deposited directly to your verified bank account
          </span>
        </div>
      </div>

      {/* Bank Account & Payout Details */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 14,
          border: `1px solid ${borderColor}`,
          padding: '18px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.4)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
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

        <DataTable<any>
          columns={columns}
          data={providerTransactions}
          isDark={isDark}
          rowKey={(row: any, idx: number) => row.id || row.transactionId || String(idx)}
          emptyMessage="No payout dispatches recorded yet for this timeframe."
          cellPadding="14px 24px"
          headerPadding="12px 24px"
        />
      </div>
    </div>
  );
};

export default ProviderEarningsTab;
