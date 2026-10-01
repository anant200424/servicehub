import React, { useState, useMemo } from 'react';
import { FileText, Eye } from 'lucide-react';
import { Button } from '../../common/Button.js';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';
import { AdminPagination } from '../AdminPagination.js';

export interface AdminBookingsTabProps {
  isDark: boolean;
  bookingsList: any[];
  onOpenBookingDetail: (booking: any) => void;
  onOpenExportModal: (
    title: string,
    filename: string,
    data: any[],
    columns: Array<{ header: string; key: string }>,
    summaryStats?: Array<{ label: string; value: string | number }>
  ) => void;
}

export const AdminBookingsTab: React.FC<AdminBookingsTabProps> = ({
  isDark,
  bookingsList,
  onOpenBookingDetail,
  onOpenExportModal,
}) => {
  const [bookingFilter, setBookingFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingsPage, setBookingsPage] = useState(1);
  const [bookingsPageSize, setBookingsPageSize] = useState(10);

  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        (b.id || b._id || '').toLowerCase().includes(q) ||
        b.customerId?.firstName?.toLowerCase().includes(q) ||
        b.customerId?.email?.toLowerCase().includes(q) ||
        b.providerId?.businessName?.toLowerCase().includes(q) ||
        b.serviceId?.name?.toLowerCase().includes(q);
      const matchesFilter = bookingFilter === 'ALL' || b.status === bookingFilter;
      return matchesSearch && matchesFilter;
    });
  }, [bookingsList, searchQuery, bookingFilter]);

  const paginatedBookings = useMemo(() => {
    return filteredBookings.slice(
      (bookingsPage - 1) * bookingsPageSize,
      bookingsPage * bookingsPageSize
    );
  }, [filteredBookings, bookingsPage, bookingsPageSize]);

  return (
    <div
      style={{
        backgroundColor: isDark ? '#162032' : '#FFFFFF',
        borderRadius: 16,
        border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '24px 24px 20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: 0 }}>
              Customer Bookings &amp; Orders ({filteredBookings.length})
            </h3>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4, marginBottom: 0 }}>
              Real-time inspection of orders, arrival slots, completion OTPs, and invoices.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={bookingFilter}
              onChange={(e) => {
                setBookingFilter(e.target.value);
                setBookingsPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                padding: '0 12px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#1E293B',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <input
              type="text"
              placeholder="Search ID, client, service (max 60)..."
              value={searchQuery}
              maxLength={60}
              onChange={(e) => {
                setSearchQuery(e.target.value.slice(0, 60));
                setBookingsPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                width: 230,
                padding: '0 12px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#1E293B',
                outline: 'none',
              }}
            />
            <Button
              variant="primary"
              size="sm"
              iconLeft={<FileText size={14} />}
              onClick={() =>
                onOpenExportModal(
                  'Customer Bookings & Work Orders Register',
                  'ServiceHub_Bookings_Orders_2026',
                  filteredBookings.map((b: any) => ({
                    orderId: `#${(b.id || b._id || '').slice(-6).toUpperCase()}`,
                    client: `${b.customerId?.firstName || 'Customer'} ${b.customerId?.lastName || ''}`.trim(),
                    clientEmail: b.customerId?.email || '—',
                    service: b.serviceId?.name || 'Home Service',
                    specialist: b.providerId?.businessName || 'Auto-dispatching',
                    slot: `${b.scheduledDate ? new Date(b.scheduledDate.includes('-') ? b.scheduledDate.replace(/-/g, '/') : b.scheduledDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today'} ${b.scheduledTimeSlot || b.scheduledSlot || '10:00 AM'}`,
                    amount: `₹${b.totalPrice || b.amount || 499}`,
                    status: b.status || 'PENDING',
                  })),
                  [
                    { header: 'Order Ref', key: 'orderId' },
                    { header: 'Client', key: 'client' },
                    { header: 'Service', key: 'service' },
                    { header: 'Specialist Partner', key: 'specialist' },
                    { header: 'Scheduled Slot', key: 'slot' },
                    { header: 'Amount', key: 'amount' },
                    { header: 'Status', key: 'status' },
                  ],
                  [
                    { label: 'Total Orders', value: `${filteredBookings.length} Bookings` },
                    { label: 'Fulfillment Rate', value: '98.6% SLA' },
                    { label: 'Dispatch Engine', value: 'Real-Time State Machine' },
                  ]
                )
              }
            >
              Export Orders
            </Button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6', color: isDark ? '#94A3B8' : '#64748B' }}>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Order Ref</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Client</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Service</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Slot</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Amount</th>
                <th style={{ padding: '12px 14px', fontWeight: 700 }}>Status</th>
                <th style={{ padding: '12px 14px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                    No bookings matching the current criteria.
                  </td>
                </tr>
              ) : (
                paginatedBookings.map((b: any) => {
                  const id = b.id || b._id;
                  return (
                    <tr key={id} style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 14px' }}>
                        <InvoiceDownloadMenu
                          variant="transaction-id"
                          booking={b}
                          isDark={isDark}
                        />
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B' }}>
                          {b.customerId?.firstName || 'Customer'} {b.customerId?.lastName || ''}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                          {b.customerId?.email || '—'}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B' }}>{b.serviceId?.name || 'Home Service'}</div>
                        <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                          {b.providerId?.businessName ? `By: ${b.providerId.businessName}` : 'Auto-dispatching'}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: '0.8125rem' }}>
                        <div style={{ color: isDark ? '#F1F5F9' : '#1E293B' }}>{b.scheduledDate ? new Date(b.scheduledDate.includes('-') ? b.scheduledDate.replace(/-/g, '/') : b.scheduledDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today'}</div>
                        <div style={{ color: '#94A3B8' }}>{b.scheduledTimeSlot || b.scheduledSlot || '10:00 AM'}</div>
                      </td>
                      <td style={{ padding: '12px 14px', fontWeight: 800, color: '#E11D48' }}>
                        ₹{b.totalPrice || b.amount || 499}
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <span
                          className={`sh-badge ${
                            b.status === 'COMPLETED'
                              ? 'sh-badge-completed'
                              : b.status === 'CANCELLED'
                              ? 'sh-badge-cancelled'
                              : b.status === 'IN_PROGRESS' || b.status === 'ACCEPTED'
                              ? 'sh-badge-accepted'
                              : 'sh-badge-pending'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <InvoiceDownloadMenu
                            variant="button"
                            booking={b}
                            isDark={isDark}
                            buttonLabel="Invoice"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            iconLeft={<Eye size={14} />}
                            onClick={() => onOpenBookingDetail(b)}
                          >
                            Details
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enterprise Pagination Bar */}
      <AdminPagination
        currentPage={bookingsPage}
        pageSize={bookingsPageSize}
        totalItems={filteredBookings.length}
        onPageChange={setBookingsPage}
        onPageSizeChange={setBookingsPageSize}
      />
    </div>
  );
};
