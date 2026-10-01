import React from 'react';
import { Calendar, Search } from 'lucide-react';

export interface VelocityMonthDossierProps {
  isDark: boolean;
  kpiSelectedMonth: number;
  onFilterLedger?: (query: string) => void;
  setActiveTab: (tab: any) => void;
}

export const VelocityMonthDossier: React.FC<VelocityMonthDossierProps> = ({
  isDark,
  kpiSelectedMonth,
  onFilterLedger,
  setActiveTab,
}) => {
  const rawData = [
    { month: 'Oct 25', gmv: 420000, cut: 63000, volume: 142 },
    { month: 'Nov 25', gmv: 480000, cut: 72000, volume: 164 },
    { month: 'Dec 25', gmv: 560000, cut: 84000, volume: 188 },
    { month: 'Jan 26', gmv: 510000, cut: 76500, volume: 172 },
    { month: 'Feb 26', gmv: 620000, cut: 93000, volume: 208 },
    { month: 'Mar 26', gmv: 680000, cut: 102000, volume: 228 },
    { month: 'Apr 26', gmv: 640000, cut: 96000, volume: 215 },
    { month: 'May 26', gmv: 730000, cut: 109500, volume: 245 },
    { month: 'Jun 26', gmv: 780000, cut: 117000, volume: 260 },
    { month: 'Jul 26', gmv: 750000, cut: 112500, volume: 252 },
    { month: 'Aug 26', gmv: 810000, cut: 121500, volume: 272 },
    { month: 'Sep 26', gmv: 842850, cut: 126427, volume: 281 },
  ];
  const sel = rawData[kpiSelectedMonth] || rawData[11];
  const aov = Math.round(sel.gmv / sel.volume);

  return (
    <div
      style={{
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.7)' : '#F8FAFC',
        borderRadius: 16,
        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
        padding: '10px 16px',
        marginBottom: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFF1F2',
            color: '#E11D48',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(225, 29, 72, 0.3)',
            flexShrink: 0,
          }}
        >
          <Calendar size={18} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A' }}>
              {sel.month} Performance Dossier
            </span>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: 6, backgroundColor: '#10B981', color: '#FFFFFF' }}>
              ACTIVE PERFORMANCE PIN
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 4, flexWrap: 'wrap', fontSize: '0.78rem' }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
              Gross GMV: <strong style={{ color: '#10B981' }}>₹{sel.gmv.toLocaleString('en-IN')}</strong>
            </span>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
              Platform Margin: <strong style={{ color: '#2563EB' }}>₹{sel.cut.toLocaleString('en-IN')}</strong>
            </span>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
              Completed: <strong style={{ color: '#E11D48' }}>{sel.volume} orders</strong>
            </span>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
              Avg Ticket: <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A' }}>₹{aov.toLocaleString('en-IN')}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Clickable Drilldown Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => {
            onFilterLedger?.(sel.month);
            setActiveTab('TRANSACTIONS');
          }}
          style={{
            padding: '7px 14px',
            borderRadius: 10,
            border: '1px solid #10B981',
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.16)' : '#ECFDF5',
            color: isDark ? '#34D399' : '#059669',
            fontSize: '0.76rem',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            transition: 'all 0.15s ease',
          }}
        >
          <Search size={13} />
          <span>Filter Ledger ({sel.month})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('BOOKINGS')}
          style={{
            padding: '7px 14px',
            borderRadius: 10,
            border: '1px solid #E11D48',
            backgroundColor: isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2',
            color: '#E11D48',
            fontSize: '0.76rem',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            transition: 'all 0.15s ease',
          }}
        >
          <Calendar size={13} />
          <span>View Bookings</span>
        </button>
      </div>
    </div>
  );
};
