import React from 'react';
import {
  TrendingUp,
  BarChart3,
  DollarSign,
  Briefcase,
  Package,
} from 'lucide-react';
import { VelocityBarChart } from './VelocityBarChart';
import { VelocitySplineChart } from './VelocitySplineChart';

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
  setActiveTab: _setActiveTab,
  onFilterLedger: _onFilterLedger,
  onOpenExportModal: _onOpenExportModal,
}) => {
  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        borderRadius: 14,
        border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
        padding: '12px 16px',
        marginBottom: 0,
        position: 'relative',
      }}
    >
      {/* Chart Header with Interactive Mode Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 7,
              backgroundColor: isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5',
              color: '#E91E63',
              border: isDark ? '1px solid rgba(233, 30, 99, 0.25)' : '1px solid #FCE4EC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            <TrendingUp size={16} strokeWidth={2.2} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033', margin: 0, letterSpacing: '-0.02em' }}>
              {kpiChartMode === 'STATISTICS' ? 'Order Statistics' : 'Revenue Trends'}
            </h3>
            <p style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#5F6878', margin: '2px 0 0 0' }}>
              {kpiChartMode === 'STATISTICS' ? 'Monthly order volume and growth across all categories' : 'Monthly revenue trends, platform commission, and fulfillment'}
            </p>
          </div>
        </div>

        {/* View Switcher: Statistics of Orders, Gross GMV, Platform Cut, Volume */}
        <div
          className="sh-admin-velocity-switcher"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
            padding: '3px',
            borderRadius: 10,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            overflowX: 'auto',
            maxWidth: '100%',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {([
            { mode: 'STATISTICS', label: 'Order Statistics', icon: BarChart3 },
            { mode: 'REVENUE', label: 'Gross GMV', icon: DollarSign },
            { mode: 'COMMISSION', label: 'Platform Cut (15%)', icon: Briefcase },
            { mode: 'VOLUME', label: 'Orders Volume', icon: Package },
          ] as const).map((tab) => {
            const Icon = tab.icon;
            const isActive = kpiChartMode === tab.mode;
            return (
              <button
                key={tab.mode}
                type="button"
                onClick={() => setKpiChartMode(tab.mode)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 9px',
                  borderRadius: 7,
                  border: 'none',
                  backgroundColor: isActive ? (isDark ? '#E91E63' : '#FFFFFF') : 'transparent',
                  color: isActive ? (isDark ? '#FFFFFF' : '#172033') : (isDark ? '#94A3B8' : '#5F6878'),
                  fontSize: '0.73rem',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.16s ease',
                  boxShadow: isActive ? '0 1px 3px rgba(0, 0, 0, 0.08)' : 'none',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon size={13} color={isActive ? (isDark ? '#FFFFFF' : '#E91E63') : 'currentColor'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Resilient Stats Ribbon Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 8,
          flexWrap: 'wrap',
          fontSize: '0.76rem',
          color: isDark ? '#94A3B8' : '#5F6878',
          padding: '4px 10px',
          borderRadius: 8,
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid #E9ECF1',
        }}
      >
        <span>Total: <strong style={{ color: isDark ? '#F8FAFC' : '#172033', fontWeight: 700 }}>28,000 orders</strong></span>
        <span style={{ color: isDark ? '#334155' : '#CBD5E1', userSelect: 'none' }}>•</span>
        <span>Volume: <strong style={{ color: isDark ? '#F8FAFC' : '#172033', fontWeight: 700 }}>₹1.96 Cr</strong></span>
        <span style={{ color: isDark ? '#334155' : '#CBD5E1', userSelect: 'none' }}>•</span>
        <span>Growth: <strong style={{ color: '#16A34A', fontWeight: 700 }}>+14.2%</strong></span>
        <span style={{ color: isDark ? '#334155' : '#CBD5E1', userSelect: 'none' }}>•</span>
        <span>Fulfillment: <strong style={{ color: isDark ? '#F8FAFC' : '#172033', fontWeight: 700 }}>98.4%</strong></span>
      </div>

      {/* Interactive Chart Container: Bar Chart (Statistics) or Area Chart (Revenue/Commission/Volume) */}
      <div style={{ width: '100%', minWidth: 0, maxHeight: 165, position: 'relative' }}>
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
      </div>
    </div>
  );
};

export default AdminVelocityConsole;
