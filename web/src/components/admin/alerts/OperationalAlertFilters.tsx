import React from 'react';
import { Search, RefreshCw, Filter, Play } from 'lucide-react';
import { AlertFilterState, AlertStatus, AlertSeverity, EntityType } from './operationalAlertTypes.js';

interface OperationalAlertFiltersProps {
  filters: AlertFilterState;
  onFilterChange: (newFilters: Partial<AlertFilterState>) => void;
  isDark: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  onEvaluate: () => void;
}

export const OperationalAlertFilters: React.FC<OperationalAlertFiltersProps> = ({
  filters,
  onFilterChange,
  isDark,
  isRefreshing,
  onRefresh,
  onEvaluate,
}) => {
  const statusOptions: { label: string; value: AlertStatus | 'ALL' }[] = [
    { label: 'All Statuses', value: 'ALL' },
    { label: 'Open', value: 'OPEN' },
    { label: 'In Handling', value: 'ACKNOWLEDGED' },
    { label: 'Resolved', value: 'RESOLVED' },
  ];

  return (
    <div
      className="sh-admin-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        borderRadius: 12,
        padding: '14px 18px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        {/* Search Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            backgroundColor: isDark ? '#0B132B' : '#F8FAFC',
            border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
            borderRadius: 8,
            padding: '8px 12px',
            flex: '1 1 280px',
            maxWidth: 420,
          }}
        >
          <Search size={16} color={isDark ? '#94A3B8' : '#64748B'} />
          <input
            type="text"
            placeholder="Search alerts by booking #, provider, or issue..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: isDark ? '#F8FAFC' : '#0F172A',
              fontSize: '0.875rem',
              width: '100%',
            }}
          />
        </div>

        {/* Filter Dropdowns & Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          {/* Severity Dropdown */}
          <select
            value={filters.severity}
            onChange={(e) => onFilterChange({ severity: e.target.value as AlertSeverity | 'ALL' })}
            style={{
              backgroundColor: isDark ? '#0B132B' : '#FFFFFF',
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              color: isDark ? '#F8FAFC' : '#0F172A',
              borderRadius: 8,
              padding: '8px 12px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">🔴 Critical Only</option>
            <option value="WARNING">🟡 Warning Only</option>
            <option value="INFO">🔵 Info Only</option>
          </select>

          {/* Entity Type Dropdown */}
          <select
            value={filters.entityType}
            onChange={(e) => onFilterChange({ entityType: e.target.value as EntityType | 'ALL' })}
            style={{
              backgroundColor: isDark ? '#0B132B' : '#FFFFFF',
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              color: isDark ? '#F8FAFC' : '#0F172A',
              borderRadius: 8,
              padding: '8px 12px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="ALL">All Entities</option>
            <option value="BOOKING">Bookings</option>
            <option value="PROVIDER">Providers</option>
            <option value="PAYMENT">Payments</option>
            <option value="KYC">KYC Review</option>
          </select>

          {/* SLA Check Button */}
          <button
            type="button"
            onClick={onEvaluate}
            disabled={isRefreshing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              color: isDark ? '#F8FAFC' : '#0F172A',
              borderRadius: 8,
              padding: '8px 12px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: isRefreshing ? 'not-allowed' : 'pointer',
            }}
            title="Scan database for SLA breaches now"
          >
            <Play size={14} color="#3B82F6" />
            <span>Evaluate SLAs</span>
          </button>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              color: isDark ? '#F8FAFC' : '#0F172A',
              borderRadius: 8,
              padding: '8px 12px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: isRefreshing ? 'not-allowed' : 'pointer',
            }}
          >
            <RefreshCw size={14} className={isRefreshing ? 'sh-spin' : ''} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Status Segmented Buttons */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingTop: 10 }}>
        {statusOptions.map((opt) => {
          const isSelected = filters.status === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onFilterChange({ status: opt.value })}
              style={{
                border: 'none',
                borderRadius: 6,
                padding: '6px 12px',
                fontSize: '0.8125rem',
                fontWeight: isSelected ? 700 : 500,
                cursor: 'pointer',
                backgroundColor: isSelected
                  ? (isDark ? '#3B82F6' : '#2563EB')
                  : 'transparent',
                color: isSelected ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B'),
                transition: 'background-color 0.15s ease',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
