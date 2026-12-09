import React from 'react';
import { Skeleton } from './Skeleton.js';

/**
 * Service Card Shimmer Skeleton matching exact service card layout
 */
export const ServiceCardSkeleton: React.FC = () => {
  return (
    <div
      className="sh-card"
      style={{
        overflow: 'hidden',
        padding: 0,
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid var(--sh-border)',
        backgroundColor: '#FFFFFF',
      }}
    >
      {/* Image Banner Shimmer with Pill */}
      <div style={{ position: 'relative', height: 180, width: '100%' }}>
        <Skeleton width="100%" height="100%" borderRadius="0" />
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <Skeleton width="72px" height="24px" borderRadius="var(--sh-radius-full)" />
        </div>
      </div>

      {/* Content Shimmer */}
      <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <Skeleton width="75%" height="22px" borderRadius="4px" />
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Skeleton width="100%" height="14px" borderRadius="4px" />
            <Skeleton width="85%" height="14px" borderRadius="4px" />
          </div>
        </div>

        {/* Footer Shimmer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--sh-border)',
            paddingTop: 14,
            marginTop: 18,
          }}
        >
          <div>
            <Skeleton width="50px" height="10px" borderRadius="3px" />
            <div style={{ marginTop: 4 }}>
              <Skeleton width="70px" height="22px" borderRadius="4px" />
            </div>
          </div>
          <Skeleton width="90px" height="36px" borderRadius="var(--sh-radius-md)" />
        </div>
      </div>
    </div>
  );
};

/**
 * Category Card Shimmer Skeleton matching category catalog layout
 */
export const CategoryCardSkeleton: React.FC = () => {
  return (
    <div
      className="sh-card"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: 22,
        border: '1px solid var(--sh-border)',
        backgroundColor: '#FFFFFF',
      }}
    >
      <Skeleton width="58px" height="58px" borderRadius="var(--sh-radius-md)" />
      <div style={{ flex: 1 }}>
        <Skeleton width="60%" height="18px" borderRadius="4px" />
        <div style={{ marginTop: 8 }}>
          <Skeleton width="90%" height="12px" borderRadius="4px" />
        </div>
      </div>
    </div>
  );
};

/**
 * Package Combo Card Shimmer Skeleton matching combo deals layout
 */
export const PackageCardSkeleton: React.FC = () => {
  return (
    <div
      className="sh-card"
      style={{
        overflow: 'hidden',
        padding: 0,
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid var(--sh-border)',
        backgroundColor: '#FFFFFF',
      }}
    >
      <div style={{ position: 'relative', height: 180, width: '100%' }}>
        <Skeleton width="100%" height="100%" borderRadius="0" />
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          <Skeleton width="95px" height="24px" borderRadius="var(--sh-radius-full)" />
        </div>
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <Skeleton width="65px" height="24px" borderRadius="var(--sh-radius-full)" />
        </div>
      </div>

      <div style={{ padding: 22, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <Skeleton width="80%" height="20px" borderRadius="4px" />
          <div style={{ marginTop: 6 }}>
            <Skeleton width="55%" height="14px" borderRadius="4px" />
          </div>
          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Skeleton width="90%" height="14px" borderRadius="4px" />
            <Skeleton width="85%" height="14px" borderRadius="4px" />
            <Skeleton width="75%" height="14px" borderRadius="4px" />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--sh-border)',
            paddingTop: 14,
            marginTop: 20,
          }}
        >
          <Skeleton width="80px" height="26px" borderRadius="4px" />
          <Skeleton width="105px" height="36px" borderRadius="var(--sh-radius-md)" />
        </div>
      </div>
    </div>
  );
};

/**
 * Booking Card Shimmer Skeleton matching exact booking item layout
 */
