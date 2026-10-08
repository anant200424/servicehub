import React from 'react';
import {
  TrendingUp,
  BarChart3,
  DollarSign,
  Briefcase,
  Package,
  Sparkles,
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
        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
        boxShadow: isDark
          ? '0 4px 20px -2px rgba(0, 0, 0, 0.5)'
          : '0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.03)',
        padding: '14px 18px',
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
          marginBottom: 12,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.12)' : 'rgba(225, 29, 72, 0.08)',
              color: '#E11D48',
              border: isDark ? '1px solid rgba(225, 29, 72, 0.25)' : '1px solid rgba(225, 29, 72, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <TrendingUp size={17} strokeWidth={2.4} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                {kpiChartMode === 'STATISTICS' ? 'Order Statistics' : 'Revenue Trends'}
              </h3>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '2px 7px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(22, 163, 74, 0.1)',
                  color: '#16A34A',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  letterSpacing: '0.01em',
                }}
              >
                <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#16A34A' }} />
                Live 2026
              </span>
            </div>
            <p style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', margin: '2px 0 0 0' }}>
              {kpiChartMode === 'STATISTICS'
                ? 'Monthly order volume, category demand, and MoM performance'
                : 'Monthly gross GMV, platform commission, and fulfillment velocity'}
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
                  padding: '6px 11px',
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor: isActive
                    ? (isDark ? '#E11D48' : '#FFFFFF')
                    : 'transparent',
                  color: isActive
                    ? (isDark ? '#FFFFFF' : '#0F172A')
                    : (isDark ? '#94A3B8' : '#64748B'),
                  fontSize: '0.74rem',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                  boxShadow: isActive
                    ? (isDark ? '0 2px 8px rgba(0, 0, 0, 0.4)' : '0 2px 6px rgba(15, 23, 42, 0.08)')
                    : 'none',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon
                  size={13}
                  color={isActive ? (isDark ? '#FFFFFF' : '#E11D48') : 'currentColor'}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Amazon / Swiggy-grade Executive Metrics Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 10,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 11px',
            borderRadius: 8,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0',
            fontSize: '0.75rem',
            color: isDark ? '#94A3B8' : '#64748B',
          }}
        >
          <span>Total Bookings:</span>
          <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A', fontWeight: 700 }}>28,000 orders</strong>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 11px',
            borderRadius: 8,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0',
            fontSize: '0.75rem',
            color: isDark ? '#94A3B8' : '#64748B',
          }}
        >
          <span>Gross Volume:</span>
          <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A', fontWeight: 700 }}>₹1.96 Cr</strong>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '5px 10px',
            borderRadius: 8,
            backgroundColor: isDark ? 'rgba(22, 163, 74, 0.12)' : '#DCFCE7',
            border: isDark ? '1px solid rgba(22, 163, 74, 0.25)' : '#BBF7D0',
            fontSize: '0.75rem',
            color: isDark ? '#4ADE80' : '#15803D',
            fontWeight: 700,
          }}
        >
          <span>Growth:</span>
          <strong>+14.2% MoM</strong>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 11px',
            borderRadius: 8,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0',
            fontSize: '0.75rem',
            color: isDark ? '#94A3B8' : '#64748B',
          }}
        >
          <span>Fulfillment SLA:</span>
          <strong style={{ color: isDark ? '#38BDF8' : '#0284C7', fontWeight: 700 }}>98.4%</strong>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 11px',
            borderRadius: 8,
            backgroundColor: isDark ? 'rgba(225, 29, 72, 0.12)' : '#FFF1F5',
            border: isDark ? '1px solid rgba(225, 29, 72, 0.25)' : '#FFE4E8',
            fontSize: '0.75rem',
            color: '#E11D48',
            marginLeft: 'auto',
          }}
        >
          <Sparkles size={12} />
          <span style={{ fontSize: '0.72rem', fontWeight: 600 }}>Peak Volume:</span>
          <strong style={{ fontWeight: 800 }}>Oct (28k)</strong>
        </div>
      </div>

      {/* Interactive Chart Container: Bar Chart (Statistics) or Area Chart (Revenue/Commission/Volume) */}
      <div style={{ width: '100%', minWidth: 0, minHeight: 185, position: 'relative' }}>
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
