import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Users,
  Radio,
  RefreshCw,
  Server,
  Database,
  ShieldCheck,
  CreditCard,
  Layers,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../../../services/apiClient.js';
import { Button } from '../../common/Button.js';
import { useToast } from '../../common/ToastContext.js';
import { BackgroundJobsSection } from './operations/BackgroundJobsSection.js';

export interface AdminOperationsTabProps {
  isDark?: boolean;
  language?: string;
  onNavigateTab?: (tab: string) => void;
  onOpenBookingDetail?: (booking: any) => void;
  onOpenProviderDetail?: (provider: any) => void;
}

export const AdminOperationsTab: React.FC<AdminOperationsTabProps> = ({
  isDark = false,
  language = 'en',
  onNavigateTab,
  onOpenBookingDetail,
}) => {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Real Operational Data States
  const [operationsData, setOperationsData] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [systemHealth, setSystemHealth] = useState<any>(null);
  const [alertFilter, setAlertFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM'>('ALL');

  const fetchOperationsIntelligence = useCallback(async (quiet = false) => {
    if (!quiet) setIsLoading(true);
    else setIsRefreshing(true);
    setError(null);

    try {
      const [opsRes, alertsRes, healthRes] = await Promise.all([
        apiRequest('/admin/operations'),
        apiRequest('/admin/alerts'),
        apiRequest('/admin/system-health'),
      ]);

      if (opsRes.success && opsRes.data) {
        setOperationsData(opsRes.data);
      }
      if (alertsRes.success && Array.isArray(alertsRes.data)) {
        setAlerts(alertsRes.data);
      }
      if (healthRes.success && healthRes.data) {
        setSystemHealth(healthRes.data);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load operational intelligence data. Please try again.');
      showToast('Operational sync notice: Retrying connection.', 'error');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchOperationsIntelligence();
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchOperationsIntelligence(true);
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchOperationsIntelligence]);

  const filteredAlerts = alerts.filter((a) => {
    if (alertFilter === 'ALL') return true;
    return a.severity === alertFilter || (alertFilter === 'HIGH' && a.severity === 'CRITICAL');
  });

  if (isLoading && !operationsData) {
    return (
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ height: 28, width: 220, backgroundColor: isDark ? '#1E293B' : '#E2E8F0', borderRadius: 6, marginBottom: 8 }} />
            <div style={{ height: 14, width: 340, backgroundColor: isDark ? '#1E293B' : '#E2E8F0', borderRadius: 4 }} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} style={{ height: 110, backgroundColor: isDark ? '#1E293B' : '#F1F5F9', borderRadius: 12 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', boxSizing: 'border-box' }}>
      {/* Clean Production Header */}
      <div className="sh-admin-page-header" style={{ marginBottom: 0 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 className="sh-admin-page-title">
              {language === 'hi' ? 'संचालन और सिस्टम स्वास्थ्य' : 'Operations'}
            </h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.14)' : '#ECFDF5',
                color: '#059669',
                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: '0.6875rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {language === 'hi' ? 'सक्रिय' : 'Active'}
            </span>
          </div>
          <p className="sh-admin-page-subtitle">
            {language === 'hi'
              ? 'वास्तविक समय सेवा कार्यप्रवाह, जॉब कतार और सिस्टम स्वास्थ्य'
              : 'Real-time service workflows, job dispatch queues, and system health.'}
          </p>
        </div>

        <div className="sh-admin-page-actions">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchOperationsIntelligence(true)}
            disabled={isRefreshing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.8125rem',
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#CBD5E1',
            }}
          >
            <RefreshCw size={14} className={isRefreshing ? 'sh-spin' : ''} />
            {isRefreshing ? (language === 'hi' ? 'सिंक हो रहा है...' : 'Syncing...') : (language === 'hi' ? 'रिफ्रेश' : 'Refresh')}
          </Button>
        </div>
      </div>

      {/* Error state if API failure */}
      {error && (
        <div
          role="alert"
          style={{
            padding: '14px 18px',
            backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
            border: '1px solid #FECDD3',
            borderRadius: 10,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#B91C1C',
            fontSize: '0.875rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => fetchOperationsIntelligence()}>
            Retry Connection
          </Button>
        </div>
      )}

      {/* Section 1: KPI Telemetry Cards */}
      <div className="sh-admin-ops-kpi-grid">
        {/* Active Bookings */}
        <div
          className="sh-admin-card"
          style={{
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px 0 rgba(15, 23, 42, 0.04)',
            minWidth: 0,
            minHeight: 82,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Active Bookings
            </span>
            <Activity size={15} color="#3B82F6" style={{ flexShrink: 0 }} />
          </div>
          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1 }}>
              {operationsData?.activeBookings ?? 0}
            </div>
            <div style={{ fontSize: '0.70rem', color: '#059669', marginTop: 4, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              ● Currently in execution
            </div>
          </div>
        </div>

        {/* Unassigned / Pending Bookings */}
        <div
          className="sh-admin-card"
          style={{
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px 0 rgba(15, 23, 42, 0.04)',
            minWidth: 0,
            minHeight: 82,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Pending Assignment
            </span>
            <Clock size={15} color="#F59E0B" style={{ flexShrink: 0 }} />
          </div>
          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1 }}>
              {operationsData?.unassignedBookings ?? 0}
            </div>
            <div style={{ fontSize: '0.70rem', color: operationsData?.unassignedBookings > 0 ? '#D97706' : '#64748B', marginTop: 4, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {operationsData?.unassignedBookings > 0 ? '⚠ Awaiting acceptance' : 'Queue cleared'}
            </div>
          </div>
        </div>

        {/* Specialists Online vs Busy */}
        <div
          className="sh-admin-card"
          style={{
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px 0 rgba(15, 23, 42, 0.04)',
            minWidth: 0,
            minHeight: 82,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Specialists Active
            </span>
            <Users size={15} color="#10B981" style={{ flexShrink: 0 }} />
          </div>
          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1 }}>
              {operationsData?.providersOnline ?? 0}
            </div>
            <div style={{ fontSize: '0.70rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <span style={{ color: '#D97706', fontWeight: 700 }}>{operationsData?.providersBusy ?? 0}</span> busy on-site
            </div>
          </div>
        </div>

        {/* Pending KYC Reviews */}
        <div
          className="sh-admin-card"
          onClick={() => onNavigateTab && onNavigateTab('KYC')}
          style={{
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px 0 rgba(15, 23, 42, 0.04)',
            cursor: onNavigateTab ? 'pointer' : 'default',
            transition: 'transform 0.15s ease',
            minWidth: 0,
            minHeight: 82,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Pending KYC
            </span>
            <ShieldCheck size={15} color="#6366F1" style={{ flexShrink: 0 }} />
          </div>
          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1 }}>
              {operationsData?.pendingKyc ?? 0}
            </div>
            <div style={{ fontSize: '0.70rem', color: '#4F46E5', marginTop: 4, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Click to review queue →
            </div>
          </div>
        </div>

        {/* Payment Issues */}
        <div
          className="sh-admin-card"
          style={{
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
            borderRadius: 12,
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
            minWidth: 0,
            minHeight: 82,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#5F6878', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Payment Issues
            </span>
            <CreditCard size={15} color="#DC2626" style={{ flexShrink: 0 }} />
          </div>
          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', lineHeight: 1 }}>
              {operationsData?.paymentIssues ?? 0}
            </div>
            <div style={{ fontSize: '0.70rem', color: operationsData?.paymentIssues > 0 ? '#DC2626' : '#16A34A', marginTop: 4, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {operationsData?.paymentIssues > 0 ? 'Capture failures' : 'Zero gateway faults'}
            </div>
          </div>
        </div>

        {/* Bookings At Risk */}
        <div
          className="sh-admin-card"
          style={{
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: operationsData?.bookingsAtRiskCount > 0 ? '1px solid #DC2626' : isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
            borderRadius: 12,
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
            minWidth: 0,
            minHeight: 82,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#DC2626', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Bookings At Risk
            </span>
            <ShieldAlert size={15} color="#DC2626" style={{ flexShrink: 0 }} />
          </div>
          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', lineHeight: 1 }}>
              {operationsData?.bookingsAtRiskCount ?? 0}
            </div>
            <div style={{ fontSize: '0.70rem', color: '#DC2626', marginTop: 4, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {operationsData?.bookingsAtRiskCount > 0 ? '⚠ SLA breach' : 'Normal dispatch'}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Two-Column Operational Layout */}
      <div className="sh-admin-ops-split-grid">
        {/* Left Column: Operational Alerts Feed */}
        <div
          className="sh-admin-card"
          style={{
            backgroundColor: isDark ? '#111827' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
            borderRadius: 14,
            padding: '20px 22px',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Zap size={16} color="#E91E63" />
              </div>
              <h3 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033' }}>
                Operational Alerts ({filteredAlerts.length})
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('ALERTS')}
                  style={{
                    backgroundColor: isDark ? 'rgba(233, 30, 99, 0.12)' : '#FFF1F5',
                    border: '1px solid rgba(233, 30, 99, 0.25)',
                    color: '#E91E63',
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span>Open SLA Center</span>
                  <ChevronRight size={13} />
                </button>
              )}
              {(['ALL', 'HIGH', 'MEDIUM'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setAlertFilter(filter)}
                  style={{
                    border: 'none',
                    background: alertFilter === filter ? (isDark ? '#334155' : '#E2E8F0') : 'transparent',
                    color: alertFilter === filter ? (isDark ? '#F8FAFC' : '#0F172A') : (isDark ? '#94A3B8' : '#64748B'),
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {filteredAlerts.length === 0 ? (
            <div
              style={{
                padding: '36px 20px',
                textAlign: 'center',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                borderRadius: 10,
                border: isDark ? '1px dashed #334155' : '1px dashed #E2E8F0',
              }}
            >
              <CheckCircle2 size={28} color="#10B981" style={{ margin: '0 auto 8px auto' }} />
              <h4 style={{ margin: '0 0 4px 0', fontSize: '0.875rem', fontWeight: 600, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                No operational alerts
              </h4>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                All platform systems operating within SLA thresholds.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 420, overflowY: 'auto' }}>
              {filteredAlerts.map((alert) => {
                const isHigh = alert.severity === 'HIGH' || alert.severity === 'CRITICAL';
                return (
                  <div
                    key={alert.id}
                    style={{
                      padding: '12px 14px',
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                      borderLeft: isHigh ? '3px solid #DC2626' : '3px solid #D97706',
                      borderRadius: 8,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span
                        style={{
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: isHigh ? '#DC2626' : '#D97706',
                          backgroundColor: isHigh ? 'rgba(220, 38, 38, 0.08)' : 'rgba(217, 119, 6, 0.08)',
                          border: isHigh ? '1px solid rgba(220, 38, 38, 0.2)' : '1px solid rgba(217, 119, 6, 0.2)',
                          padding: '2px 6px',
                          borderRadius: 4,
                          letterSpacing: '0.03em',
                        }}
                      >
                        {alert.severity}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                        {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: isDark ? '#F8FAFC' : '#172033' }}>
                      {alert.message}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Live Infrastructure Health Summary */}
        <div
          className="sh-admin-card"
          style={{
            backgroundColor: isDark ? '#111827' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
            borderRadius: 14,
            padding: '20px 22px',
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(22, 163, 74, 0.12)' : '#ECFDF3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Server size={16} color="#16A34A" />
              </div>
              <h3 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033' }}>
                System Health Summary
              </h3>
            </div>
            {systemHealth && (
              <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#5F6878', fontWeight: 500 }}>
                Uptime: {Math.floor((systemHealth.uptimeSeconds || 0) / 3600)}h {Math.floor(((systemHealth.uptimeSeconds || 0) % 3600) / 60)}m
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {systemHealth?.checks?.map((check: any, idx: number) => {
              const isHealthy = check.status === 'HEALTHY' || check.status === 'OPERATIONAL';
              return (
                <div
                  key={idx}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                    border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                    borderRadius: 8,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#F8FAFC' : '#172033', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {check.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#5F6878', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {check.message}
                    </div>
                  </div>
                  <span
                    style={{
                      flexShrink: 0,
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 6,
                      backgroundColor: isHealthy ? (isDark ? 'rgba(22, 163, 74, 0.16)' : '#ECFDF3') : (isDark ? 'rgba(217, 119, 6, 0.16)' : '#FFF7ED'),
                      color: isHealthy ? '#16A34A' : '#D97706',
                      border: isHealthy ? (isDark ? '1px solid rgba(22, 163, 74, 0.3)' : '1px solid #DCFCE7') : (isDark ? '1px solid rgba(217, 119, 6, 0.3)' : '1px solid #FED7AA'),
                      textTransform: 'uppercase',
                      letterSpacing: '0.03em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {check.status}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Node Process Metrics */}
          {systemHealth?.system && (
            <div
              style={{
                marginTop: 'auto',
                paddingTop: 12,
                borderTop: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 8,
                textAlign: 'center',
              }}
            >
              <div>
                <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block', fontWeight: 500 }}>Heap Memory</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                  {systemHealth.system.heapUsedMb} MB
                </span>
              </div>
              <div>
                <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block', fontWeight: 500 }}>RSS Memory</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                  {systemHealth.system.rssMb} MB
                </span>
              </div>
              <div>
                <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block', fontWeight: 500 }}>Node Engine</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                  {systemHealth.system.nodeVersion}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 2.5: Background Worker & DLQ Telemetry */}
      <BackgroundJobsSection isDark={isDark} language={language} />

      {/* Section 3: Recent Operational Activity Stream */}
      <div
        className="sh-admin-card"
        style={{
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          borderRadius: 14,
          padding: '20px 22px',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: isDark ? 'rgba(59, 130, 246, 0.12)' : '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Radio size={16} color="#2563EB" />
            </div>
            <h3 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
              Recent Operational Activity Stream
            </h3>
          </div>
          <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>
            Unified Audit & Status Log
          </span>
        </div>

        {operationsData?.recentActivity?.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.875rem' }}>
            No recent operational activity recorded.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {operationsData?.recentActivity?.map((act: any) => (
              <div
                key={act.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                  borderRadius: 8,
                  fontSize: '0.8125rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: 4,
                      backgroundColor: act.type === 'AUDIT' ? (isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF') : (isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5'),
                      color: act.type === 'AUDIT' ? '#2563EB' : '#059669',
                      border: act.type === 'AUDIT' ? '1px solid #BFDBFE' : '1px solid #A7F3D0',
                      letterSpacing: '0.02em',
                    }}
                  >
                    {act.resourceType || 'SYSTEM'}
                  </span>
                  <div>
                    <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                      {act.title}
                    </span>
                    <span style={{ color: isDark ? '#94A3B8' : '#64748B', marginLeft: 8, fontSize: '0.75rem' }}>
                      by {act.actor} ({act.actorRole})
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '0.75rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                    {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  {act.resourceType === 'BOOKING' && onOpenBookingDetail && (
                    <button
                      type="button"
                      onClick={() => onOpenBookingDetail({ bookingNumber: act.resourceId })}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#E11D48',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}
                    >
                      Inspect <ChevronRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOperationsTab;