export const BookingCardSkeleton: React.FC = () => {
  return (
    <div
      className="sh-card"
      style={{
        padding: '20px 24px',
        borderRadius: 'var(--sh-radius-lg)',
        border: '1px solid var(--sh-border)',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
      }}
    >
      {/* Top Header: Status pill + Booking Number */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--sh-border)', paddingBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Skeleton width="90px" height="26px" borderRadius="var(--sh-radius-full)" />
          <Skeleton width="120px" height="18px" borderRadius="4px" />
        </div>
        <Skeleton width="110px" height="16px" borderRadius="4px" />
      </div>

      {/* Main Content: Avatar + Service Info + Pricing */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 240 }}>
          <Skeleton width="56px" height="56px" borderRadius="var(--sh-radius-md)" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
            <Skeleton width="60%" height="20px" borderRadius="4px" />
            <Skeleton width="45%" height="14px" borderRadius="4px" />
            <Skeleton width="70%" height="13px" borderRadius="4px" />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <Skeleton width="85px" height="24px" borderRadius="4px" />
          <Skeleton width="65px" height="18px" borderRadius="var(--sh-radius-full)" />
        </div>
      </div>

      {/* Bottom Actions Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--sh-border)', paddingTop: 14 }}>
        <Skeleton width="100px" height="34px" borderRadius="var(--sh-radius-md)" />
        <Skeleton width="120px" height="34px" borderRadius="var(--sh-radius-md)" />
      </div>
    </div>
  );
};

/**
 * Provider Card Shimmer Skeleton matching verified specialist cards
 */
export const ProviderCardSkeleton: React.FC = () => {
  return (
    <div
      className="sh-card"
      style={{
        padding: 22,
        borderRadius: 'var(--sh-radius-lg)',
        border: '1px solid var(--sh-border)',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Skeleton width="54px" height="54px" borderRadius="var(--sh-radius-full)" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Skeleton width="70%" height="18px" borderRadius="4px" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Skeleton width="45px" height="16px" borderRadius="var(--sh-radius-full)" />
            <Skeleton width="80px" height="14px" borderRadius="4px" />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <Skeleton width="75px" height="22px" borderRadius="var(--sh-radius-full)" />
        <Skeleton width="90px" height="22px" borderRadius="var(--sh-radius-full)" />
        <Skeleton width="65px" height="22px" borderRadius="var(--sh-radius-full)" />
      </div>

      <div style={{ borderTop: '1px solid var(--sh-border)', paddingTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Skeleton width="70px" height="16px" borderRadius="4px" />
        <Skeleton width="110px" height="36px" borderRadius="var(--sh-radius-md)" />
      </div>
    </div>
  );
};

/**
 * Stat Card Shimmer Skeleton matching Admin & Provider Dashboard KPI Cards
 */
export const StatCardSkeleton: React.FC = () => {
  return (
    <div
      className="sh-card"
      style={{
        padding: '22px 24px',
        borderRadius: 'var(--sh-radius-lg)',
        border: '1px solid var(--sh-border)',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 125,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Skeleton width="55%" height="15px" borderRadius="4px" />
        <Skeleton width="36px" height="36px" borderRadius="var(--sh-radius-md)" />
      </div>
      <div style={{ margin: '14px 0 10px 0' }}>
        <Skeleton width="45%" height="32px" borderRadius="6px" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Skeleton width="60px" height="18px" borderRadius="var(--sh-radius-full)" />
        <Skeleton width="80px" height="12px" borderRadius="4px" />
      </div>
    </div>
  );
};

/**
 * Address Card Shimmer Skeleton matching Saved Addresses Page
 */
export const AddressCardSkeleton: React.FC = () => {
  return (
    <div
      className="sh-card"
      style={{
        padding: 20,
        borderRadius: 'var(--sh-radius-lg)',
        border: '1px solid var(--sh-border)',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Skeleton width="75px" height="22px" borderRadius="var(--sh-radius-full)" />
        <Skeleton width="60px" height="16px" borderRadius="4px" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '4px 0' }}>
        <Skeleton width="90%" height="15px" borderRadius="4px" />
        <Skeleton width="65%" height="14px" borderRadius="4px" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: '1px solid var(--sh-border)', paddingTop: 12, marginTop: 4 }}>
        <Skeleton width="60px" height="28px" borderRadius="var(--sh-radius-md)" />
        <Skeleton width="60px" height="28px" borderRadius="var(--sh-radius-md)" />
      </div>
    </div>
  );
};

/**
 * Notification Item Shimmer Skeleton
 */
export const NotificationItemSkeleton: React.FC = () => {
  return (
    <div
      style={{
        padding: '16px 20px',
        borderRadius: 'var(--sh-radius-md)',
        border: '1px solid var(--sh-border)',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <Skeleton width="42px" height="42px" borderRadius="var(--sh-radius-full)" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Skeleton width="60%" height="16px" borderRadius="4px" />
        <Skeleton width="85%" height="13px" borderRadius="4px" />
      </div>
      <Skeleton width="50px" height="12px" borderRadius="4px" />
    </div>
  );
};

/**
 * Large Chart Console Shimmer Skeleton
 */
export const ChartConsoleSkeleton: React.FC = () => {
  return (
    <div
      className="sh-card"
      style={{
        borderRadius: 20,
        padding: '26px 28px',
        border: '1px solid var(--sh-border, #E2E8F0)',
        backgroundColor: 'var(--sh-bg-card, #FFFFFF)',
        marginBottom: 28,
        boxShadow: '0 2px 4px rgba(0,0,0,0.02), 0 10px 24px -4px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Skeleton width="44px" height="44px" borderRadius="14px" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Skeleton width="240px" height="20px" borderRadius="6px" />
            <Skeleton width="180px" height="13px" borderRadius="4px" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Skeleton width="95px" height="34px" borderRadius="9px" />
          <Skeleton width="110px" height="34px" borderRadius="9px" />
          <Skeleton width="95px" height="34px" borderRadius="9px" />
          <Skeleton width="120px" height="34px" borderRadius="9px" />
        </div>
      </div>

      {/* Shimmer Bar / Wave Canvas */}
      <div
        style={{
          height: 240,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 16,
          padding: '24px 20px 16px 20px',
          backgroundColor: 'var(--sh-bg-surface, #F8FAFC)',
          borderRadius: 16,
          border: '1px solid var(--sh-border, #EEF2F6)',
        }}
      >
        {[55, 30, 80, 68, 48, 72, 32, 12, 58, 96, 56, 46].map((pct, idx) => (
          <div key={idx} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
            <Skeleton width="100%" height={`${pct}%`} borderRadius="6px 6px 0 0" />
            <Skeleton width="26px" height="11px" borderRadius="3px" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Enterprise Table Rows Shimmer Skeleton
 */
export const TableRowsSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div
      className="sh-card"
      style={{
        borderRadius: 20,
        padding: '24px 26px',
        border: '1px solid var(--sh-border, #E2E8F0)',
        backgroundColor: 'var(--sh-bg-card, #FFFFFF)',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02), 0 10px 24px -4px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <Skeleton width="200px" height="22px" borderRadius="6px" />
        <Skeleton width="220px" height="36px" borderRadius="10px" />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 18px',
              borderRadius: 12,
              backgroundColor: 'var(--sh-bg-surface, #F8FAFC)',
              border: '1px solid var(--sh-border, #EEF2F6)',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 200 }}>
              <Skeleton width="38px" height="38px" borderRadius="10px" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <Skeleton width="140px" height="14px" borderRadius="4px" />
                <Skeleton width="90px" height="11px" borderRadius="3px" />
              </div>
            </div>
            <Skeleton width="110px" height="14px" borderRadius="4px" />
            <Skeleton width="75px" height="22px" borderRadius="9999px" />
            <Skeleton width="85px" height="16px" borderRadius="4px" />
            <Skeleton width="65px" height="28px" borderRadius="8px" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Complete Full-Page Dashboard Shimmer Skeleton
 */
export const DashboardFullPageSkeleton: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      {/* 1. Top 4 Metric Cards */}
      <div className="sh-dashboard-metrics-grid">
        {[1, 2, 3, 4].map((n) => (
          <StatCardSkeleton key={n} />
        ))}
      </div>

      {/* 2. Full Chart Console */}
      <ChartConsoleSkeleton />

      {/* 3. Full Table Rows */}
      <TableRowsSkeleton rows={4} />
    </div>
  );
};


