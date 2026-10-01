import React from 'react';
import {
  TrendingUp,
} from 'lucide-react';
import { VelocityBarChart } from './VelocityBarChart';
import { VelocitySplineChart } from './VelocitySplineChart';
import { VelocityMonthDossier } from './VelocityMonthDossier';

export interface AdminVelocityConsoleProps {
  isDark: boolean;
  language: string;
  kpiChartMode: 'STATISTICS' | 'REVENUE' | 'COMMISSION' | 'VOLUME';
  setKpiChartMode: (mode: 'STATISTICS' | 'REVENUE' | 'COMMISSION' | 'VOLUME') => void;
  kpiHoveredIndex: number | null;
  setKpiHoveredIndex: (idx: number | null) => void;
  statHoveredIndex: number | null;
  setStatHoveredIndex: (idx: number | null) => void;
  kpiSelectedMonth: number;
  setKpiSelectedMonth: (idx: number) => void;
  kpiBookingFilter: 'ALL' | 'CONFIRMED' | 'PENDING';
  setKpiBookingFilter: (filter: 'ALL' | 'CONFIRMED' | 'PENDING') => void;
  setActiveTab: (tab: any) => void;
  onFilterLedger?: (query: string) => void;
  onOpenExportModal: (title: string, filename: string, data: any[], columns: any[]) => void;
}

