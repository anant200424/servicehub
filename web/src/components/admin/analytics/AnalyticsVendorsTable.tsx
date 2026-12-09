import React, { useMemo } from 'react';
import { Search, Shield, Star } from 'lucide-react';
import { AnalyticsVendorItem } from './types';
import { DataTable, ColumnDef } from '../../common/DataTable.js';

export interface AnalyticsVendorsTableProps {
  isDark: boolean;
  filteredVendors: AnalyticsVendorItem[];
  providerSearch: string;
  setProviderSearch: (val: string) => void;
}

export const AnalyticsVendorsTable: React.FC<AnalyticsVendorsTableProps> = ({
  isDark,
  filteredVendors,
  providerSearch,
  setProviderSearch,
}) => {
  const columns: ColumnDef<AnalyticsVendorItem>[] = useMemo(() => [
    {
      header: 'Specialist / Vendor',
      render: (vendor) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src={vendor.avatar}
            alt={vendor.name}
            style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }}
          />
          <div>
            <div style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{vendor.name}</span>
              <span title="KYC & Background Verified">
                <Shield size={13} color="#0284C7" />
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B' }}>{vendor.email}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Trade & Domain',
      render: (vendor) => (
        <span style={{ color: isDark ? '#CBD5E1' : '#475569', fontWeight: 600 }}>
          {vendor.trade}
        </span>
      ),
    },
    {
      header: 'Rating & Reviews',
      render: (vendor) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 8px',
              borderRadius: 6,
              backgroundColor: isDark ? 'rgba(217, 119, 6, 0.15)' : '#FFFBEB',
              color: '#F59E0B',
              border: isDark ? '1px solid rgba(245, 158, 11, 0.3)' : 'none',
              fontWeight: 700,
            }}
          >
            <Star size={12} fill="#F59E0B" color="#F59E0B" />
            <span>{vendor.rating}</span>
          </div>
          <span style={{ fontSize: '0.72rem', color: isDark ? '#64748B' : '#94A3B8' }}>({vendor.reviewsCount})</span>
        </div>
      ),
    },
    {
      header: 'Completed Jobs',
      render: (vendor) => (
        <span style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
          {vendor.completedJobs} Jobs
        </span>
      ),
    },
    {
      header: 'Total Payouts',
      render: (vendor) => (
        <span style={{ fontWeight: 800, color: '#10B981' }}>
          ₹{vendor.totalPayout.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      header: 'On-Time SLA',
      render: (vendor) => (
        <span
          style={{
            padding: '3px 8px',
            borderRadius: 6,
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
            color: isDark ? '#34D399' : '#059669',
            border: isDark ? '1px solid rgba(52, 211, 153, 0.3)' : 'none',
            fontWeight: 700,
            fontSize: '0.75rem',
          }}
        >
          {vendor.onTimeSla}
        </span>
      ),
    },
    {
      header: 'Escrow Cleared',
      render: (vendor) => (
        <span style={{ fontWeight: 700, color: isDark ? '#38BDF8' : '#0284C7' }}>
          {vendor.escrowCleared}
        </span>
      ),
    },
  ], [isDark]);

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        borderRadius: 14,
        padding: '22px 24px',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0 }}>
              Specialist Vendor &amp; Provider Fleet (Vendor Info)
            </h3>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: isDark ? '#34D399' : '#059669',
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5',
                border: isDark ? '1px solid rgba(52, 211, 153, 0.3)' : '1px solid #A7F3D0',
                padding: '2px 8px',
                borderRadius: 6,
              }}
            >
              {filteredVendors.length} Verified Partners
            </span>
          </div>
          <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
            Service fulfillment ratings, completed doorstep jobs, escrow payouts, and on-time SLA metrics.
          </p>
        </div>

        <div style={{ position: 'relative', width: 240 }}>
          <Search size={15} color={isDark ? '#64748B' : '#94A3B8'} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search specialist, trade..."
            value={providerSearch}
            onChange={(e) => setProviderSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 34px',
              borderRadius: 8,
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              fontSize: '0.8125rem',
              outline: 'none',
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: isDark ? '#F8FAFC' : '#0F172A',
            }}
          />
        </div>
      </div>

      <DataTable<AnalyticsVendorItem>
        columns={columns}
        data={filteredVendors}
        isDark={isDark}
        rowKey={(vendor: AnalyticsVendorItem) => vendor.id}
        emptyMessage="No matching specialist vendors found."
        cellPadding="14px 16px"
        headerPadding="12px 16px"
      />
    </div>
  );
};

