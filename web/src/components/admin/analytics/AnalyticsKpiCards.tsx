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
          backgroundColor: isDark ? '#162032' : '#FFFFFF',
          padding: '20px 24px',
          borderRadius: 16,
          border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0 }}>
              Platform Analytics &amp; Revenue Intelligence
            </h2>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 9px',
                borderRadius: 9999,
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: '#10B981',
                fontSize: '0.72rem',
                fontWeight: 700,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981' }} />
              Live Ledger Synced
            </span>
          </div>
          <p style={{ fontSize: '0.84rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
            Comprehensive performance analytics for Total Buy GMV, client retention, and specialist vendor fulfillment.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Timeframe Chips */}
          <div
            style={{
              display: 'flex',
              backgroundColor: isDark ? '#0F172A' : '#F1F5F9',
              borderRadius: 10,
              padding: 3,
              border: isDark ? '1px solid #1E293B' : 'none',
            }}
          >
            {(['7D', '30D', '90D', '12M'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  border: 'none',
                  fontSize: '0.78rem',
                  fontWeight: timeframe === tf ? 800 : 600,
                  backgroundColor: timeframe === tf ? (isDark ? '#1E293B' : '#FFFFFF') : 'transparent',
                  color: timeframe === tf ? '#E11D48' : (isDark ? '#94A3B8' : '#64748B'),
                  boxShadow: timeframe === tf ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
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
              padding: '8px 16px',
              borderRadius: 10,
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(225,29,72,0.3)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#BE123C')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#E11D48')}
          >
            <Download size={15} />
            <span>Export Dossier</span>
          </button>
        </div>
      </div>

      {/* 2. Top Executive KPI Metric Cards (Interactive & Clickable) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        {/* Metric 1: Total Buy / GMV */}
        <div
          className="sh-kpi-clickable-card"
          onClick={() => onNavigateTab && onNavigateTab('TRANSACTIONS')}
          title="Click to view Financial Transactions"
          style={{
            backgroundColor: isDark ? '#162032' : '#FFFFFF',
            borderRadius: 16,
            padding: '20px 22px',
            border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#64748B' }}>
              Total Buy (GMV) Volume
            </span>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(225, 29, 72, 0.12)',
                color: '#E11D48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <DollarSign size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '8px 0 4px 0' }}>
            ₹{totalGMV.toLocaleString('en-IN')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem' }}>
            <span style={{ color: '#10B981', fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>
              <ArrowUpRight size={14} /> +24.8%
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
            backgroundColor: isDark ? '#162032' : '#FFFFFF',
            borderRadius: 16,
            padding: '20px 22px',
            border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#64748B' }}>
              Total Fulfilled Orders
            </span>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Calendar size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '8px 0 4px 0' }}>
            {totalBookingsCount.toLocaleString('en-IN')} Orders
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem' }}>
            <span style={{ color: '#10B981', fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>
              <ArrowUpRight size={14} /> 98.6%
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
            backgroundColor: isDark ? '#162032' : '#FFFFFF',
            borderRadius: 16,
            padding: '20px 22px',
            border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#64748B' }}>
              Active Clients Cohort
            </span>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(2, 132, 199, 0.12)',
                color: '#0284C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Users size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '8px 0 4px 0' }}>
            {totalActiveClients.toLocaleString('en-IN')} Clients
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem' }}>
            <span style={{ color: '#10B981', fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>
              <ArrowUpRight size={14} /> 68.4%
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
            backgroundColor: isDark ? '#162032' : '#FFFFFF',
            borderRadius: 16,
            padding: '20px 22px',
            border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#64748B' }}>
              Specialist Partner Fleet
            </span>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(245, 158, 11, 0.12)',
                color: '#F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Award size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '8px 0 4px 0' }}>
            {totalActiveVendors} Specialists
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem' }}>
            <span style={{ color: '#10B981', fontWeight: 700 }}>4.91 / 5.0 Rating</span>
            <span style={{ color: isDark ? '#64748B' : '#94A3B8' }}>• 99.4% on-time</span>
          </div>
        </div>
      </div>
    </>
  );
};
