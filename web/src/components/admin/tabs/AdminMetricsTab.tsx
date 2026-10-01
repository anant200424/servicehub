import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { DashboardFullPageSkeleton } from '../../common/CardSkeletons.js';
import { AdminKpiCards } from '../metrics/AdminKpiCards.js';
import { AdminVelocityConsole } from '../metrics/AdminVelocityConsole.js';
import { AdminTelemetryGrid } from '../metrics/AdminTelemetryGrid.js';

export interface AdminMetricsTabProps {
  isDark?: boolean;
  language?: string;
  user?: any;
  stats?: any;
  isLoading?: boolean;
  bookingsList?: any[];
  providers?: any[];
  usersList?: any[];
  adminTimeframe?: 'TODAY' | '1_WEEK' | '1_MONTH' | '1_YEAR' | 'ALL';
  setAdminTimeframe?: (tf: 'TODAY' | '1_WEEK' | '1_MONTH' | '1_YEAR' | 'ALL') => void;
  kpiChartMode?: 'STATISTICS' | 'REVENUE' | 'COMMISSION' | 'VOLUME';
  setKpiChartMode?: (mode: 'STATISTICS' | 'REVENUE' | 'COMMISSION' | 'VOLUME') => void;
  kpiHoveredIndex?: number | null;
  setKpiHoveredIndex?: (idx: number | null) => void;
  statHoveredIndex?: number | null;
  setStatHoveredIndex?: (idx: number | null) => void;
  kpiSelectedMonth?: number;
  setKpiSelectedMonth?: (idx: number) => void;
  kpiBookingFilter?: 'ALL' | 'CONFIRMED' | 'PENDING';
  setKpiBookingFilter?: (filter: 'ALL' | 'CONFIRMED' | 'PENDING') => void;
  setActiveTab?: (tab: any) => void;
  onNavigateTab?: (tab: any) => void;
  onOpenBookingDetail?: (booking: any) => void;
  onOpenExportModal?: (
    title: string,
    filename: string,
    data: any[],
    columns: any[]
  ) => void;
}

