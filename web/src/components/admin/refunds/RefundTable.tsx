import React from 'react';
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  AlertOctagon,
  XCircle,
  Activity,
  ArrowRight,
  Shield,
  CreditCard,
  Calendar,
} from 'lucide-react';
import {
  RefundRequest,
  RefundStatus,
  formatRefundCurrency,
  REFUND_REASON_LABELS,
} from './refundTypes.js';
import { EmptyState } from '../../common/EmptyState.js';

interface RefundTableProps {
  refunds: RefundRequest[];
  isLoading: boolean;
  isDark: boolean;
  onSelectRefund: (refund: RefundRequest) => void;
}

export const RefundTable: React.FC<RefundTableProps> = ({
  refunds,
  isLoading,
  isDark,
  onSelectRefund,
}) => {
  const getStatusBadge = (status: RefundStatus) => {
    switch (status) {
      case 'REQUESTED':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#2E220D' : '#FEF3C7',
              color: '#D97706',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Clock size={12} />
            REQUESTED
          </span>
        );
      case 'UNDER_REVIEW':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#0D1E3A' : '#EFF6FF',
              color: '#2563EB',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Shield size={12} />
            UNDER REVIEW
          </span>
        );
      case 'APPROVED':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#1E1535' : '#F5F3FF',
              color: '#7C3AED',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <CheckCircle size={12} />
            APPROVED
          </span>
        );
      case 'PROCESSING':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#082F38' : '#ECFEFF',
              color: '#0891B2',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Activity size={12} />
            PROCESSING
          </span>
        );
      case 'PROCESSED':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#062618' : '#ECFDF5',
              color: '#059669',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <RotateCcw size={12} />
            PROCESSED
          </span>
        );
      case 'FAILED':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#351010' : '#FEF2F2',
              color: '#DC2626',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <AlertOctagon size={12} />
            FAILED
          </span>
        );
      case 'REJECTED':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              color: isDark ? '#94A3B8' : '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <XCircle size={12} />
            REJECTED
          </span>
        );
      default:
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              color: '#64748B',
            }}
          >
            {status}
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div
        style={{
          backgroundColor: isDark ? '#162032' : '#FFFFFF',
          borderRadius: 12,
          padding: 24,
          border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{
                height: 48,
                backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                borderRadius: 8,
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (refunds.length === 0) {
    return (
      <div
        style={{
          backgroundColor: isDark ? '#162032' : '#FFFFFF',
          borderRadius: 12,
          padding: 32,
          border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
        }}
      >
        <EmptyState
          title="No refund requests found"
          description="There are currently no refund or dispute requests matching the selected filter criteria."
          icon={<RotateCcw size={36} color="#E11D48" />}
        />
      </div>
    );
  }

  const thStyle: React.CSSProperties = {
    padding: '12px 16px',
    fontSize: '0.72rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: isDark ? '#94A3B8' : '#64748B',
    borderBottom: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
    textAlign: 'left',
    whiteSpace: 'nowrap',
  };

  const tdStyle: React.CSSProperties = {
    padding: '14px 16px',
    fontSize: '0.8125rem',
    color: isDark ? '#F1F5F9' : '#1E293B',
    borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
    verticalAlign: 'middle',
  };

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        borderRadius: 12,
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        overflowX: 'auto',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ backgroundColor: isDark ? '#131B2A' : '#F8FAFC' }}>
            <th style={thStyle}>Refund Number</th>
            <th style={thStyle}>Customer</th>
            <th style={thStyle}>Booking / Payment</th>
            <th style={thStyle}>Reason</th>
            <th style={thStyle}>Requested / Approved</th>
            <th style={thStyle}>Status</th>
            <th style={thStyle}>Gateway Reference</th>
            <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {refunds.map((refund) => {
            const customerName = refund.customerId?.name || 'Customer';
            const customerEmail = refund.customerId?.email || '';
            const bookingNumber = refund.bookingId?.bookingNumber || 'N/A';
            const orderId = refund.paymentId?.orderId || 'N/A';
            const reasonLabel = REFUND_REASON_LABELS[refund.reason] || refund.reason;

            return (
              <tr
                key={refund._id}
                onClick={() => onSelectRefund(refund)}
                style={{
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDark
                    ? 'rgba(255,255,255,0.03)'
                    : '#F8FAFC';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                {/* Refund Number & Date */}
                <td style={tdStyle}>
                  <div style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                    {refund.refundNumber}
                  </div>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      color: isDark ? '#64748B' : '#94A3B8',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      marginTop: 2,
                    }}
                  >
                    <Calendar size={11} />
                    <span>{new Date(refund.createdAt).toLocaleDateString()}</span>
                  </div>
                </td>

                {/* Customer */}
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600 }}>{customerName}</div>
                  <div style={{ fontSize: '0.72rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                    {customerEmail}
                  </div>
                </td>

                {/* Booking & Payment */}
                <td style={tdStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.78rem' }}>
                    <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Bk:</span>
                    <span style={{ fontWeight: 600 }}>#{bookingNumber}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: '0.72rem',
                      color: isDark ? '#64748B' : '#94A3B8',
                      marginTop: 2,
                    }}
                  >
                    <CreditCard size={11} />
                    <span>{orderId}</span>
                  </div>
                </td>

                {/* Reason */}
                <td style={tdStyle}>
                  <div style={{ maxWidth: 180, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {reasonLabel}
                  </div>
                </td>

                {/* Requested / Approved Amounts */}
                <td style={tdStyle}>
                  <div style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                    {formatRefundCurrency(refund.requestedAmount, refund.currency)}
                  </div>
                  {refund.approvedAmount !== undefined && (
                    <div style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 600, marginTop: 2 }}>
                      Appr: {formatRefundCurrency(refund.approvedAmount, refund.currency)}
                    </div>
                  )}
                </td>

                {/* Status Badge */}
                <td style={tdStyle}>{getStatusBadge(refund.status)}</td>

                {/* Gateway Reference */}
                <td style={tdStyle}>
                  {refund.gatewayRefundId ? (
                    <div
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '0.72rem',
                        color: isDark ? '#94A3B8' : '#64748B',
                      }}
                    >
                      {refund.gatewayRefundId}
                    </div>
                  ) : refund.failureReason ? (
                    <span style={{ fontSize: '0.72rem', color: '#DC2626' }}>
                      Err: {refund.failureReason}
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.72rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                      Pending
                    </span>
                  )}
                </td>

                {/* Action */}
                <td style={{ ...tdStyle, textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectRefund(refund);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '6px 12px',
                      borderRadius: 6,
                      border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                      backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                      color: isDark ? '#F8FAFC' : '#0F172A',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <span>Manage</span>
                    <ArrowRight size={12} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