export const AdminVelocityConsole: React.FC<AdminVelocityConsoleProps> = ({
  isDark,
  language: _language,
  kpiChartMode,
  setKpiChartMode,
  kpiHoveredIndex,
  setKpiHoveredIndex,
  statHoveredIndex,
  setStatHoveredIndex,
  kpiSelectedMonth,
  setKpiSelectedMonth,
  kpiBookingFilter: _kpiBookingFilter,
  setKpiBookingFilter: _setKpiBookingFilter,
  setActiveTab,
  onFilterLedger,
  onOpenExportModal: _onOpenExportModal,
}) => {
  return (
    <div
      style={{
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        borderRadius: 20,
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        boxShadow: isDark ? '0 6px 28px rgba(0,0,0,0.45)' : '0 2px 4px rgba(0,0,0,0.03), 0 10px 28px -4px rgba(15, 23, 42, 0.06)',
        padding: '18px 20px',
        marginBottom: 0,
        position: 'relative',
      }}
    >
      {/* Chart Header with Interactive Mode Tabs & Live Badges */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(225, 29, 72, 0.35)',
              flexShrink: 0,
            }}
          >
            <TrendingUp size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                {kpiChartMode === 'STATISTICS' ? 'Statistics of Orders' : 'Platform Revenue Velocity & Market Trajectory'}
              </h3>
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 9999,
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#10B981',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  letterSpacing: '0.04em',
                }}
              >
                ● LIVE METRICS
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', margin: '3px 0 0 0' }}>
              {kpiChartMode === 'STATISTICS' ? 'Order growths per month' : 'Click any month node to inspect micro-metrics, audit ledgers, and order velocity'}
            </p>
          </div>
        </div>

        {/* View Switcher: Statistics of Orders, Gross GMV, Platform Cut, Volume */}
        <div
          className="sh-admin-velocity-switcher"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
            padding: '4px',
            borderRadius: 12,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            overflowX: 'auto',
            maxWidth: '100%',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {[
            { mode: 'STATISTICS', label: '📊 Statistics of Orders' },
            { mode: 'REVENUE', label: '💰 Gross GMV' },
            { mode: 'COMMISSION', label: '💼 Platform Cut (15%)' },
            { mode: 'VOLUME', label: '📦 Orders Volume' },
          ].map((tab) => (
            <button
              key={tab.mode}
              type="button"
              onClick={() => setKpiChartMode(tab.mode as any)}
              style={{
                padding: '7px 14px',
                borderRadius: 9,
                border: 'none',
                backgroundColor: kpiChartMode === tab.mode ? (isDark ? '#E11D48' : '#FFFFFF') : 'transparent',
                color: kpiChartMode === tab.mode ? (isDark ? '#FFFFFF' : '#E11D48') : (isDark ? '#94A3B8' : '#64748B'),
                fontSize: '0.78rem',
                fontWeight: kpiChartMode === tab.mode ? 800 : 600,
                cursor: 'pointer',
                transition: 'all 0.16s ease',
                boxShadow: kpiChartMode === tab.mode ? '0 2px 6px rgba(0, 0, 0, 0.08)' : 'none',
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Chart Container: Bar Chart (Statistics) or Area Chart (Revenue/Commission/Volume) */}
      {kpiChartMode === 'STATISTICS' ? (
        <VelocityBarChart
          isDark={isDark}
          statHoveredIndex={statHoveredIndex}
          setStatHoveredIndex={setStatHoveredIndex}
          kpiSelectedMonth={kpiSelectedMonth}
          setKpiSelectedMonth={setKpiSelectedMonth}
        />
      ) : (
        <VelocitySplineChart
          isDark={isDark}
          kpiChartMode={kpiChartMode}
          kpiHoveredIndex={kpiHoveredIndex}
          setKpiHoveredIndex={setKpiHoveredIndex}
          kpiSelectedMonth={kpiSelectedMonth}
          setKpiSelectedMonth={setKpiSelectedMonth}
        />
      )}

      {/* Executive Clicked Month Intelligence Dossier */}
      <VelocityMonthDossier
        isDark={isDark}
        kpiSelectedMonth={kpiSelectedMonth}
        onFilterLedger={onFilterLedger}
        setActiveTab={setActiveTab}
      />

      {/* Quick Telemetry Ticker Tiles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12,
          paddingTop: 18,
          borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #EEF2F6',
        }}
      >
        <div
          onClick={() => setActiveTab('TRANSACTIONS')}
          title="Click to view Gross Transactions"
          style={{
            backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
            padding: '12px 16px',
            borderRadius: 12,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
          }}
        >
          <span style={{ fontSize: '0.7rem', color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', display: 'block', fontWeight: 700, letterSpacing: '0.04em' }}>
            Current Month GMV
          </span>
          <strong style={{ fontSize: '1.15rem', color: isDark ? '#F1F5F9' : '#0F172A', fontWeight: 800 }}>₹8,42,850</strong>
        </div>

        <div
          onClick={() => setActiveTab('ANALYTICS')}
          title="Click to view Growth Trajectory"
          style={{
            backgroundColor: isDark ? 'rgba(5, 150, 105, 0.12)' : '#ECFDF5',
            padding: '12px 16px',
            borderRadius: 12,
            border: isDark ? '1px solid rgba(5, 150, 105, 0.25)' : '1px solid #A7F3D0',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
          }}
        >
          <span style={{ fontSize: '0.7rem', color: '#10B981', textTransform: 'uppercase', display: 'block', fontWeight: 700, letterSpacing: '0.04em' }}>
            Year-to-Date Growth
          </span>
          <strong style={{ fontSize: '1.15rem', color: '#10B981', fontWeight: 800 }}>+18.4% MoM</strong>
        </div>

        <div
          onClick={() => setActiveTab('TRANSACTIONS')}
          title="Click to inspect Escrow Vault Ledger"
          style={{
            backgroundColor: isDark ? 'rgba(37, 99, 235, 0.12)' : '#EFF6FF',
            padding: '12px 16px',
            borderRadius: 12,
            border: isDark ? '1px solid rgba(37, 99, 235, 0.25)' : '1px solid #BFDBFE',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
          }}
        >
          <span style={{ fontSize: '0.7rem', color: '#3B82F6', textTransform: 'uppercase', display: 'block', fontWeight: 700, letterSpacing: '0.04em' }}>
            Platform Margin (15%)
          </span>
          <strong style={{ fontSize: '1.15rem', color: '#2563EB', fontWeight: 800 }}>₹1,26,427</strong>
        </div>

        <div
          onClick={() => setActiveTab('BOOKINGS')}
          title="Click to inspect Orders Register"
          style={{
            backgroundColor: isDark ? 'rgba(225, 29, 72, 0.12)' : '#FFF1F2',
            padding: '12px 16px',
            borderRadius: 12,
            border: isDark ? '1px solid rgba(225, 29, 72, 0.25)' : '1px solid #FECDD3',
            cursor: 'pointer',
            transition: 'all 0.16s ease',
          }}
        >
          <span style={{ fontSize: '0.7rem', color: '#E11D48', textTransform: 'uppercase', display: 'block', fontWeight: 700, letterSpacing: '0.04em' }}>
            Average Ticket Size
          </span>
          <strong style={{ fontSize: '1.15rem', color: '#E11D48', fontWeight: 800 }}>₹1,420 / Order</strong>
        </div>
      </div>
    </div>
  );
};

export default AdminVelocityConsole;