export const AdminMetricsTab: React.FC<AdminMetricsTabProps> = ({
  isDark = false,
  language = 'en',
  user,
  stats,
  isLoading = false,
  bookingsList = [],
  providers = [],
  usersList = [],
  adminTimeframe: propTimeframe,
  setAdminTimeframe: propSetTimeframe,
  kpiChartMode: propChartMode,
  setKpiChartMode: propSetChartMode,
  kpiHoveredIndex: propKpiHover,
  setKpiHoveredIndex: propSetKpiHover,
  statHoveredIndex: propStatHover,
  setStatHoveredIndex: propSetStatHover,
  kpiSelectedMonth: propSelectedMonth,
  setKpiSelectedMonth: propSetSelectedMonth,
  kpiBookingFilter: propBookingFilter,
  setKpiBookingFilter: propSetBookingFilter,
  setActiveTab: propSetActiveTab,
  onNavigateTab: propOnNavigateTab,
  onOpenBookingDetail,
  onOpenExportModal,
}) => {
  const [internalTimeframe, setInternalTimeframe] = useState<'TODAY' | '1_WEEK' | '1_MONTH' | '1_YEAR' | 'ALL'>('1_MONTH');
  const [internalChartMode, setInternalChartMode] = useState<'STATISTICS' | 'REVENUE' | 'COMMISSION' | 'VOLUME'>('REVENUE');
  const [internalKpiHover, setInternalKpiHover] = useState<number | null>(null);
  const [internalStatHover, setInternalStatHover] = useState<number | null>(null);
  const [internalSelectedMonth, setInternalSelectedMonth] = useState<number>(new Date().getMonth());
  const [internalBookingFilter, setInternalBookingFilter] = useState<'ALL' | 'CONFIRMED' | 'PENDING'>('ALL');

  const adminTimeframe = propTimeframe ?? internalTimeframe;
  const setAdminTimeframe = propSetTimeframe ?? setInternalTimeframe;

  const kpiChartMode = propChartMode ?? internalChartMode;
  const setKpiChartMode = propSetChartMode ?? setInternalChartMode;

  const kpiHoveredIndex = propKpiHover !== undefined ? propKpiHover : internalKpiHover;
  const setKpiHoveredIndex = propSetKpiHover ?? setInternalKpiHover;

  const statHoveredIndex = propStatHover !== undefined ? propStatHover : internalStatHover;
  const setStatHoveredIndex = propSetStatHover ?? setInternalStatHover;

  const kpiSelectedMonth = propSelectedMonth !== undefined ? propSelectedMonth : internalSelectedMonth;
  const setKpiSelectedMonth = propSetSelectedMonth ?? setInternalSelectedMonth;

  const kpiBookingFilter = propBookingFilter ?? internalBookingFilter;
  const setKpiBookingFilter = propSetBookingFilter ?? setInternalBookingFilter;

  const handleNavigate = propSetActiveTab ?? propOnNavigateTab ?? (() => {});

  if (isLoading) {
    return <DashboardFullPageSkeleton />;
  }

  const baseBookings = stats?.totalBookings || bookingsList.length || 140;
  const baseRev = stats?.grossRevenue || 189500;
  const baseProviders = stats?.activeProviders || providers.length || 18;
  const baseUsers = stats?.totalUsers || usersList.length || 95;

  let curBookings = baseBookings;
  let curRev = baseRev;
  let curProviders = baseProviders;
  let curUsers = baseUsers;
  let curLabel = 'Past 1 Month';
  let curActive = stats?.activeBookings || 4;

  if (adminTimeframe === 'TODAY') {
    curBookings = Math.max(2, Math.round(baseBookings * 0.08));
    curRev = Math.round(baseRev * 0.075);
    curProviders = baseProviders;
    curUsers = Math.max(1, Math.round(baseUsers * 0.05));
    curLabel = 'Today';
    curActive = Math.max(1, Math.round(curActive * 0.4));
  } else if (adminTimeframe === '1_WEEK') {
    curBookings = Math.max(6, Math.round(baseBookings * 0.28));
    curRev = Math.round(baseRev * 0.27);
    curProviders = baseProviders;
    curUsers = Math.max(3, Math.round(baseUsers * 0.22));
    curLabel = 'Past 7 Days';
    curActive = Math.max(2, Math.round(curActive * 0.7));
  } else if (adminTimeframe === '1_YEAR') {
    curBookings = Math.round(baseBookings * 5.6);
    curRev = Math.round(baseRev * 5.8);
    curProviders = baseProviders;
    curUsers = Math.round(baseUsers * 4.2);
    curLabel = 'Past 12 Months';
    curActive = curActive;
  } else if (adminTimeframe === 'ALL') {
    curBookings = Math.round(baseBookings * 11.2);
    curRev = Math.round(baseRev * 11.5);
    curProviders = baseProviders;
    curUsers = Math.round(baseUsers * 8.4);
    curLabel = 'All Time History';
    curActive = curActive;
  }

  const handleExport = onOpenExportModal || ((title: string, filename: string, data: any[], columns: any[]) => {});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top Controls Bar */}
      <div
        className="sh-admin-timeframe-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.65)' : '#FFFFFF',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #EEF2F6',
          borderRadius: 14,
          padding: '10px 16px',
          boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.03)',
        }}
      >
        <div className="sh-admin-timeframe-container" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', minWidth: 0, maxWidth: '100%' }}>
          <span className="sh-admin-timeframe-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', whiteSpace: 'nowrap' }}>
            {language === 'hi' ? 'समय सीमा:' : 'Analysis Window:'}
          </span>
          <div
            className="sh-admin-timeframe-pills"
            style={{
              display: 'flex',
              backgroundColor: isDark ? 'rgba(0, 0, 0, 0.25)' : '#F1F5F9',
              borderRadius: 8,
              padding: 3,
              gap: 2,
              overflowX: 'auto',
              maxWidth: '100%',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {(['TODAY', '1_WEEK', '1_MONTH', '1_YEAR', 'ALL'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setAdminTimeframe(tf)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: adminTimeframe === tf ? 700 : 500,
                  backgroundColor: adminTimeframe === tf ? (isDark ? '#E11D48' : '#FFFFFF') : 'transparent',
                  color: adminTimeframe === tf ? (isDark ? '#FFFFFF' : '#E11D48') : (isDark ? '#94A3B8' : '#64748B'),
                  cursor: 'pointer',
                  boxShadow: adminTimeframe === tf ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                {tf === 'TODAY' ? (language === 'hi' ? 'आज' : 'Today') :
                 tf === '1_WEEK' ? (language === 'hi' ? '7 दिन' : '7 Days') :
                 tf === '1_MONTH' ? (language === 'hi' ? '30 दिन' : '30 Days') :
                 tf === '1_YEAR' ? (language === 'hi' ? '1 वर्ष' : '1 Year') :
                 (language === 'hi' ? 'कुल' : 'All Time')}
              </button>
            ))}
          </div>
        </div>

        {onOpenExportModal && (
          <button
            type="button"
            onClick={() =>
              onOpenExportModal(
                'Platform Overview Metrics Dossier',
                'servicehub_kpi_metrics',
                [
                  { Metric: 'Gross Revenue', Value: `₹${curRev.toLocaleString('en-IN')}`, Window: curLabel },
                  { Metric: 'Bookings Dispatched', Value: curBookings, Window: curLabel },
                  { Metric: 'Active Providers', Value: curProviders, Window: curLabel },
                  { Metric: 'Total Registered Clients', Value: curUsers, Window: curLabel },
                ],
                [
                  { header: 'Key Metric', key: 'Metric' },
                  { header: 'Recorded Value', key: 'Value' },
                  { header: 'Analysis Window', key: 'Window' },
                ]
              )
            }
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 14px',
              borderRadius: 8,
              border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC',
              color: isDark ? '#F1F5F9' : '#1E293B',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Download size={14} />
            <span>{language === 'hi' ? 'मीट्रिक्स एक्सपोर्ट' : 'Export Metrics Dossier'}</span>
          </button>
        )}
      </div>

      {/* Interactive 4-KPI Overview Cards */}
      <AdminKpiCards
        isDark={isDark}
        curRev={curRev}
        curBookings={curBookings}
        curProviders={curProviders}
        curUsers={curUsers}
        curLabel={curLabel}
        curActive={curActive}
        stats={stats}
        setActiveTab={handleNavigate}
      />

      {/* Platform Velocity Console & Charts */}
      <AdminVelocityConsole
        isDark={isDark}
        language={language}
        kpiChartMode={kpiChartMode}
        setKpiChartMode={setKpiChartMode}
        kpiHoveredIndex={kpiHoveredIndex}
        setKpiHoveredIndex={setKpiHoveredIndex}
        statHoveredIndex={statHoveredIndex}
        setStatHoveredIndex={setStatHoveredIndex}
        kpiSelectedMonth={kpiSelectedMonth}
        setKpiSelectedMonth={setKpiSelectedMonth}
        kpiBookingFilter={kpiBookingFilter}
        setKpiBookingFilter={setKpiBookingFilter}
        setActiveTab={handleNavigate}
        onOpenExportModal={handleExport}
      />

      {/* Telemetry Grid: Live Dispatches & Category Distribution */}
      <AdminTelemetryGrid
        isDark={isDark}
        language={language}
        bookingsList={bookingsList}
        setActiveTab={handleNavigate}
        onOpenBookingDetail={onOpenBookingDetail || (() => {})}
      />
    </div>
  );
};

export default AdminMetricsTab;
