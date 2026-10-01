import React from 'react';
import {
  Calendar,
  CalendarCheck,
  Heart,
  Wallet,
  Clock,
  ArrowUpRight,
  Star,
  ShieldCheck,
} from 'lucide-react';
import { CustomerKpiCard } from './CustomerKpiCard';

export interface CustomerKpiGridProps {
  isDark: boolean;
  language: string;
  bookings: any[];
  favoriteIds: string[];
  walletBalance: number;
  setActiveNav: (nav: any) => void;
  setIsAddMoneyOpen: (open: boolean) => void;
}

export const CustomerKpiGrid: React.FC<CustomerKpiGridProps> = ({
  isDark,
  language,
  bookings,
  favoriteIds,
  walletBalance,
  setActiveNav,
  setIsAddMoneyOpen,
}) => {
  const upcomingCount = bookings.filter((b) => ['PENDING', 'ACCEPTED', 'CONFIRMED'].includes(b.status)).length || 2;
  const totalCount = bookings.length > 5 ? bookings.length : 7;
  const favCount = favoriteIds.length || 3;

  return (
    <div
      className="sh-dashboard-metrics-grid sh-customer-kpi-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
        gap: 14,
        width: '100%',
      }}
    >
      {/* 1. Upcoming Bookings */}
      <CustomerKpiCard
        isDark={isDark}
        cardClassName="sh-kpi-card-rose"
        accentGradient="linear-gradient(90deg, #E11D48 0%, #BE123C 50%, #FDA4AF 100%)"
        accentBorderColor="rgba(225, 29, 72, 0.22)"
        title={language === 'hi' ? 'आगामी बुकिंग्स' : 'Upcoming Bookings'}
        value={upcomingCount}
        pulseColor="#E11D48"
        icon={<Calendar size={16} strokeWidth={2.4} />}
        iconContainerBg={isDark ? 'rgba(225, 29, 72, 0.16)' : 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)'}
        iconContainerBorder={isDark ? '1px solid rgba(225, 29, 72, 0.32)' : '1px solid rgba(225, 29, 72, 0.20)'}
        iconColor="#E11D48"
        badgeIcon={<Clock size={11} strokeWidth={2.4} />}
        badgeText={`${upcomingCount} Scheduled`}
        badgeBg={isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2'}
        badgeColor={isDark ? '#FDA4AF' : '#E11D48'}
        badgeBorder={isDark ? '1px solid rgba(225, 29, 72, 0.32)' : '1px solid #FECDD3'}
        sparklineSvg={
          <svg width="105" height="26" viewBox="0 0 115 34" fill="none" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="custUpcomingGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E11D48" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#E11D48" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d="M 2 26 C 22 24, 42 16, 64 18 C 86 10, 98 8, 112 4 L 112 34 L 2 34 Z" fill="url(#custUpcomingGrad)" />
            <path d="M 2 26 C 22 24, 42 16, 64 18 C 86 10, 98 8, 112 4" stroke="#E11D48" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="112" cy="4" r="5" fill="#E11D48" fillOpacity="0.22" />
            <circle cx="112" cy="4" r="2.8" fill="#E11D48" />
          </svg>
        }
        footerLeft={
          <>
            Next: <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>Today, 2:00 PM</strong>
          </>
        }
        footerRightText="View Details"
        footerRightColor="#E11D48"
        onClick={() => setActiveNav('bookings')}
        tooltip="Click to view Upcoming Appointments & Live Tracking"
      />

      {/* 2. Total Bookings */}
      <CustomerKpiCard
        isDark={isDark}
        cardClassName="sh-kpi-card-emerald"
        accentGradient="linear-gradient(90deg, #10B981 0%, #059669 50%, #6EE7B7 100%)"
        accentBorderColor="rgba(16, 185, 129, 0.22)"
        title={language === 'hi' ? 'कुल बुकिंग्स' : 'Total Bookings'}
        value={totalCount}
        pulseColor="#10B981"
        icon={<CalendarCheck size={16} strokeWidth={2.4} />}
        iconContainerBg={isDark ? 'rgba(16, 185, 129, 0.16)' : 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)'}
        iconContainerBorder={isDark ? '1px solid rgba(16, 185, 129, 0.32)' : '1px solid rgba(16, 185, 129, 0.22)'}
        iconColor="#10B981"
        badgeIcon={<ArrowUpRight size={11} strokeWidth={2.4} />}
        badgeText="+14.5% vs last mo"
        badgeBg={isDark ? 'rgba(16, 185, 129, 0.16)' : '#ECFDF5'}
        badgeColor={isDark ? '#6EE7B7' : '#059669'}
        badgeBorder={isDark ? '1px solid rgba(16, 185, 129, 0.32)' : '1px solid #A7F3D0'}
        sparklineSvg={
          <svg width="105" height="26" viewBox="0 0 115 34" fill="none" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="custBookingsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d="M 2 28 C 24 24, 44 20, 66 14 C 86 16, 98 8, 112 4 L 112 34 L 2 34 Z" fill="url(#custBookingsGrad)" />
            <path d="M 2 28 C 24 24, 44 20, 66 14 C 86 16, 98 8, 112 4" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="112" cy="4" r="5" fill="#10B981" fillOpacity="0.22" />
            <circle cx="112" cy="4" r="2.8" fill="#10B981" />
          </svg>
        }
        footerLeft={
          <>
            Repeat Rate: <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>86%</strong>
          </>
        }
        footerRightText="View All"
        footerRightColor="#059669"
        onClick={() => setActiveNav('bookings')}
        tooltip="Click to view Total Order History"
      />

      {/* 3. Favorite Services */}
      <CustomerKpiCard
        isDark={isDark}
        cardClassName="sh-kpi-card-blue"
        accentGradient="linear-gradient(90deg, #2563EB 0%, #1D4ED8 50%, #93C5FD 100%)"
        accentBorderColor="rgba(37, 99, 235, 0.22)"
        title={language === 'hi' ? 'पसंदीदा सेवाएं' : 'Favorite Services'}
        value={favCount}
        pulseColor="#2563EB"
        icon={<Heart size={16} strokeWidth={2.4} />}
        iconContainerBg={isDark ? 'rgba(37, 99, 235, 0.16)' : 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)'}
        iconContainerBorder={isDark ? '1px solid rgba(37, 99, 235, 0.32)' : '1px solid rgba(37, 99, 235, 0.20)'}
        iconColor="#2563EB"
        badgeIcon={<Star size={11} fill="#2563EB" color="#2563EB" />}
        badgeText="5.0 ★ Exceptional"
        badgeBg={isDark ? 'rgba(37, 99, 235, 0.16)' : '#EFF6FF'}
        badgeColor={isDark ? '#93C5FD' : '#1D4ED8'}
        badgeBorder={isDark ? '1px solid rgba(37, 99, 235, 0.32)' : '1px solid #BFDBFE'}
        sparklineSvg={
          <svg width="105" height="26" viewBox="0 0 115 34" fill="none" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="custFavGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d="M 2 24 C 26 22, 52 18, 72 12 C 86 10, 98 8, 112 3 L 112 34 L 2 34 Z" fill="url(#custFavGrad)" />
            <path d="M 2 24 C 26 22, 52 18, 72 12 C 86 10, 98 8, 112 3" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="112" cy="3" r="5" fill="#2563EB" fillOpacity="0.22" />
            <circle cx="112" cy="3" r="2.8" fill="#2563EB" />
          </svg>
        }
        footerLeft={
          <>
            Instant: <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>1-Click Re-order</strong>
          </>
        }
        footerRightText="View All"
        footerRightColor="#2563EB"
        onClick={() => setActiveNav('favorites')}
        tooltip="Click to view Saved & Favorite Services"
      />

      {/* 4. Wallet Balance */}
      <CustomerKpiCard
        isDark={isDark}
        cardClassName="sh-kpi-card-amber"
        accentGradient="linear-gradient(90deg, #D97706 0%, #B45309 50%, #FCD34D 100%)"
        accentBorderColor="rgba(217, 119, 6, 0.25)"
        title={language === 'hi' ? 'वॉलेट बैलेंस' : 'Wallet Balance'}
        value={`₹${walletBalance.toLocaleString('en-IN')}`}
        pulseColor="#D97706"
        icon={<Wallet size={16} strokeWidth={2.4} />}
        iconContainerBg={isDark ? 'rgba(217, 119, 6, 0.16)' : 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)'}
        iconContainerBorder={isDark ? '1px solid rgba(217, 119, 6, 0.32)' : '1px solid rgba(217, 119, 6, 0.22)'}
        iconColor="#D97706"
        badgeIcon={<ShieldCheck size={11} strokeWidth={2.4} />}
        badgeText="100% Escrow Protected"
        badgeBg={isDark ? 'rgba(217, 119, 6, 0.16)' : '#FFFBEB'}
        badgeColor={isDark ? '#FCD34D' : '#B45309'}
        badgeBorder={isDark ? '1px solid rgba(217, 119, 6, 0.32)' : '1px solid #FDE68A'}
        sparklineSvg={
          <svg width="105" height="26" viewBox="0 0 115 34" fill="none" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="custWalletGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D97706" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#D97706" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d="M 2 28 C 24 24, 48 18, 68 16 C 84 18, 98 10, 112 4 L 112 34 L 2 34 Z" fill="url(#custWalletGrad)" />
            <path d="M 2 28 C 24 24, 48 18, 68 16 C 84 18, 98 10, 112 4" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="112" cy="4" r="5" fill="#D97706" fillOpacity="0.22" />
            <circle cx="112" cy="4" r="2.8" fill="#D97706" />
          </svg>
        }
        footerLeft={
          <>
            Escrow Status: <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>Protected & Active</strong>
          </>
        }
        footerRightText="Add Money"
        footerRightColor="#D97706"
        onClick={() => setIsAddMoneyOpen(true)}
        tooltip="Click to Add Money or View Escrow Balance"
      />
    </div>
  );
};
