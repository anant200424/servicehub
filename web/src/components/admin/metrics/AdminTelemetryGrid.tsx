import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Eye,
  FileText,
  Search,
  Filter,
  ArrowRight,
  Download,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../common/Button.js';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';

export interface AdminTelemetryGridProps {
  isDark: boolean;
  language?: string;
  bookingsList: any[];
  onOpenBookingDetail: (booking: any) => void;
  setActiveTab: (tab: any) => void;
  onOpenExportModal?: (title: string, filename: string, data: any[], columns: any[]) => void;
}

const AVATAR_PALETTES = [
  { bg: '#EFF6FF', text: '#2563EB' },
  { bg: '#EEF2FF', text: '#4F46E5' },
  { bg: '#FFF1F2', text: '#E11D48' },
  { bg: '#ECFDF5', text: '#059669' },
  { bg: '#FFFBEB', text: '#D97706' },
  { bg: '#F5F3FF', text: '#7C3AED' },
];

export const AdminTelemetryGrid: React.FC<AdminTelemetryGridProps> = ({
  isDark,
  language = 'en',
  bookingsList = [],
  onOpenBookingDetail,
  setActiveTab,
  onOpenExportModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const q = searchQuery.toLowerCase().trim();
      const ref = (b.bookingNumber || b.id || b._id || '').toLowerCase();
      const clientName = `${b.customerId?.firstName || ''} ${b.customerId?.lastName || ''}`.toLowerCase();
      const clientEmail = (b.customerId?.email || '').toLowerCase();
      const serviceName = (b.serviceId?.name || '').toLowerCase();
      const providerName = (b.providerId?.businessName || '').toLowerCase();

      const matchesSearch =
        !q ||
        ref.includes(q) ||
        clientName.includes(q) ||
        clientEmail.includes(q) ||
        serviceName.includes(q) ||
        providerName.includes(q);

      const status = (b.status || 'PENDING').toUpperCase();
      const matchesFilter =
        statusFilter === 'ALL' ||
        (statusFilter === 'COMPLETED' && (status === 'COMPLETED' || status === 'ACTIVE')) ||
        (statusFilter === 'IN_PROGRESS' && (status === 'IN_PROGRESS' || status === 'CONFIRMED' || status === 'ACCEPTED')) ||
        (statusFilter === 'PENDING' && status === 'PENDING') ||
        (statusFilter === 'CANCELLED' && (status === 'CANCELLED' || status === 'REJECTED'));

      return matchesSearch && matchesFilter;
    });
  }, [bookingsList, searchQuery, statusFilter]);

  const totalPages = Math.ceil(filteredBookings.length / pageSize) || 1;
  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredBookings.slice(start, start + pageSize);
  }, [filteredBookings, currentPage, pageSize]);

  const startItem = filteredBookings.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, filteredBookings.length);

  const getInitials = (first?: string, last?: string) => {
    const f = first ? first[0].toUpperCase() : '';
    const l = last ? last[0].toUpperCase() : '';
    return `${f}${l}` || 'U';
  };

  const getPalette = (index: number) => {
    return AVATAR_PALETTES[index % AVATAR_PALETTES.length];
  };

  const renderStatusBadge = (status: string) => {
    const s = (status || 'PENDING').toUpperCase();
    if (s === 'COMPLETED' || s === 'ACTIVE') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '3px 10px',
            borderRadius: 9999,
            fontSize: '0.72rem',
            fontWeight: 600,
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
            color: '#059669',
            border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
            whiteSpace: 'nowrap',
          }}
        >
          {s === 'COMPLETED' ? 'Completed' : 'Active'}
        </span>
      );
    }
    if (s === 'IN_PROGRESS' || s === 'CONFIRMED' || s === 'ACCEPTED') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '3px 10px',
            borderRadius: 9999,
            fontSize: '0.72rem',
            fontWeight: 600,
            backgroundColor: isDark ? 'rgba(37, 99, 235, 0.15)' : '#EFF6FF',
            color: '#2563EB',
            border: isDark ? '1px solid rgba(37, 99, 235, 0.3)' : '1px solid #BFDBFE',
            whiteSpace: 'nowrap',
          }}
        >
          {s === 'IN_PROGRESS' ? 'In Progress' : s === 'CONFIRMED' ? 'Confirmed' : 'Accepted'}
        </span>
      );
    }
    if (s === 'CANCELLED' || s === 'REJECTED') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '3px 10px',
            borderRadius: 9999,
            fontSize: '0.72rem',
            fontWeight: 600,
            backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
            color: '#DC2626',
            border: isDark ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid #FECACA',
            whiteSpace: 'nowrap',
          }}
        >
          Cancelled
        </span>
      );
    }
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '3px 10px',
          borderRadius: 9999,
          fontSize: '0.72rem',
          fontWeight: 600,
          backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
          color: '#D97706',
          border: isDark ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid #FDE68A',
          whiteSpace: 'nowrap',
        }}
      >
        Pending
      </span>
    );
  };

  const handleExport = () => {
    if (onOpenExportModal) {
      onOpenExportModal(
        'Live Bookings & Dispatch Activity',
        'servicehub_live_orders',
        filteredBookings.map((b: any) => ({
          Ref: b.bookingNumber || `#${(b.id || b._id || '').slice(-6).toUpperCase()}`,
          Customer: `${b.customerId?.firstName || 'Customer'} ${b.customerId?.lastName || ''}`.trim(),
          Email: b.customerId?.email || '—',
          Service: b.serviceId?.name || 'Home Service',
          Specialist: b.providerId?.businessName || 'Auto-dispatch',
          Slot: `${b.scheduledDate || 'Today'} ${b.timeSlot || b.scheduledTimeSlot || '10:00 AM'}`,
          Amount: `₹${b.pricing?.total || b.totalPrice || b.amount || 499}`,
          Status: b.status || 'PENDING',
        })),
        [
          { header: 'Order Ref', key: 'Ref' },
          { header: 'Customer', key: 'Customer' },
          { header: 'Email', key: 'Email' },
          { header: 'Service', key: 'Service' },
          { header: 'Specialist', key: 'Specialist' },
          { header: 'Scheduled Slot', key: 'Slot' },
          { header: 'Amount', key: 'Amount' },
          { header: 'Status', key: 'Status' },
        ]
      );
    }
  };

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        borderRadius: 14,
        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
        boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.4)' : '0 1px 3px 0 rgba(15, 23, 42, 0.04)',
        overflow: 'hidden',
      }}
    >
      {/* Table Card Header matching clean enterprise style */}
      <div
        style={{
          padding: '12px 18px',
          borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
              {language === 'hi' ? 'हालिया बुकिंग्स' : 'Recent Bookings'}
            </h3>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: 9999,
                backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                color: isDark ? '#94A3B8' : '#475569',
              }}
            >
              {filteredBookings.length} total
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', margin: '2px 0 0 0' }}>
            {language === 'hi'
              ? 'नवीनतम ग्राहक बुकिंग्स, निर्धारित समय और कार्य पूर्णता स्थिति।'
              : 'Latest customer bookings, scheduled arrival slots, and fulfillment status.'}
          </p>
        </div>

        {/* Right Action Controls: Search, Status Filter, Export Report, Directory Link */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{
              height: 32,
              fontSize: '0.78rem',
              padding: '0 10px',
              borderRadius: 7,
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              color: isDark ? '#F1F5F9' : '#1E293B',
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="PENDING">Pending</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          {/* Quick Search Input */}
          <div style={{ position: 'relative', width: 200 }}>
            <Search
              size={13}
              style={{
                position: 'absolute',
                left: 9,
                top: '50%',
                transform: 'translateY(-50%)',
                color: isDark ? '#64748B' : '#94A3B8',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Search order, client..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                width: '100%',
                height: 32,
                paddingLeft: 28,
                paddingRight: 8,
                fontSize: '0.78rem',
                borderRadius: 7,
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#1E293B',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Export Report Button */}
          {onOpenExportModal && (
            <button
              type="button"
              onClick={handleExport}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                height: 32,
                padding: '0 10px',
                borderRadius: 7,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#334155',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Download size={13} />
              <span>Export Report</span>
            </button>
          )}

          {/* View Full Directory Link Button */}
          <button
            type="button"
            onClick={() => setActiveTab('BOOKINGS')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              height: 32,
              padding: '0 12px',
              borderRadius: 7,
              border: 'none',
              backgroundColor: '#0F172A',
              color: '#FFFFFF',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <span>All Bookings</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* Clean Enterprise Data Table matching Image 2 */}
      <div style={{ overflowX: 'auto', width: '100%' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
          <thead>
            <tr
              style={{
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : '#F8FAFC',
                borderBottom: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
              }}
            >
              <th style={{ padding: '9px 14px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Order Ref
              </th>
              <th style={{ padding: '9px 14px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Customer
              </th>
              <th style={{ padding: '9px 14px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Service & Specialist
              </th>
              <th style={{ padding: '9px 14px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Scheduled Slot
              </th>
              <th style={{ padding: '9px 14px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Amount
              </th>
              <th style={{ padding: '9px 14px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Status
              </th>
              <th style={{ padding: '9px 14px', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right' }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedBookings.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '48px 20px', textAlign: 'center', color: isDark ? '#94A3B8' : '#64748B' }}>
                  No bookings found matching current filters.
                </td>
              </tr>
            ) : (
              paginatedBookings.map((b: any, index: number) => {
                const id = b.id || b._id || `bk-${index}`;
                const orderRef = b.bookingNumber || `#BK-${String(id).slice(-4).toUpperCase()}`;
                const custName = `${b.customerId?.firstName || 'Customer'} ${b.customerId?.lastName || ''}`.trim();
                const custEmail = b.customerId?.email || 'customer@example.com';
                const serviceName = b.serviceId?.name || 'Home Maintenance';
                const specialistName = b.providerId?.businessName || 'Auto-dispatching partner';
                const slotDate = b.scheduledDate || 'Today';
                const slotTime = b.timeSlot || b.scheduledTimeSlot || b.scheduledSlot || '10:00 AM';
                const amount = b.pricing?.total || b.totalPrice || b.amount || 499;
                const palette = getPalette(index);

                return (
                  <tr
                    key={id}
                    style={{
                      borderBottom: index === paginatedBookings.length - 1 ? 'none' : (isDark ? '1px solid #1E293B' : '1px solid #F1F5F9'),
                      transition: 'background-color 0.12s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.02)' : '#F8FAFC';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    {/* 1. Order Ref */}
                    <td style={{ padding: '10px 14px', verticalAlign: 'middle' }}>
                      <span
                        style={{
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                          color: isDark ? '#F1F5F9' : '#0F172A',
                          backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                          padding: '2.5px 6px',
                          borderRadius: 6,
                          display: 'inline-block',
                        }}
                      >
                        {orderRef}
                      </span>
                    </td>

                    {/* 2. Customer Name with Avatar & Blue Email Link (matching Image 2) */}
                    <td style={{ padding: '10px 14px', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 7,
                            backgroundColor: palette.bg,
                            color: palette.text,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            flexShrink: 0,
                          }}
                        >
                          {getInitials(b.customerId?.firstName, b.customerId?.lastName)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                            {custName}
                          </div>
                          <a
                            href={`mailto:${custEmail}`}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              fontSize: '0.73rem',
                              color: '#2563EB',
                              textDecoration: 'none',
                              display: 'inline-block',
                              marginTop: 1,
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.textDecoration = 'underline';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.textDecoration = 'none';
                            }}
                          >
                            {custEmail}
                          </a>
                        </div>
                      </div>
                    </td>

                    {/* 3. Service & Specialist Partner */}
                    <td style={{ padding: '10px 14px', verticalAlign: 'middle' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B' }}>
                          {serviceName}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 1 }}>
                          {specialistName}
                        </div>
                      </div>
                    </td>

                    {/* 4. Scheduled Slot */}
                    <td style={{ padding: '10px 14px', verticalAlign: 'middle' }}>
                      <div>
                        <div style={{ color: isDark ? '#F1F5F9' : '#1E293B', fontWeight: 500 }}>
                          {slotDate}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 1 }}>
                          {slotTime}
                        </div>
                      </div>
                    </td>

                    {/* 5. Amount */}
                    <td style={{ padding: '10px 14px', verticalAlign: 'middle' }}>
                      <span style={{ fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                        ₹{amount.toLocaleString('en-IN')}
                      </span>
                    </td>

                    {/* 6. Status Badge */}
                    <td style={{ padding: '10px 14px', verticalAlign: 'middle' }}>
                      {renderStatusBadge(b.status)}
                    </td>

                    {/* 7. Action Buttons */}
                    <td style={{ padding: '10px 14px', verticalAlign: 'middle', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <InvoiceDownloadMenu
                          variant="button"
                          booking={b}
                          isDark={isDark}
                          buttonLabel="Invoice"
                        />
                        <button
                          type="button"
                          className="sh-admin-booking-detail-btn"
                          onClick={() => onOpenBookingDetail(b)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: 6,
                            border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                            color: isDark ? '#F1F5F9' : '#334155',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <Eye size={13} />
                          <span>Details</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Clean Pagination Footer matching Image 2 */}
      <div
        style={{
          padding: '14px 24px',
          borderTop: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        }}
      >
        <div style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B' }}>
          Showing <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>{startItem}</strong> to <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>{endItem}</strong> of <strong style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>{filteredBookings.length}</strong> entries
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            style={{
              width: 32,
              height: 32,
              borderRadius: 6,
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              color: currentPage <= 1 ? (isDark ? '#475569' : '#CBD5E1') : (isDark ? '#F1F5F9' : '#475569'),
              cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft size={15} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map((num) => {
            const isActive = num === currentPage;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setCurrentPage(num)}
                style={{
                  minWidth: 32,
                  height: 32,
                  borderRadius: 6,
                  border: isActive ? '1px solid #2563EB' : (isDark ? '1px solid #334155' : '1px solid #E2E8F0'),
                  backgroundColor: isActive ? '#2563EB' : (isDark ? '#1E293B' : '#FFFFFF'),
                  color: isActive ? '#FFFFFF' : (isDark ? '#CBD5E1' : '#475569'),
                  fontSize: '0.8125rem',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {num}
              </button>
            );
          })}

          <button
            type="button"
            disabled={currentPage >= totalPages || totalPages === 0}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            style={{
              width: 32,
              height: 32,
              borderRadius: 6,
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              color: currentPage >= totalPages ? (isDark ? '#475569' : '#CBD5E1') : (isDark ? '#F1F5F9' : '#475569'),
              cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminTelemetryGrid;
