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
        borderRadius: 12,
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        padding: '12px 18px',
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
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
            color: '#E11D48',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          }}
        >
          <Calendar size={17} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
              {sel.month} Summary
            </span>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 6,
                backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                color: isDark ? '#CBD5E1' : '#475569',
                border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #E2E8F0',
              }}
            >
              Selected Month
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 4, flexWrap: 'wrap', fontSize: '0.78rem' }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
              Gross GMV: <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A', fontWeight: 700 }}>₹{sel.gmv.toLocaleString('en-IN')}</strong>
            </span>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
              Platform Cut: <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A', fontWeight: 700 }}>₹{sel.cut.toLocaleString('en-IN')}</strong>
            </span>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
              Completed: <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A', fontWeight: 700 }}>{sel.volume} orders</strong>
            </span>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
              Avg Ticket: <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A', fontWeight: 700 }}>₹{aov.toLocaleString('en-IN')}</strong>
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
            borderRadius: 8,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #CBD5E1',
            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
            color: isDark ? '#F1F5F9' : '#334155',
            fontSize: '0.76rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            transition: 'all 0.15s ease',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = isDark ? '#334155' : '#F1F5F9';
            e.currentTarget.style.borderColor = isDark ? '#475569' : '#94A3B8';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#FFFFFF';
            e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.12)' : '#CBD5E1';
          }}
        >
          <Search size={13} />
          <span>View Ledger ({sel.month})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('BOOKINGS')}
          style={{
            padding: '7px 14px',
            borderRadius: 8,
            border: '1px solid #0F172A',
            backgroundColor: isDark ? '#334155' : '#0F172A',
            color: '#FFFFFF',
            fontSize: '0.76rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            transition: 'all 0.15s ease',
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.12)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = isDark ? '#475569' : '#1E293B';
            e.currentTarget.style.borderColor = isDark ? '#475569' : '#1E293B';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = isDark ? '#334155' : '#0F172A';
            e.currentTarget.style.borderColor = isDark ? '#334155' : '#0F172A';
          }}
        >
          <Calendar size={13} />
          <span>View Bookings</span>
        </button>
      </div>
    </div>
  );
};
