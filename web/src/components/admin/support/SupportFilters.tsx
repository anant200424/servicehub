import React from 'react';
import { Search, RefreshCw, Plus } from 'lucide-react';
import {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '../../support/supportTypes.js';

export interface SupportFilterState {
  status: TicketStatus | 'ALL';
  priority: TicketPriority | 'ALL';
  category: TicketCategory | 'ALL';
  assignedTo: string | 'UNASSIGNED' | 'ALL';
  search: string;
}

interface SupportFiltersProps {
  filters: SupportFilterState;
  onFilterChange: (newFilters: Partial<SupportFilterState>) => void;
  isDark: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenCreateModal: () => void;
}

export const SupportFilters: React.FC<SupportFiltersProps> = ({
  filters,
  onFilterChange,
  isDark,
  isRefreshing,
  onRefresh,
  onOpenCreateModal,
}) => {
  const statusOptions: { label: string; value: TicketStatus | 'ALL' }[] = [
    { label: 'All Statuses', value: 'ALL' },
    { label: 'Open', value: 'OPEN' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'Waiting for User', value: 'WAITING_FOR_CUSTOMER' },
    { label: 'Resolved', value: 'RESOLVED' },
    { label: 'Closed', value: 'CLOSED' },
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
        {/* Search */}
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
            placeholder="Search tickets by #SUP-..., subject, or keyword..."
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

        {/* Filter Dropdowns */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          {/* Priority */}
          <select
            value={filters.priority}
            onChange={(e) => onFilterChange({ priority: e.target.value as any })}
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
            <option value="ALL">All Priorities</option>
            <option value="URGENT">🔴 Urgent SLA</option>
            <option value="HIGH">🟠 High Priority</option>
            <option value="MEDIUM">🟡 Medium</option>
            <option value="LOW">🟢 Low</option>
          </select>

          {/* Category */}
          <select
            value={filters.category}
            onChange={(e) => onFilterChange({ category: e.target.value as any })}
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
            <option value="ALL">All Categories</option>
            <option value="BOOKING">Booking</option>
            <option value="PAYMENT">Payment</option>
            <option value="SERVICE_QUALITY">Service Quality</option>
            <option value="PROVIDER">Provider</option>
            <option value="CANCELLATION">Cancellation</option>
            <option value="REFUND">Refund</option>
            <option value="KYC">KYC</option>
            <option value="ACCOUNT">Account</option>
            <option value="TECHNICAL">Technical</option>
          </select>

          {/* Assignment Filter */}
          <select
            value={filters.assignedTo}
            onChange={(e) => onFilterChange({ assignedTo: e.target.value as any })}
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
            <option value="ALL">All Assignments</option>
            <option value="UNASSIGNED">Unassigned Only</option>
          </select>

          {/* Refresh */}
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

          {/* New Ticket */}
          <button
            type="button"
            onClick={onOpenCreateModal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#E11D48',
              border: 'none',
              color: '#FFFFFF',
              borderRadius: 8,
              padding: '8px 14px',
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Plus size={15} />
            <span>New Ticket</span>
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
