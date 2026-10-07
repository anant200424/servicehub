import React from 'react';
import {
  DollarSign,
  Calendar,
  Users,
  Award,
  ArrowUpRight,
  Download,
} from 'lucide-react';

interface AnalyticsKpiCardsProps {
  isDark: boolean;
  timeframe: '7D' | '30D' | '90D' | '12M';
  setTimeframe: (tf: '7D' | '30D' | '90D' | '12M') => void;
  handleExport: () => void;
  onNavigateTab?: (tab: string) => void;
  totalGMV: number;
  totalBookingsCount: number;
  totalActiveClients: number;
  totalActiveVendors: number;
}

export const AnalyticsKpiCards: React.FC<AnalyticsKpiCardsProps> = ({
  isDark,
  timeframe,
  setTimeframe,
  handleExport,
  onNavigateTab,
  totalGMV,
  totalBookingsCount,
  totalActiveClients,
  totalActiveVendors,
}) => {
  return (
    <>
      {/* 1. Header Bar with Timeframe Filter & Export CTA */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          padding: '18px 22px',
          borderRadius: 14,
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
              Platform Analytics &amp; Revenue Intelligence
            </h2>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '2px 8px',
                borderRadius: 6,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.16)' : '#ECFDF5',
                color: '#059669',
                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
                fontSize: '0.6875rem',
                fontWeight: 700,
              }}
            >
              Updated
            </span>
          </div>
          <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
            Comprehensive performance analytics for Total Buy GMV, client retention, and specialist vendor fulfillment.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Timeframe Chips */}
          <div
            style={{
              display: 'flex',
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              borderRadius: 8,
              padding: 3,
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            }}
          >
            {(['7D', '30D', '90D', '12M'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: '0.78rem',
                  fontWeight: timeframe === tf ? 700 : 500,
                  backgroundColor: timeframe === tf ? (isDark ? '#E11D48' : '#FFFFFF') : 'transparent',
                  color: timeframe === tf ? (isDark ? '#FFFFFF' : '#0F172A') : (isDark ? '#94A3B8' : '#64748B'),
                  boxShadow: timeframe === tf ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Export Report CTA */}
          <button
            type="button"
            onClick={handleExport}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 14px',
              borderRadius: 8,
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#BE123C')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#E11D48')}
          >
            <Download size={14} />
            <span>Export Dossier</span>
          </button>
        </div>
      </div>

      {/* 2. Top Executive KPI Metric Cards (Interactive & Clickable) */}
      <div className="sh-admin-kpi-grid">
        {/* Metric 1: Total Buy / GMV */}
        <div
          className="sh-kpi-clickable-card"
          onClick={() => onNavigateTab && onNavigateTab('TRANSACTIONS')}
          title="Click to view Financial Transactions"
          style={{
            backgroundColor: isDark ? '#111827' : '#FFFFFF',
            borderRadius: 14,
            padding: '18px 20px',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Buy (GMV) Volume
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                color: isDark ? '#94A3B8' : '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <DollarSign size={16} strokeWidth={2.2} />
            </div>
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '8px 0 4px 0', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            ₹{totalGMV.toLocaleString('en-IN')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}>
            <span style={{ color: '#059669', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              <ArrowUpRight size={13} strokeWidth={2.5} /> +24.8%
            </span>
            <span style={{ color: isDark ? '#64748B' : '#94A3B8' }}>vs previous fiscal period</span>
          </div>
        </div>

        {/* Metric 2: Total Orders Fulfilled */}
        <div
          className="sh-kpi-clickable-card"
          onClick={() => onNavigateTab && onNavigateTab('BOOKINGS')}
          title="Click to view Bookings Register"
          style={{
            backgroundColor: isDark ? '#111827' : '#FFFFFF',
            borderRadius: 14,
            padding: '18px 20px',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Fulfilled Orders
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                color: isDark ? '#94A3B8' : '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Calendar size={16} strokeWidth={2.2} />
            </div>
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '8px 0 4px 0', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            {totalBookingsCount.toLocaleString('en-IN')} Orders
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}>
            <span style={{ color: '#059669', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              <ArrowUpRight size={13} strokeWidth={2.5} /> 98.6%
            </span>
            <span style={{ color: isDark ? '#64748B' : '#94A3B8' }}>fulfillment SLA</span>
          </div>
        </div>

        {/* Metric 3: Active Clients & Retention */}
        <div
          className="sh-kpi-clickable-card"
          onClick={() => onNavigateTab && onNavigateTab('USERS')}
          title="Click to view Client Directory"
          style={{
            backgroundColor: isDark ? '#111827' : '#FFFFFF',
            borderRadius: 14,
            padding: '18px 20px',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Active Clients Cohort
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                color: isDark ? '#94A3B8' : '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Users size={16} strokeWidth={2.2} />
            </div>
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '8px 0 4px 0', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            {totalActiveClients.toLocaleString('en-IN')} Clients
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}>
            <span style={{ color: '#059669', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              <ArrowUpRight size={13} strokeWidth={2.5} /> 68.4%
            </span>
            <span style={{ color: isDark ? '#64748B' : '#94A3B8' }}>repeat purchase velocity</span>
          </div>
        </div>

        {/* Metric 4: Verified Vendors & Quality */}
        <div
          className="sh-kpi-clickable-card"
          onClick={() => onNavigateTab && onNavigateTab('PROVIDERS')}
          title="Click to manage Specialist Partners"
          style={{
            backgroundColor: isDark ? '#111827' : '#FFFFFF',
            borderRadius: 14,
            padding: '18px 20px',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Specialist Partner Fleet
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                color: isDark ? '#94A3B8' : '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Award size={16} strokeWidth={2.2} />
            </div>
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '8px 0 4px 0', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            {totalActiveVendors} Specialists
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}>
            <span style={{ color: '#059669', fontWeight: 700 }}>4.91 / 5.0 Rating</span>
            <span style={{ color: isDark ? '#64748B' : '#94A3B8' }}>• 99.4% on-time</span>
          </div>
        </div>
      </div>
    </>
  );
};
