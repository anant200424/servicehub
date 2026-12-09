import React, { useState, useEffect, useCallback } from 'react';
import { Award, ShieldAlert, RefreshCw, BarChart2 } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient.js';
import { useToast } from '../../common/ToastContext.js';
import { AdminPagination } from '../AdminPagination.js';
import { PerformanceSummaryCards } from './PerformanceSummaryCards.js';
import { PerformanceFilters } from './PerformanceFilters.js';
import { NeedsAttentionSection } from './NeedsAttentionSection.js';
import { QualityTrendsChart } from './QualityTrendsChart.js';
import { PerformanceTable } from './PerformanceTable.js';
import { ProviderPerformanceDetailModal } from './ProviderPerformanceDetailModal.js';
import {
  PerformanceOverviewKPIs,
  ProviderPerformanceProfile,
  PerformanceTrendPoint,
  PerformanceFilterState,
} from './performanceTypes.js';

interface AdminProviderPerformanceTabProps {
  isDark: boolean;
  language: string;
}

export const AdminProviderPerformanceTab: React.FC<
  AdminProviderPerformanceTabProps
> = ({ isDark, language }) => {
  const { showToast } = useToast();

  const [summary, setSummary] = useState<PerformanceOverviewKPIs | null>(null);
  const [providers, setProviders] = useState<ProviderPerformanceProfile[]>([]);
  const [needsAttentionProviders, setNeedsAttentionProviders] = useState<
    ProviderPerformanceProfile[]
  >([]);
  const [trends, setTrends] = useState<PerformanceTrendPoint[]>([]);

  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const [filters, setFilters] = useState<PerformanceFilterState>({
    timeframe: '90d',
    city: '',
    scoreStatus: 'ALL',
    search: '',
    needsAttentionOnly: false,
    sortBy: 'performanceScore',
    sortOrder: 'desc',
  });

  const [selectedProvider, setSelectedProvider] =
    useState<ProviderPerformanceProfile | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const fetchOverview = useCallback(async () => {
    try {
      const res = await apiRequest('/admin/provider-performance/overview');
      if (res.success && res.data) {
        setSummary(res.data);
      }
    } catch (err: any) {
      console.warn('[AdminPerformance] Overview fetch notice:', err.message);
    }
  }, []);

  const fetchNeedsAttention = useCallback(async () => {
    try {
      const res = await apiRequest(
        `/admin/provider-performance/needs-attention?limit=6&timeframe=${filters.timeframe}`
      );
      if (res.success && res.data) {
        setNeedsAttentionProviders(res.data.items || []);
      }
    } catch (err: any) {
      console.warn('[AdminPerformance] Needs-attention fetch notice:', err.message);
    }
  }, [filters.timeframe]);

  const fetchTrends = useCallback(async () => {
    try {
      const res = await apiRequest(
        `/admin/provider-performance/trends?timeframe=${filters.timeframe}`
      );
      if (res.success && res.data) {
        setTrends(res.data.trends || []);
      }
    } catch (err: any) {
      console.warn('[AdminPerformance] Trends fetch notice:', err.message);
    }
  }, [filters.timeframe]);

  const fetchProviders = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(limit));
      params.set('timeframe', filters.timeframe);
      params.set('sortBy', filters.sortBy);
      params.set('sortOrder', filters.sortOrder);

      if (filters.city) params.set('city', filters.city);
      if (filters.scoreStatus !== 'ALL') params.set('scoreStatus', filters.scoreStatus);
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.needsAttentionOnly) params.set('needsAttentionOnly', 'true');

      const res = await apiRequest(
        `/admin/provider-performance/list?${params.toString()}`
      );
      if (res.success && res.data) {
        setProviders(res.data.items || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      } else {
        showToast(
          res.error?.message || 'Failed to fetch provider performance metrics',
          'error'
        );
      }
    } catch (err: any) {
      showToast(err.message || 'Error loading provider performance', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, filters, showToast]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    fetchNeedsAttention();
    fetchTrends();
  }, [fetchNeedsAttention, fetchTrends]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const handleRefresh = () => {
    fetchOverview();
    fetchNeedsAttention();
    fetchTrends();
    fetchProviders();
    showToast(
      language === 'hi' ? 'मेट्रिक्स अपडेट हो गए' : 'Performance metrics refreshed',
      'success'
    );
  };

  const handleFilterChange = (updated: Partial<PerformanceFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updated }));
    setPage(1);
  };

  const handleSortChange = (column: string) => {
    if (filters.sortBy === column) {
      setFilters((prev) => ({
        ...prev,
        sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc',
      }));
    } else {
      setFilters((prev) => ({
        ...prev,
        sortBy: column,
        sortOrder: 'desc',
      }));
    }
    setPage(1);
  };

  const handleSelectProvider = (provider: ProviderPerformanceProfile) => {
    setSelectedProvider(provider);
    setIsDetailModalOpen(true);
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const params = new URLSearchParams();
      params.set('timeframe', filters.timeframe);
      if (filters.city) params.set('city', filters.city);
      if (filters.scoreStatus !== 'ALL') params.set('scoreStatus', filters.scoreStatus);
      if (filters.needsAttentionOnly) params.set('needsAttentionOnly', 'true');

      // The export endpoint returns a CSV attachment
      const res = await apiRequest(`/admin/provider-performance/export?${params.toString()}`);
      if (res && typeof res === 'string') {
        const blob = new Blob([res], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `provider-performance-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(
          language === 'hi' ? 'सीएसवी सफलतापूर्वक डाउनलोड किया गया' : 'CSV exported successfully',
          'success'
        );
      } else {
        showToast('Export response received', 'info');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to export CSV', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  return (
    <div style={{ padding: '4px 0 32px 0' }}>
      {/* Title & Headline */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              backgroundColor: isDark ? 'rgba(139, 92, 246, 0.2)' : '#F5F3FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#8B5CF6',
            }}
          >
            <Award size={24} />
          </div>
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: '1.5rem',
                fontWeight: 800,
                color: textPrimary,
                letterSpacing: '-0.02em',
              }}
            >
              {language === 'hi'
                ? 'प्रदाता प्रदर्शन एवं गुणवत्ता प्रबंधन'
                : 'Provider Performance & Quality Management'}
            </h2>
            <p
              style={{
                margin: '2px 0 0 0',
                fontSize: '0.875rem',
                color: textMuted,
              }}
            >
              {language === 'hi'
                ? 'विश्वसनीयता, एसएलए अनुपालन, गुणवत्ता रुझान एवं पारदर्शी परिचालन स्कोरिंग।'
                : 'Enterprise operational intelligence: provider reliability, service quality, SLA performance, and explainable scoring.'}
            </p>
          </div>
        </div>
      </div>

      {/* Real KPIs Summary Cards */}
      <PerformanceSummaryCards
        summary={summary}
        isDark={isDark}
        language={language}
        onFilterNeedsAttention={() =>
          handleFilterChange({ needsAttentionOnly: true })
        }
      />

      {/* Needs Attention Operational Triage */}
      <NeedsAttentionSection
        providers={needsAttentionProviders}
        onSelectProvider={handleSelectProvider}
        isDark={isDark}
        language={language}
      />

      {/* Historical Quality & SLA Trends SVG Chart */}
      <QualityTrendsChart
        trends={trends}
        isDark={isDark}
        language={language}
      />

      {/* Filters & Search Toolbar */}
      <PerformanceFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onRefresh={handleRefresh}
        onExport={handleExportCSV}
        isDark={isDark}
        language={language}
        isExporting={isExporting}
      />

      {/* Provider Performance Table */}
      <PerformanceTable
        providers={providers}
        isLoading={isLoading}
        sortBy={filters.sortBy}
        sortOrder={filters.sortOrder}
        onSortChange={handleSortChange}
        onSelectProvider={handleSelectProvider}
        isDark={isDark}
        language={language}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ marginTop: 20 }}>
          <AdminPagination
            currentPage={page}
            pageSize={limit}
            totalItems={total}
            onPageChange={setPage}
            onPageSizeChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
          />
        </div>
      )}

      {/* Detailed Performance Inspection Modal */}
      <ProviderPerformanceDetailModal
        provider={selectedProvider}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        isDark={isDark}
        language={language}
      />
    </div>
  );
};
