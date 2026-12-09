import React, { useState, useEffect, useCallback } from 'react';
import { ShieldAlert, Zap, AlertCircle } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient.js';
import { useToast } from '../../common/ToastContext.js';
import { AdminPagination } from '../AdminPagination.js';
import {
  OperationalAlert,
  OperationalAlertSummaryData,
  AlertFilterState,
} from './operationalAlertTypes.js';
import { OperationalAlertSummaryCards } from './OperationalAlertSummaryCards.js';
import { OperationalAlertFilters } from './OperationalAlertFilters.js';
import { OperationalAlertTable } from './OperationalAlertTable.js';
import { OperationalAlertDetailModal } from './OperationalAlertDetailModal.js';

export interface AdminAlertsTabProps {
  isDark?: boolean;
  language?: string;
  onNavigateTab?: (tab: string) => void;
  onOpenBookingDetail?: (booking: any) => void;
  onOpenProviderDetail?: (provider: any) => void;
}

export const AdminAlertsTab: React.FC<AdminAlertsTabProps> = ({
  isDark = false,
  language = 'en',
  onNavigateTab,
  onOpenBookingDetail,
  onOpenProviderDetail,
}) => {
  const { showToast } = useToast();

  // State
  const [alerts, setAlerts] = useState<OperationalAlert[]>([]);
  const [summary, setSummary] = useState<OperationalAlertSummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Filters State
  const [filters, setFilters] = useState<AlertFilterState>({
    status: 'ALL',
    severity: 'ALL',
    entityType: 'ALL',
    search: '',
  });

  // Modal State
  const [selectedAlert, setSelectedAlert] = useState<OperationalAlert | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Fetch alerts from backend
  const fetchAlerts = useCallback(
    async (quiet = false) => {
      if (!quiet) setIsLoading(true);
      else setIsRefreshing(true);
      setError(null);

      try {
        const queryParams = new URLSearchParams({
          page: String(currentPage),
          limit: String(pageSize),
        });

        if (filters.status !== 'ALL') queryParams.set('status', filters.status);
        if (filters.severity !== 'ALL') queryParams.set('severity', filters.severity);
        if (filters.entityType !== 'ALL') queryParams.set('entityType', filters.entityType);
        if (filters.search.trim()) queryParams.set('search', filters.search.trim());

        const [alertsRes, summaryRes] = await Promise.all([
          apiRequest(`/admin/operational-alerts?${queryParams.toString()}`),
          apiRequest('/admin/operational-alerts/summary'),
        ]);

        if (alertsRes.success) {
          setAlerts(alertsRes.data || []);
          if (alertsRes.pagination) {
            setTotalItems(alertsRes.pagination.total);
          }
        }

        if (summaryRes.success && summaryRes.data) {
          setSummary(summaryRes.data);
        }
      } catch (err: any) {
        setError(err?.message || 'Failed to load operational alerts.');
        showToast('Failed to sync operational alert center.', 'error');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [currentPage, pageSize, filters, showToast]
  );

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Periodic polling every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAlerts(true);
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  // Handle SLA evaluation trigger
  const handleEvaluate = async () => {
    setIsRefreshing(true);
    try {
      const res = await apiRequest('/admin/operational-alerts/evaluate', { method: 'POST' });
      if (res.success) {
        showToast(
          `SLA scan complete: ${res.data?.created || 0} alerts created, ${res.data?.resolved || 0} resolved.`,
          'success'
        );
        fetchAlerts(true);
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to trigger SLA scan.', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Handle Acknowledge Action
  const handleAcknowledge = async (alert: OperationalAlert, notes?: string) => {
    try {
      const res = await apiRequest(`/admin/operational-alerts/${alert.id}/acknowledge`, {
        method: 'PATCH',
        body: JSON.stringify({ notes }),
      });
      if (res.success) {
        showToast(`Alert acknowledged: ${alert.title}`, 'success');
        fetchAlerts(true);
      }
    } catch (err: any) {
      showToast(err?.message || 'Could not acknowledge alert.', 'error');
    }
  };

  // Handle Resolve Action
  const handleResolve = async (alert: OperationalAlert, resolutionNotes?: string) => {
    try {
      const res = await apiRequest(`/admin/operational-alerts/${alert.id}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({ resolutionNotes }),
      });
      if (res.success) {
        showToast(`Alert resolved: ${alert.title}`, 'success');
        fetchAlerts(true);
      }
    } catch (err: any) {
      showToast(err?.message || 'Could not resolve alert.', 'error');
    }
  };

  // Handle navigation to related entity
  const handleViewEntity = (alert: OperationalAlert) => {
    if (alert.entityType === 'BOOKING') {
      if (alert.bookingId) {
        onOpenBookingDetail?.(alert.bookingId);
      } else {
        onNavigateTab?.('BOOKINGS');
      }
    } else if (alert.entityType === 'PROVIDER') {
      if (alert.providerId) {
        onOpenProviderDetail?.(alert.providerId);
      } else {
        onNavigateTab?.('PROVIDERS');
      }
    } else if (alert.entityType === 'PAYMENT') {
      onNavigateTab?.('TRANSACTIONS');
    } else if (alert.entityType === 'KYC') {
      onNavigateTab?.('KYC');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%' }}>
      {/* Top Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={22} color="#E11D48" />
            <h2
              style={{
                margin: 0,
                fontSize: '1.375rem',
                fontWeight: 800,
                color: isDark ? '#F8FAFC' : '#0F172A',
              }}
            >
              Operational Alerts
            </h2>
          </div>
          <p
            style={{
              margin: '4px 0 0 0',
              fontSize: '0.875rem',
              color: isDark ? '#94A3B8' : '#64748B',
            }}
          >
            System alerts, SLA notifications, and operational issues requiring review.
          </p>
        </div>

        {summary && summary.critical > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: isDark ? '#37181D' : '#FFE4E6',
              border: '1px solid #FECDD3',
              borderRadius: 8,
              padding: '8px 14px',
              color: '#E11D48',
              fontSize: '0.8125rem',
              fontWeight: 700,
            }}
          >
            <Zap size={16} />
            <span>{summary.critical} Critical Alert{summary.critical > 1 ? 's' : ''} Require Attention</span>
          </div>
        )}
      </div>

      {/* Summary KPI Cards */}
      <OperationalAlertSummaryCards
        summary={summary}
        isDark={isDark}
        onFilterSelect={(selected) => {
          setFilters((prev) => ({ ...prev, ...selected }));
          setCurrentPage(1);
        }}
      />

      {/* Filter Controls */}
      <OperationalAlertFilters
        filters={filters}
        onFilterChange={(newFilters) => {
          setFilters((prev) => ({ ...prev, ...newFilters }));
          setCurrentPage(1);
        }}
        isDark={isDark}
        isRefreshing={isRefreshing}
        onRefresh={() => fetchAlerts(true)}
        onEvaluate={handleEvaluate}
      />

      {/* Alert Table */}
      <OperationalAlertTable
        alerts={alerts}
        isLoading={isLoading}
        isDark={isDark}
        onSelectAlert={(alert) => {
          setSelectedAlert(alert);
          setIsDetailModalOpen(true);
        }}
        onAcknowledge={handleAcknowledge}
        onResolve={handleResolve}
        onViewEntity={handleViewEntity}
      />

      {/* Pagination */}
      {totalItems > 0 && (
        <AdminPagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
        />
      )}

      {/* Detail Modal */}
      <OperationalAlertDetailModal
        alert={selectedAlert}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedAlert(null);
        }}
        isDark={isDark}
        onAcknowledge={handleAcknowledge}
        onResolve={handleResolve}
        onViewEntity={handleViewEntity}
      />
    </div>
  );
};
