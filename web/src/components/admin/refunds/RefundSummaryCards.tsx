import React from 'react';
import {
  RotateCcw,
  Clock,
  Search,
  CheckCircle,
  AlertOctagon,
  XCircle,
  TrendingDown,
  Activity,
} from 'lucide-react';
import { RefundSummaryData, formatRefundCurrency } from './refundTypes.js';

interface SummaryCardsProps {
  summary: RefundSummaryData | null;
  isDark: boolean;
  onFilterSelect?: (status: string) => void;
}

export const RefundSummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  isDark,
  onFilterSelect,
}) => {
  const cards = [
    {
      title: 'Pending Review',
      value: summary?.requested ?? 0,
      icon: Clock,
      color: '#F59E0B',
      bgLight: '#FFFBEB',
      bgDark: '#2B2109',
      subtext: 'Awaiting operator triage',
      status: 'REQUESTED',
    },
    {
      title: 'Under Review',
      value: summary?.underReview ?? 0,
      icon: Search,
      color: '#3B82F6',
      bgLight: '#EFF6FF',
      bgDark: '#0D1E3A',
      subtext: 'In active investigation',
      status: 'UNDER_REVIEW',
    },
    {
      title: 'Approved',
      value: summary?.approved ?? 0,
      icon: CheckCircle,
      color: '#8B5CF6',
      bgLight: '#F5F3FF',
      bgDark: '#1E1535',
      subtext: 'Ready for disbursement',
      status: 'APPROVED',
    },
    {
      title: 'Processing',
      value: summary?.processing ?? 0,
      icon: Activity,
      color: '#06B6D4',
      bgLight: '#ECFEFF',
      bgDark: '#082F38',
      subtext: 'Gateway disbursement in-flight',
      status: 'PROCESSING',
    },
    {
      title: 'Processed',
      value: summary?.processed ?? 0,
      icon: RotateCcw,
      color: '#10B981',
      bgLight: '#ECFDF5',
      bgDark: '#062618',
      subtext: 'Confirmed by gateway',
      status: 'PROCESSED',
    },
    {
      title: 'Gateway Failed',
      value: summary?.failed ?? 0,
      icon: AlertOctagon,
      color: '#EF4444',
      bgLight: '#FEF2F2',
      bgDark: '#351010',
      subtext: 'Requires retry or manual check',
      status: 'FAILED',
    },
    {
      title: 'Rejected',
      value: summary?.rejected ?? 0,
      icon: XCircle,
      color: '#64748B',
      bgLight: '#F8FAFC',
      bgDark: '#1E293B',
      subtext: 'Declined by operations',
      status: 'REJECTED',
    },
    {
      title: 'Total Disbursed',
      value: formatRefundCurrency(summary?.totalRefundedAmount ?? 0),
      icon: TrendingDown,
      color: '#059669',
      bgLight: '#F0FDF4',
      bgDark: '#052E16',
      subtext: 'Authoritative refunded value',
      status: 'ALL',
      isCurrency: true,
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: 12,
        width: '100%',
      }}
    >
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div
            key={i}
            className="sh-admin-card"
            onClick={() => onFilterSelect?.(c.status)}
            style={{
              backgroundColor: isDark ? '#111827' : '#FFFFFF',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: isDark ? '#94A3B8' : '#64748B',
                }}
              >
                {c.title}
              </span>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: isDark ? c.bgDark : c.bgLight,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={15} color={c.color} />
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <div
                style={{
                  fontSize: c.isCurrency ? '1.25rem' : '1.5rem',
                  fontWeight: 800,
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  letterSpacing: '-0.02em',
                }}
              >
                {c.value}
              </div>
              <div
                style={{
                  fontSize: '0.7rem',
                  color: isDark ? '#64748B' : '#94A3B8',
                  marginTop: 2,
                }}
              >
                {c.subtext}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
