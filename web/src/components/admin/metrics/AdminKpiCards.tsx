import React from 'react';
import {
  DollarSign,
  Calendar,
  ShieldCheck,
  Users,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export interface AdminKpiCardsProps {
  isDark: boolean;
  curRev: number;
  curBookings: number;
  curProviders: number;
  curUsers: number;
  curLabel: string;
  curActive: number;
  stats: any;
  setActiveTab: (tab: any) => void;
}

export const AdminKpiCards: React.FC<AdminKpiCardsProps> = ({
  isDark,
  curRev,
  curBookings,
  curProviders,
  curUsers,
  curLabel,
  curActive: _curActive,
  stats: _stats,
  setActiveTab,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const cardBorder = isDark ? '1px solid #1E293B' : '1px solid #E9ECF1';
  const cardShadow = isDark ? '0 1px 3px rgba(0, 0, 0, 0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)';
  const labelColor = isDark ? '#94A3B8' : '#5F6878';
  const valueColor = isDark ? '#F8FAFC' : '#172033';
  const trendColor = '#16A34A';

  return (
    <div
      className="sh-admin-kpi-grid"
      style={{
        gap: 12,
        marginBottom: 0,
      }}
    >
      {/* Card 1: Total Revenue */}
      <div
        className="sh-kpi-clickable-card"
        onClick={() => setActiveTab('TRANSACTIONS')}
        title="View Transactions"
        style={{
          backgroundColor: cardBg,
          borderRadius: 12,
          padding: '10px 14px',
          border: cardBorder,
          boxShadow: cardShadow,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          cursor: 'pointer',
          minHeight: 78,
          boxSizing: 'border-box',
          transition: 'all 0.16s ease',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: labelColor }}>
              Total Revenue
            </span>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                backgroundColor: isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5',
                border: isDark ? '1px solid rgba(233, 30, 99, 0.25)' : '1px solid #FCE4EC',
                color: '#E91E63',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <DollarSign size={14} strokeWidth={2.2} />
            </div>
          </div>
          <div style={{ fontSize: 'clamp(1.08rem, 1.25vw, 1.32rem)', fontWeight: 800, color: valueColor, margin: '2px 0 0 0', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
            ₹{curRev.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Clean Calm Trend */}
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.71rem' }}>
          <span style={{ color: trendColor, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <ArrowUpRight size={12} strokeWidth={2.5} /> +18.4%
          </span>
          <span style={{ color: labelColor }}>
            from last month
          </span>
        </div>
      </div>

      {/* Card 2: Total Bookings */}
      <div
        className="sh-kpi-clickable-card"
        onClick={() => setActiveTab('BOOKINGS')}
        title="View Bookings"
        style={{
          backgroundColor: cardBg,
          borderRadius: 12,
          padding: '10px 14px',
          border: cardBorder,
          boxShadow: cardShadow,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          cursor: 'pointer',
          minHeight: 78,
          boxSizing: 'border-box',
          transition: 'all 0.16s ease',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: labelColor }}>
              Total Bookings
            </span>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                backgroundColor: isDark ? 'rgba(37, 99, 235, 0.12)' : '#EFF6FF',
                border: isDark ? '1px solid rgba(37, 99, 235, 0.25)' : '1px solid #DBEAFE',
                color: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Calendar size={14} strokeWidth={2.2} />
            </div>
          </div>
          <div style={{ fontSize: 'clamp(1.08rem, 1.25vw, 1.32rem)', fontWeight: 800, color: valueColor, margin: '2px 0 0 0', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
            {curBookings.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Clean Calm Trend */}
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.71rem' }}>
          <span style={{ color: trendColor, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <ArrowUpRight size={12} strokeWidth={2.5} /> +14.2%
          </span>
          <span style={{ color: labelColor }}>
            from last month
          </span>
        </div>
      </div>

      {/* Card 3: Active Providers */}
      <div
        className="sh-kpi-clickable-card"
        onClick={() => setActiveTab('PROVIDERS')}
        title="View Providers"
        style={{
          backgroundColor: cardBg,
          borderRadius: 12,
          padding: '10px 14px',
          border: cardBorder,
          boxShadow: cardShadow,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          cursor: 'pointer',
          minHeight: 78,
          boxSizing: 'border-box',
          transition: 'all 0.16s ease',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: labelColor }}>
              Active Providers
            </span>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                backgroundColor: isDark ? 'rgba(22, 163, 74, 0.12)' : '#ECFDF3',
                border: isDark ? '1px solid rgba(22, 163, 74, 0.25)' : '1px solid #DCFCE7',
                color: '#16A34A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={14} strokeWidth={2.2} />
            </div>
          </div>
          <div style={{ fontSize: 'clamp(1.08rem, 1.25vw, 1.32rem)', fontWeight: 800, color: valueColor, margin: '2px 0 0 0', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
            {curProviders}
          </div>
        </div>

        {/* Clean Calm Trend */}
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.71rem' }}>
          <span style={{ color: trendColor, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <ArrowUpRight size={12} strokeWidth={2.5} /> 91.6%
          </span>
          <span style={{ color: labelColor }}>
            online &amp; verified
          </span>
        </div>
      </div>

      {/* Card 4: Total Customers */}
      <div
        className="sh-kpi-clickable-card"
        onClick={() => setActiveTab('USERS')}
        title="View Customers"
        style={{
          backgroundColor: cardBg,
          borderRadius: 12,
          padding: '10px 14px',
          border: cardBorder,
          boxShadow: cardShadow,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          cursor: 'pointer',
          minHeight: 78,
          boxSizing: 'border-box',
          transition: 'all 0.16s ease',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: labelColor }}>
              Total Customers
            </span>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                backgroundColor: isDark ? 'rgba(124, 58, 237, 0.12)' : '#F5F3FF',
                border: isDark ? '1px solid rgba(124, 58, 237, 0.25)' : '1px solid #EDE9FE',
                color: '#7C3AED',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Users size={14} strokeWidth={2.2} />
            </div>
          </div>
          <div style={{ fontSize: 'clamp(1.08rem, 1.25vw, 1.32rem)', fontWeight: 800, color: valueColor, margin: '2px 0 0 0', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
            {curUsers.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Clean Calm Trend */}
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.71rem' }}>
          <span style={{ color: trendColor, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <ArrowUpRight size={12} strokeWidth={2.5} /> +12.8%
          </span>
          <span style={{ color: labelColor, whiteSpace: 'nowrap' }}>
            active users
          </span>
        </div>
      </div>
    </div>
  );
};

