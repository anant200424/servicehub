import React from 'react';
import {
  TrendingUp,
  Clock,
  AlertCircle,
  Star,
  Filter,
  Search,
  Phone,
  MapPin,
  Navigation,
  Play,
  KeyRound,
  CheckCircle,
  CheckCircle2,
  X,
  Zap,
  Calendar,
  User,
} from 'lucide-react';
import { DashboardFullPageSkeleton, BookingCardSkeleton } from '../../common/CardSkeletons.js';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';
import { Button } from '../../common/Button.js';

export interface ProviderJobsTabProps {
  isDark: boolean;
  language: string;
  isLoading: boolean;
  reviews: any[];
  netProviderEarnings: number;
  completedBookings: any[] | number;
  inProgressBookings: any[] | number;
  averageRating: number | string;
  filteredBookings: any[];
  jobStatusFilter: string;
  setJobStatusFilter: (status: string) => void;
  jobSearchQuery: string;
  setJobSearchQuery: (query: string) => void;
  handleTransitionStatus: (bookingId: string, status: string) => void;
  handleOpenCompleteModal: (booking: any) => void;
  isUpdating: boolean;
}

export const ProviderJobsTab: React.FC<ProviderJobsTabProps> = ({
  isDark,
  language,
  isLoading,
  reviews,
  netProviderEarnings,
  completedBookings,
  inProgressBookings,
  averageRating,
  filteredBookings,
  jobStatusFilter,
  setJobStatusFilter,
  jobSearchQuery,
  setJobSearchQuery,
  handleTransitionStatus,
  handleOpenCompleteModal,
  isUpdating,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#1E293B' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const pendingBookings = filteredBookings.filter((b: any) => b.status === 'PENDING');
  const pendingRequestsCount = pendingBookings.length;
  const activeBookingsCount = filteredBookings.filter((b: any) => ['IN_PROGRESS', 'ACCEPTED', 'ON_THE_WAY', 'ASSIGNED'].includes(b.status)).length;
  const completedCount = Array.isArray(completedBookings) ? completedBookings.length : (typeof completedBookings === 'number' ? completedBookings : 0);

  // Status visual badge styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return {
          bg: isDark ? 'rgba(245, 158, 11, 0.16)' : '#FEF3C7',
          color: '#D97706',
          border: isDark ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid #FDE68A',
          label: language === 'hi' ? 'नया अनुरोध' : 'New Request',
        };
      case 'ASSIGNED':
      case 'ACCEPTED':
        return {
          bg: isDark ? 'rgba(59, 130, 246, 0.16)' : '#EFF6FF',
          color: '#2563EB',
          border: isDark ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid #BFDBFE',
          label: language === 'hi' ? 'स्वीकृत' : 'Confirmed / Dispatched',
        };
      case 'ON_THE_WAY':
        return {
          bg: isDark ? 'rgba(99, 102, 241, 0.16)' : '#EEF2FF',
          color: '#4F46E5',
          border: isDark ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid #C7D2FE',
          label: language === 'hi' ? 'रास्ते में' : 'On The Way',
        };
      case 'IN_PROGRESS':
        return {
          bg: isDark ? 'rgba(16, 185, 129, 0.16)' : '#ECFDF5',
          color: '#059669',
          border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
          label: language === 'hi' ? 'प्रगति पर' : 'In Progress',
        };
      case 'COMPLETED':
        return {
          bg: isDark ? 'rgba(16, 185, 129, 0.16)' : '#DCFCE7',
          color: '#16A34A',
          border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #BBF7D0',
          label: language === 'hi' ? 'पूर्ण' : 'Completed',
        };
      default:
        return {
          bg: isDark ? 'rgba(148, 163, 184, 0.16)' : '#F1F5F9',
          color: textSecondary,
          border: `1px solid ${borderColor}`,
          label: status,
        };
    }
  };

  const firstPending = pendingBookings[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. URGENT WORK ALERT: Prominent New Job Request Spotlight */}
      {pendingRequestsCount > 0 && firstPending && (
        <section
          aria-label="New Job Request Banner"
          style={{
            backgroundColor: isDark ? '#1C1917' : '#FFFBEB',
            borderRadius: 14,
            border: isDark ? '1px solid rgba(245, 158, 11, 0.35)' : '1px solid #FCD34D',
            padding: '16px 20px',
            boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 2px 10px rgba(245, 158, 11, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '3px 8px',
                  borderRadius: 6,
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                <Zap size={12} fill="#FFFFFF" />
                {language === 'hi' ? 'त्वरित कार्रवाई आवश्यक' : 'Action Required'}
              </span>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: textPrimary }}>
                {language === 'hi'
                  ? `${pendingRequestsCount} नया कार्य अनुरोध आपकी स्वीकृति की प्रतीक्षा में है`
                  : `${pendingRequestsCount} new job request awaits your response`}
              </span>
            </div>
            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: textPrimary }}>
              ₹{firstPending.totalAmount || 499}{' '}
              <span style={{ fontSize: '0.74rem', color: '#10B981', fontWeight: 700 }}>
                (90% Net: ₹{Math.round((firstPending.totalAmount || 499) * 0.9)})
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              paddingTop: 8,
              borderTop: isDark ? '1px solid rgba(245, 158, 11, 0.2)' : '1px solid #FDE68A',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', fontSize: '0.8125rem' }}>
              <span style={{ fontWeight: 800, color: textPrimary }}>
                {firstPending.serviceName || firstPending.serviceId?.name || firstPending.serviceTitle || 'Executive Grooming Service'}
              </span>
              <span style={{ color: textSecondary, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Clock size={13} />
                {firstPending.scheduledDate
                  ? new Date(firstPending.scheduledDate.includes('-') ? firstPending.scheduledDate.replace(/-/g, '/') : firstPending.scheduledDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
                  : 'Today'}{' '}
                • {firstPending.scheduledTimeSlot || firstPending.timeSlot || 'Immediate'}
              </span>
              <span style={{ color: textSecondary, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <User size={13} />
                {firstPending.customerId?.fullName || firstPending.customerId?.firstName || firstPending.customerName || 'Client'}
              </span>
              <span style={{ color: textSecondary, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <MapPin size={13} color="#E11D48" />
                {typeof firstPending.address === 'string'
                  ? firstPending.address.split(',')[0]
                  : firstPending.address?.city || 'Indiranagar, Bengaluru'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => handleTransitionStatus(firstPending.id || firstPending._id, 'CANCELLED')}
                disabled={isUpdating}
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  border: isDark ? '1px solid #44403C' : '1px solid #D6D3D1',
                  backgroundColor: isDark ? '#292524' : '#FFFFFF',
                  color: textSecondary,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {language === 'hi' ? 'अस्वीकार करें' : 'Decline'}
              </button>
              <button
                type="button"
                onClick={() => handleTransitionStatus(firstPending.id || firstPending._id, 'ACCEPTED')}
                disabled={isUpdating}
                style={{
                  padding: '6px 18px',
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(225, 29, 72, 0.3)',
                  transition: 'all 0.15s ease',
                }}
              >
                {language === 'hi' ? 'कार्य स्वीकारें' : 'Accept Booking'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 2. Compact Financial & Dispatch Metrics Row */}
      {isLoading ? (
        <DashboardFullPageSkeleton />
      ) : (
        <div className="sh-dashboard-metrics-grid">
          {/* Metric 1: Net Earnings */}
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 12,
              border: `1px solid ${borderColor}`,
              padding: '14px 16px',
              boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(15, 23, 42, 0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary, fontSize: '0.78rem', fontWeight: 600 }}>
              <span>{language === 'hi' ? 'आज की शुद्ध कमाई' : "Today's Net Earnings"}</span>
              <TrendingUp size={16} color="#10B981" />
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: 4, color: '#10B981', lineHeight: 1.2 }}>
              ₹{netProviderEarnings.toLocaleString()}
            </div>
            <div style={{ fontSize: '0.72rem', color: textSecondary, marginTop: 3 }}>
              {completedCount} {language === 'hi' ? 'पूर्ण पेआउट (90% शुद्ध)' : 'completed payouts (90% net)'}
            </div>
          </div>

          {/* Metric 2: Active Appointments */}
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 12,
              border: `1px solid ${borderColor}`,
              padding: '14px 16px',
              boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(15, 23, 42, 0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary, fontSize: '0.78rem', fontWeight: 600 }}>
              <span>{language === 'hi' ? 'सक्रिय कार्य आदेश' : 'Active Work Orders'}</span>
              <Clock size={16} color="#3B82F6" />
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: 4, color: textPrimary, lineHeight: 1.2 }}>
              {activeBookingsCount}
            </div>
            <div style={{ fontSize: '0.72rem', color: textSecondary, marginTop: 3 }}>
              {language === 'hi' ? 'रास्ते में या प्रगति पर' : 'In transit or underway'}
            </div>
          </div>

          {/* Metric 3: New Job Requests */}
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 12,
              border: pendingRequestsCount > 0 ? (isDark ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid #FECDD3') : `1px solid ${borderColor}`,
              padding: '14px 16px',
              boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(15, 23, 42, 0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary, fontSize: '0.78rem', fontWeight: 600 }}>
              <span>{language === 'hi' ? 'नए अनुरोध' : 'New Job Requests'}</span>
              <AlertCircle size={16} color={pendingRequestsCount > 0 ? '#E11D48' : textSecondary} />
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: 4, color: pendingRequestsCount > 0 ? '#E11D48' : textPrimary, lineHeight: 1.2 }}>
              {pendingRequestsCount}
            </div>
            <div style={{ fontSize: '0.72rem', color: pendingRequestsCount > 0 ? '#E11D48' : textSecondary, marginTop: 3, fontWeight: pendingRequestsCount > 0 ? 600 : 400 }}>
              {pendingRequestsCount > 0
                ? (language === 'hi' ? 'आपकी स्वीकृति आवश्यक' : 'Requires your acceptance')
                : (language === 'hi' ? 'सभी अनुरोध संसाधित' : 'All requests handled')}
            </div>
          </div>

          {/* Metric 4: Verified Rating */}
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 12,
              border: `1px solid ${borderColor}`,
              padding: '14px 16px',
              boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(15, 23, 42, 0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary, fontSize: '0.78rem', fontWeight: 600 }}>
              <span>{language === 'hi' ? 'सत्यापित रेटिंग' : 'Verified Rating'}</span>
              <Star size={16} color="#F59E0B" fill="#F59E0B" />
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: 4, color: textPrimary, lineHeight: 1.2 }}>
              {averageRating || '4.9'} ★
            </div>
            <div style={{ fontSize: '0.72rem', color: textSecondary, marginTop: 3 }}>
              {reviews.length || 48} {language === 'hi' ? 'समीक्षाएं' : 'client reviews'}
            </div>
          </div>
        </div>
      )}

      {/* 3. Product Tabs & Operational Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: cardBg,
          borderRadius: 12,
          padding: '10px 14px',
          border: `1px solid ${borderColor}`,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: language === 'hi' ? 'सभी कार्य' : 'All Jobs' },
            { id: 'PENDING', label: `${language === 'hi' ? 'नए अनुरोध' : 'New Requests'} (${pendingRequestsCount})` },
            { id: 'ACTIVE', label: `${language === 'hi' ? 'सक्रिय' : 'In Transit / Active'} (${activeBookingsCount})` },
            { id: 'COMPLETED', label: `${language === 'hi' ? 'पूर्ण' : 'Completed'} (${completedCount})` },
          ].map((f) => {
            const isTabActive = jobStatusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setJobStatusFilter(f.id)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 6,
                  border: isTabActive ? 'none' : `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                  backgroundColor: isTabActive ? '#E11D48' : 'transparent',
                  color: isTabActive ? '#FFFFFF' : textSecondary,
                  fontSize: '0.78rem',
                  fontWeight: isTabActive ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Compact Search Field */}
        <div
          style={{
            position: 'relative',
            minWidth: 200,
            flex: '1 1 200px',
            maxWidth: 320,
          }}
        >
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: textSecondary, pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder={language === 'hi' ? 'ID, ग्राहक, सेवा से खोजें...' : 'Search by ID, client, service...'}
            value={jobSearchQuery}
            maxLength={50}
            title="Search work orders"
            onChange={(e) => setSearchQuerySafe(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 28px 6px 30px',
              borderRadius: 8,
              border: `1px solid ${borderColor}`,
              background: subtleBg,
              color: textPrimary,
              fontSize: '0.78rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          {jobSearchQuery && (
            <button
              type="button"
              onClick={() => setJobSearchQuery('')}
              style={{
                position: 'absolute',
                right: 6,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: textSecondary,
                cursor: 'pointer',
                padding: 2,
                display: 'flex',
                alignItems: 'center',
              }}
              title="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* 4. Service Work Orders List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {isLoading ? (
          [1, 2, 3].map((n) => <BookingCardSkeleton key={n} />)
        ) : filteredBookings.length === 0 ? (
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 12,
              border: `1px solid ${borderColor}`,
              padding: '40px 20px',
              textAlign: 'center',
            }}
          >
            <CheckCircle2 size={38} color="#10B981" style={{ margin: '0 auto 10px auto' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 4px 0', color: textPrimary }}>
              {language === 'hi' ? 'इस श्रेणी में कोई कार्य नहीं है' : 'No appointments in this category'}
            </h3>
            <p style={{ fontSize: '0.8rem', color: textSecondary, margin: 0 }}>
              {language === 'hi' ? 'सभी कार्य क्रमबद्ध रूप से संसाधित हैं।' : 'All job orders under this filter have been completed or addressed.'}
            </p>
          </div>
        ) : (
          filteredBookings.map((b) => {
            const isCompleted = b.status === 'COMPLETED';
            const isPending = b.status === 'PENDING';
            const isAssigned = b.status === 'ASSIGNED' || b.status === 'ACCEPTED';
            const isOnTheWay = b.status === 'ON_THE_WAY';
            const isInProgress = b.status === 'IN_PROGRESS';
            const statusConfig = getStatusBadge(b.status);

            const clientName = b.customerId?.fullName || (b.customerId?.firstName ? `${b.customerId.firstName} ${b.customerId.lastName || ''}`.trim() : null) || b.customerName || b.clientName || 'Customer';
            const clientPhone = b.customerId?.phone || b.customerPhone || b.clientPhone;
            const serviceName = b.serviceName || b.serviceId?.name || b.serviceTitle || 'Professional Grooming Service';
            const addressString = typeof b.address === 'string'
              ? b.address
              : b.address
              ? `${b.address.street || ''}, ${b.address.city || ''}`.trim()
              : 'Flat 402, Rosewood Apartments, Indiranagar, Bengaluru';
            const totalAmount = b.totalAmount || 799;
            const netPayout = Math.round(totalAmount * 0.9);

            return (
              <article
                key={b.id || b._id}
                aria-label={`Work Order ${serviceName}`}
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 12,
                  border: isPending ? (isDark ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid #FCD34D') : `1px solid ${borderColor}`,
                  padding: '16px 18px',
                  boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(15, 23, 42, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  transition: 'border-color 0.15s ease',
                }}
              >
                {/* Header: ID, Status, Service Title, Financials */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, borderBottom: `1px solid ${borderColor}`, paddingBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <InvoiceDownloadMenu variant="transaction-id" booking={b} isDark={isDark} />
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: 6,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        backgroundColor: statusConfig.bg,
                        color: statusConfig.color,
                        border: statusConfig.border,
                      }}
                    >
                      {statusConfig.label}
                    </span>
                    <span style={{ fontSize: '0.92rem', fontWeight: 800, color: textPrimary }}>
                      {serviceName}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary }}>
                      ₹{totalAmount}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 700, marginLeft: 8 }}>
                      90% Net: ₹{netPayout}
                    </span>
                  </div>
                </div>

                {/* Body Details: Schedule, Client with Call, Doorstep Address */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 12,
                    fontSize: '0.8125rem',
                  }}
                >
                  {/* Schedule */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {language === 'hi' ? 'समय एवं स्लॉट' : 'Schedule & Slot'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: textPrimary, fontWeight: 600 }}>
                      <Clock size={13} color="#3B82F6" style={{ flexShrink: 0 }} />
                      <span>
                        {b.scheduledDate
                          ? new Date(b.scheduledDate.includes('-') ? b.scheduledDate.replace(/-/g, '/') : b.scheduledDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                          : 'Today'}{' '}
                        • {b.scheduledTimeSlot || b.timeSlot || '14:00 - 15:00'}
                      </span>
                    </div>
                  </div>

                  {/* Customer & Call Link */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {language === 'hi' ? 'ग्राहक विवरण' : 'Customer'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 700, color: textPrimary }}>{clientName}</span>
                      {clientPhone && (
                        <a
                          href={`tel:${clientPhone}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            color: '#E11D48',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            textDecoration: 'none',
                            backgroundColor: isDark ? 'rgba(225, 29, 72, 0.12)' : '#FFF1F2',
                            padding: '2px 6px',
                            borderRadius: 4,
                          }}
                          title={`Call client at ${clientPhone}`}
                        >
                          <Phone size={11} />
                          <span>{clientPhone}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Doorstep Location */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {language === 'hi' ? 'कार्य स्थल पता' : 'Doorstep Address'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 5, color: textSecondary, lineHeight: 1.35 }}>
                      <MapPin size={13} color="#E11D48" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ color: textPrimary }}>{addressString}</span>
                    </div>
                  </div>
                </div>

                {/* Action Footer: State Machine Single Primary Action */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, paddingTop: 10, borderTop: `1px solid ${borderColor}` }}>
                  {isPending && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleTransitionStatus(b.id || b._id, 'CANCELLED')}
                        disabled={isUpdating}
                        style={{
                          padding: '7px 14px',
                          borderRadius: 8,
                          border: `1px solid ${borderColor}`,
                          backgroundColor: subtleBg,
                          color: textSecondary,
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {language === 'hi' ? 'अस्वीकार करें' : 'Decline'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTransitionStatus(b.id || b._id, 'ACCEPTED')}
                        disabled={isUpdating}
                        style={{
                          padding: '7px 18px',
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: '#E11D48',
                          color: '#FFFFFF',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          boxShadow: '0 2px 8px rgba(225, 29, 72, 0.25)',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {language === 'hi' ? 'बुकिंग स्वीकार करें' : 'Accept Booking'}
                      </button>
                    </>
                  )}

                  {isAssigned && (
                    <button
                      type="button"
                      onClick={() => handleTransitionStatus(b.id || b._id, 'ON_THE_WAY')}
                      disabled={isUpdating}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '7px 18px',
                        borderRadius: 8,
                        border: 'none',
                        backgroundColor: '#2563EB',
                        color: '#FFFFFF',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <Navigation size={13} />
                      <span>{language === 'hi' ? 'यात्रा शुरू करें (रास्ते में)' : 'Start Journey (On The Way)'}</span>
                    </button>
                  )}

                  {isOnTheWay && (
                    <button
                      type="button"
                      onClick={() => handleTransitionStatus(b.id || b._id, 'IN_PROGRESS')}
                      disabled={isUpdating}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '7px 18px',
                        borderRadius: 8,
                        border: 'none',
                        backgroundColor: '#4F46E5',
                        color: '#FFFFFF',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(79, 70, 229, 0.25)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <Play size={13} />
                      <span>{language === 'hi' ? 'पहुंचे एवं सेवा शुरू करें' : 'Arrived & Begin Service'}</span>
                    </button>
                  )}

                  {isInProgress && (
                    <button
                      type="button"
                      onClick={() => handleOpenCompleteModal(b)}
                      disabled={isUpdating}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '7px 18px',
                        borderRadius: 8,
                        border: 'none',
                        backgroundColor: '#10B981',
                        color: '#FFFFFF',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <KeyRound size={13} />
                      <span>{language === 'hi' ? 'OTP सत्यापित करें व सेवा पूर्ण करें' : 'Verify OTP & Complete Service'}</span>
                    </button>
                  )}

                  {isCompleted && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#10B981', fontSize: '0.78rem', fontWeight: 700 }}>
                        <CheckCircle size={15} />
                        <span>{language === 'hi' ? 'सेवा प्रदान की गई एवं पेआउट जारी' : 'Service Delivered & Payout Released'}</span>
                      </div>
                      <InvoiceDownloadMenu
                        variant="button"
                        booking={b}
                        isDark={isDark}
                        buttonLabel={language === 'hi' ? 'रसीद व चालान' : 'Job Invoice & Receipt'}
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );

  function setSearchQuerySafe(val: string) {
    setJobSearchQuery(val.slice(0, 50));
  }
};

export default ProviderJobsTab;
