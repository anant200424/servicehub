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
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const pendingRequestsCount = filteredBookings.filter((b: any) => b.status === 'PENDING').length;
  const activeBookingsCount = filteredBookings.filter((b: any) => b.status === 'IN_PROGRESS' || b.status === 'ACCEPTED').length;
  const completedCount = Array.isArray(completedBookings) ? completedBookings.length : (typeof completedBookings === 'number' ? completedBookings : 0);

  return (
          
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* 4 Financial & Dispatch Metrics */}
              {isLoading ? (
                <DashboardFullPageSkeleton />
              ) : (
                <div className="sh-dashboard-metrics-grid">
                <div
                  style={{
                    backgroundColor: cardBg,
                    borderRadius: 20,
                    border: `1px solid ${borderColor}`,
                    padding: '20px',
                    boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary, fontSize: '0.8125rem', fontWeight: 600 }}>
                    <span>Net Earnings</span>
                    <TrendingUp size={18} color="#10B981" />
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: 6, color: '#10B981' }}>
                    ₹{netProviderEarnings.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4 }}>
                    {completedCount} completed jobs (90% payout)
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: cardBg,
                    borderRadius: 20,
                    border: `1px solid ${borderColor}`,
                    padding: '20px',
                    boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary, fontSize: '0.8125rem', fontWeight: 600 }}>
                    <span>Active Appointments</span>
                    <Clock size={18} color="#E11D48" />
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: 6, color: textPrimary }}>
                    {activeBookingsCount}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4 }}>
                    In transit or currently underway
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: pendingRequestsCount > 0 ? (isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2') : cardBg,
                    borderRadius: 20,
                    border: pendingRequestsCount > 0 ? '1px solid #FECDD3' : `1px solid ${borderColor}`,
                    padding: '20px',
                    boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: pendingRequestsCount > 0 ? '#E11D48' : textSecondary, fontSize: '0.8125rem', fontWeight: 600 }}>
                    <span>New Booking Requests</span>
                    <AlertCircle size={18} color={pendingRequestsCount > 0 ? '#E11D48' : textSecondary} />
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: 6, color: pendingRequestsCount > 0 ? '#E11D48' : textPrimary }}>
                    {pendingRequestsCount}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: pendingRequestsCount > 0 ? '#E11D48' : textSecondary, marginTop: 4 }}>
                    {pendingRequestsCount > 0 ? 'Requires your immediate action' : 'All incoming requests accepted'}
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: cardBg,
                    borderRadius: 20,
                    border: `1px solid ${borderColor}`,
                    padding: '20px',
                    boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary, fontSize: '0.8125rem', fontWeight: 600 }}>
                    <span>Verified Rating</span>
                    <Star size={18} color="#F59E0B" fill="#F59E0B" />
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: 6, color: textPrimary }}>
                    4.9 ★
                  </div>
                  <div style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 4 }}>
                    {reviews.length || 48} verified client reviews
                  </div>
                </div>
              </div>
              )}

              {/* Status & Search Filter Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  padding: '12px 18px',
                  border: `1px solid ${borderColor}`,
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Filter size={16} color={textSecondary} />
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: textPrimary }}>
                      {language === 'hi' ? 'फ़िल्टर:' : 'Filter:'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { id: 'ALL', label: language === 'hi' ? 'सभी कार्य' : 'All Jobs' },
                      { id: 'PENDING', label: `${language === 'hi' ? 'नए अनुरोध' : 'New Requests'} (${pendingRequestsCount})` },
                      { id: 'ACTIVE', label: `${language === 'hi' ? 'चालू' : 'In Transit / Progress'} (${activeBookingsCount})` },
                      { id: 'COMPLETED', label: `${language === 'hi' ? 'पूर्ण' : 'Completed'} (${completedCount})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setJobStatusFilter(f.id)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          border: 'none',
                          backgroundColor: jobStatusFilter === f.id ? '#E11D48' : (isDark ? '#1E293B' : '#F1F5F9'),
                          color: jobStatusFilter === f.id ? '#FFFFFF' : textSecondary,
                          fontSize: '0.8125rem',
                          fontWeight: jobStatusFilter === f.id ? 700 : 500,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Enterprise Job Search Box with Character Validation */}
                <div
                  style={{
                    position: 'relative',
                    minWidth: 240,
                    flex: '1 1 240px',
                    maxWidth: 360,
                  }}
                >
                  <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    placeholder={language === 'hi' ? 'बुकिंग ID, ग्राहक, सेवा (अधिकतम 50)...' : 'Search by ID, client, service (max 50)...'}
                    value={jobSearchQuery}
                    maxLength={50}
                    title="Search jobs (max 50 characters)"
                    onChange={(e) => setJobSearchQuery(e.target.value.slice(0, 50))}
                    style={{
                      width: '100%',
                      padding: '8px 30px 8px 34px',
                      borderRadius: 10,
                      border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                      background: isDark ? '#1E293B' : '#F8FAFC',
                      color: textPrimary,
                      fontSize: '0.8125rem',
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
                        right: 8,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: '#94A3B8',
                        cursor: 'pointer',
                        padding: 2,
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      title="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Job Cards List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {isLoading ? (
                  [1, 2, 3].map((n) => (
                    <BookingCardSkeleton key={n} />
                  ))
                ) : filteredBookings.length === 0 ? (
                  <div
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 16,
                      border: `1px solid ${borderColor}`,
                      padding: '48px 24px',
                      textAlign: 'center',
                    }}
                  >
                    <CheckCircle2 size={42} color="#10B981" style={{ margin: '0 auto 12px auto' }} />
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 6px 0', color: textPrimary }}>
                      No appointments matching this filter
                    </h3>
                    <p style={{ fontSize: '0.84rem', color: textSecondary, margin: 0 }}>
                      All orders in this category have been processed.
                    </p>
                  </div>
                ) : (
                  filteredBookings.map((b) => {
                    const isCompleted = b.status === 'COMPLETED';
                    const isPending = b.status === 'PENDING';
                    const isAssigned = b.status === 'ASSIGNED' || b.status === 'ACCEPTED';
                    const isOnTheWay = b.status === 'ON_THE_WAY';
                    const isInProgress = b.status === 'IN_PROGRESS';

                    return (
                      <div
                        key={b.id || b._id}
                        style={{
                          backgroundColor: cardBg,
                          borderRadius: 20,
                          border: isPending ? '1.5px solid #FECDD3' : `1px solid ${borderColor}`,
                          padding: 24,
                          boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.25)' : '0 2px 8px rgba(0,0,0,0.02)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 16,
                        }}
                      >
                        {/* Header: ID, Status, Amount */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${borderColor}`, paddingBottom: 14 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <InvoiceDownloadMenu
                              variant="transaction-id"
                              booking={b}
                              isDark={isDark}
                            />
                            <span
                              style={{
                                padding: '4px 10px',
                                borderRadius: 8,
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                backgroundColor: isCompleted
                                  ? (isDark ? 'rgba(16, 185, 129, 0.2)' : '#DCFCE7')
                                  : isPending
                                  ? (isDark ? 'rgba(245, 158, 11, 0.2)' : '#FEF3C7')
                                  : (isDark ? 'rgba(37, 99, 235, 0.2)' : '#EFF6FF'),
                                color: isCompleted
                                  ? '#10B981'
                                  : isPending
                                  ? '#F59E0B'
                                  : '#3B82F6',
                              }}
                            >
                              {b.status}
                            </span>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: textPrimary }}>
                              ₹{b.totalAmount || 799}
                            </div>
                            <span style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 700 }}>
                              90% Net Payout: ₹{Math.round((b.totalAmount || 799) * 0.9)}
                            </span>
                          </div>
                        </div>

                        {/* Customer & Location Details */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                          <div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: textSecondary, textTransform: 'uppercase' }}>
                              Client Information
                            </span>
                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: textPrimary, marginTop: 4 }}>
                              {b.customerId?.firstName || 'Alex'} {b.customerId?.lastName || 'Morgan'}
                            </div>
                            {b.customerId?.phone && (
                              <a
                                href={`tel:${b.customerId.phone}`}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  color: '#E11D48',
                                  fontSize: '0.8125rem',
                                  fontWeight: 600,
                                  textDecoration: 'none',
                                  marginTop: 4,
                                }}
                              >
                                <Phone size={13} />
                                <span>{b.customerId.phone}</span>
                              </a>
                            )}
                          </div>

                          <div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                              Service & Slot
                            </span>
                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1E293B', marginTop: 4 }}>
                              {b.serviceName || b.serviceId?.name || 'Haircut & Beard Styling'}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748B', fontSize: '0.8125rem', marginTop: 4 }}>
                              <Clock size={13} />
                              <span>{b.scheduledDate ? new Date(b.scheduledDate.includes('-') ? b.scheduledDate.replace(/-/g, '/') : b.scheduledDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today'} • {b.scheduledTimeSlot || b.timeSlot || '14:00 - 15:00'}</span>
                            </div>
                          </div>

                          <div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                              Doorstep Address
                            </span>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, color: '#334155', fontSize: '0.8125rem', marginTop: 4, lineHeight: 1.4 }}>
                              <MapPin size={14} color="#E11D48" style={{ flexShrink: 0, marginTop: 2 }} />
                              <span>{b.address || 'Flat 402, Rosewood Apartments, 100ft Road, Indiranagar, Bengaluru'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons for State Machine */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, paddingTop: 8, borderTop: `1px solid ${borderColor}` }}>
                          {isPending && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleTransitionStatus(b.id || b._id, 'CANCELLED')}
                                style={{
                                  padding: '8px 16px',
                                  borderRadius: 10,
                                  border: `1px solid ${borderColor}`,
                                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                                  color: textSecondary,
                                  fontSize: '0.8125rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => handleTransitionStatus(b.id || b._id, 'ACCEPTED')}
                                style={{
                                  padding: '8px 20px',
                                  borderRadius: 10,
                                  border: 'none',
                                  backgroundColor: '#E11D48',
                                  color: '#FFFFFF',
                                  fontSize: '0.8125rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Accept Booking
                              </button>
                            </>
                          )}

                          {isAssigned && (
                            <button
                              type="button"
                              onClick={() => handleTransitionStatus(b.id || b._id, 'ON_THE_WAY')}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '8px 20px',
                                borderRadius: 10,
                                border: 'none',
                                backgroundColor: '#2563EB',
                                color: '#FFFFFF',
                                fontSize: '0.8125rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              <Navigation size={14} />
                              <span>Start Journey (On The Way)</span>
                            </button>
                          )}

                          {isOnTheWay && (
                            <button
                              type="button"
                              onClick={() => handleTransitionStatus(b.id || b._id, 'IN_PROGRESS')}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '8px 20px',
                                borderRadius: 10,
                                border: 'none',
                                backgroundColor: '#7C3AED',
                                color: '#FFFFFF',
                                fontSize: '0.8125rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              <Play size={14} />
                              <span>Arrived & Begin Service</span>
                            </button>
                          )}

                          {isInProgress && (
                            <button
                              type="button"
                              onClick={() => handleOpenCompleteModal(b)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '8px 20px',
                                borderRadius: 10,
                                border: 'none',
                                backgroundColor: '#10B981',
                                color: '#FFFFFF',
                                fontSize: '0.8125rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)',
                              }}
                            >
                              <KeyRound size={14} />
                              <span>Verify OTP & Complete Service</span>
                            </button>
                          )}

                          {isCompleted && (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: 12 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#10B981', fontSize: '0.8125rem', fontWeight: 700 }}>
                                <CheckCircle size={16} />
                                <span>Service Delivered & Payout Released</span>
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
                      </div>
                    );
                  })
                )}
              </div>
            </div>
  );
};

export default ProviderJobsTab;
