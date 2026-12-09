import React, { useState, useRef, useEffect } from 'react';
import { Search, RefreshCw, Plus, ChevronDown } from 'lucide-react';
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

interface CustomFilterSelectProps {
  value: string;
  options: { label: string; value: string }[];
  onChange: (val: string) => void;
  isDark: boolean;
}

const CustomFilterSelect: React.FC<CustomFilterSelectProps> = ({
  value,
  options,
  onChange,
  isDark,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        style={{
          backgroundColor: isDark ? '#0B132B' : '#FFFFFF',
          border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
          color: isDark ? '#F8FAFC' : '#0F172A',
          borderRadius: 8,
          padding: '8px 12px',
          fontSize: '0.8125rem',
          fontWeight: 600,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          outline: 'none',
          transition: 'all 0.15s ease',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#E11D48';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = isDark ? '#334155' : '#CBD5E1';
        }}
      >
        <span>{selectedOption?.label}</span>
        <ChevronDown
          size={12}
          style={{
            opacity: 0.7,
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s ease',
          }}
        />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            zIndex: 9999,
            minWidth: '100%',
            width: 'max-content',
            maxHeight: 240,
            overflowY: 'auto',
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '4px',
            boxShadow: isDark
              ? '0 10px 25px -5px rgba(0, 0, 0, 0.7), 0 4px 12px rgba(0,0,0,0.5)'
              : '0 10px 25px -5px rgba(15, 23, 42, 0.16), 0 4px 12px rgba(15,23,42,0.06)',
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '7px 11px',
                  borderRadius: 6,
                  border: 'none',
                  backgroundColor: isSelected
                    ? (isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F5')
                    : 'transparent',
                  color: isSelected
                    ? '#E11D48'
                    : (isDark ? '#F1F5F9' : '#1E293B'),
                  fontSize: '0.8125rem',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background-color 0.12s ease',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <span style={{ color: '#E11D48', marginLeft: 8, fontSize: '0.75rem' }}>✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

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

  const priorityOptions = [
    { label: 'All Priorities', value: 'ALL' },
    { label: '🔴 Urgent SLA', value: 'URGENT' },
    { label: '🟠 High Priority', value: 'HIGH' },
    { label: '🟡 Medium', value: 'MEDIUM' },
    { label: '🟢 Low', value: 'LOW' },
  ];

  const categoryOptions = [
    { label: 'All Categories', value: 'ALL' },
    { label: 'Booking', value: 'BOOKING' },
    { label: 'Payment', value: 'PAYMENT' },
    { label: 'Service Quality', value: 'SERVICE_QUALITY' },
    { label: 'Provider', value: 'PROVIDER' },
    { label: 'Cancellation', value: 'CANCELLATION' },
    { label: 'Refund', value: 'REFUND' },
    { label: 'KYC', value: 'KYC' },
    { label: 'Account', value: 'ACCOUNT' },
    { label: 'Technical', value: 'TECHNICAL' },
  ];

  const assignmentOptions = [
    { label: 'All Assignments', value: 'ALL' },
    { label: 'Unassigned Only', value: 'UNASSIGNED' },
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
        overflow: 'visible',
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
          <CustomFilterSelect
            value={filters.priority}
            options={priorityOptions}
            onChange={(val) => onFilterChange({ priority: val as any })}
            isDark={isDark}
          />

          {/* Category */}
          <CustomFilterSelect
            value={filters.category}
            options={categoryOptions}
            onChange={(val) => onFilterChange({ category: val as any })}
            isDark={isDark}
          />

          {/* Assignment Filter */}
          <CustomFilterSelect
            value={filters.assignedTo}
            options={assignmentOptions}
            onChange={(val) => onFilterChange({ assignedTo: val as any })}
            isDark={isDark}
          />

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
