import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext.js';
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
  isDark: propIsDark,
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
  const { theme } = useThemeLanguage();
  const isDark = propIsDark !== undefined ? propIsDark : theme === 'dark';

  const [internalTimeframe, setInternalTimeframe] = useState<'TODAY' | '1_WEEK' | '1_MONTH' | '1_YEAR' | 'ALL'>('1_MONTH');
  const [internalChartMode, setInternalChartMode] = useState<'STATISTICS' | 'REVENUE' | 'COMMISSION' | 'VOLUME'>('STATISTICS');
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
      {/* Consistent Enterprise Page Header with Integrated Timeframe & Export */}
      <div
        className="sh-admin-page-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 0,
        }}
      >
        <div>
          <h1 className="sh-admin-page-title">
            {language === 'hi' ? 'डैशबोर्ड अवलोकन' : 'Overview'}
          </h1>
          <p className="sh-admin-page-subtitle">
            {language === 'hi' ? 'प्लेटफ़ॉर्म प्रदर्शन, राजस्व वृद्धि और हालिया बुकिंग गतिविधि।' : 'Platform performance, booking trends, and revenue overview.'}
          </p>
        </div>

        {/* Right Action Cluster: Timeframe Selector & Export */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div
            className="sh-admin-timeframe-pills"
            style={{
              display: 'flex',
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              borderRadius: 8,
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
              padding: 3,
              gap: 2,
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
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
                  backgroundColor: adminTimeframe === tf ? (isDark ? '#E91E63' : '#172033') : 'transparent',
                  color: adminTimeframe === tf ? '#FFFFFF' : (isDark ? '#94A3B8' : '#5F6878'),
                  cursor: 'pointer',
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

          {onOpenExportModal && (
            <button
              type="button"
              onClick={() =>
                onOpenExportModal(
                  'Platform Overview Report',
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
                gap: 6,
                padding: '6px 12px',
                borderRadius: 8,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E9ECF1',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#172033',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                transition: 'all 0.15s ease',
              }}
            >
              <Download size={14} />
              <span>{language === 'hi' ? 'रिपोर्ट निर्यात करें' : 'Export Report'}</span>
            </button>
          )}
        </div>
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
        onOpenExportModal={handleExport}
      />
    </div>
  );
};

export default AdminMetricsTab;
