import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';
import {
  RefundFilterState,
  RefundStatus,
  RefundReason,
  REFUND_REASON_LABELS,
} from './refundTypes.js';

interface RefundFiltersProps {
  filters: RefundFilterState;
  onChange: (updated: Partial<RefundFilterState>) => void;
  onReset: () => void;
  isDark: boolean;
}

export const RefundFilters: React.FC<RefundFiltersProps> = ({
  filters,
  onChange,
  onReset,
  isDark,
}) => {
  const statuses: { value: RefundStatus | 'ALL'; label: string }[] = [
    { value: 'ALL', label: 'All Statuses' },
    { value: 'REQUESTED', label: 'Requested (Pending)' },
    { value: 'UNDER_REVIEW', label: 'Under Review' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'PROCESSING', label: 'Processing (Gateway)' },
    { value: 'PROCESSED', label: 'Processed (Success)' },
    { value: 'FAILED', label: 'Failed' },
    { value: 'REJECTED', label: 'Rejected' },
  ];

  const inputStyle: React.CSSProperties = {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
    borderRadius: 8,
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '0.8125rem',
    padding: '8px 12px',
    outline: 'none',
  };

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        borderRadius: 12,
        padding: '12px 16px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', flex: '1 1 280px', alignItems: 'center', gap: 10 }}>
        {/* Search */}
        <div style={{ position: 'relative', width: '100%', maxWidth: 360 }}>
          <Search
            size={16}
            color={isDark ? '#64748B' : '#94A3B8'}
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Search refund ID, booking, customer..."
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            style={{
              ...inputStyle,
              paddingLeft: 34,
              width: '100%',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Status Dropdown */}
        <select
          value={filters.status}
          onChange={(e) => onChange({ status: e.target.value as any })}
          style={{ ...inputStyle, minWidth: 150 }}
        >
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        {/* Reason Dropdown */}
        <select
          value={filters.reason}
          onChange={(e) => onChange({ reason: e.target.value as any })}
          style={{ ...inputStyle, minWidth: 170 }}
        >
          <option value="ALL">All Reasons</option>
          {Object.entries(REFUND_REASON_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={onReset}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 8,
            border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
            color: isDark ? '#94A3B8' : '#64748B',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
          title="Reset Filters"
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
};
