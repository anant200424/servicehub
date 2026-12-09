import React, { useState, useMemo } from 'react';
import { FileText, Eye } from 'lucide-react';
import { Button } from '../../common/Button.js';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';
import { AdminPagination } from '../AdminPagination.js';
import { DataTable, ColumnDef } from '../../common/DataTable.js';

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

  const bookingColumns: ColumnDef<any>[] = useMemo(() => [
    {
      header: 'Order Ref',
      width: '14%',
      render: (b) => (
        <InvoiceDownloadMenu
          variant="transaction-id"
          booking={b}
          isDark={isDark}
        />
      ),
    },
    {
      header: 'Customer',
      width: '19%',
      render: (b, index) => {
        const initials = `${(b.customerId?.firstName || 'C')[0]}${(b.customerId?.lastName || '')[0] || ''}`.toUpperCase();
        const colors = [
          { bg: '#EFF6FF', text: '#2563EB' },
          { bg: '#EEF2FF', text: '#4F46E5' },
          { bg: '#FFF1F5', text: '#E91E63' },
          { bg: '#ECFDF5', text: '#16A34A' },
          { bg: '#FFFBEB', text: '#D97706' },
        ];
        const pal = colors[index % colors.length];
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                backgroundColor: pal.bg,
                color: pal.text,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8125rem',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {b.customerId?.firstName || 'Customer'} {b.customerId?.lastName || ''}
              </div>
              <a
                href={`mailto:${b.customerId?.email || ''}`}
                onClick={(e) => e.stopPropagation()}
                style={{ fontSize: '0.75rem', color: '#2563EB', textDecoration: 'none', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1 }}
                onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
              >
                {b.customerId?.email || '—'}
              </a>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Service',
      width: '19%',
      render: (b) => (
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.serviceId?.name || 'Home Service'}</div>
          <div style={{ fontSize: '0.75rem', color: '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {b.providerId?.businessName ? `By: ${b.providerId.businessName}` : 'Auto-dispatching'}
          </div>
        </div>
      ),
    },
    {
      header: 'Slot',
      width: '13%',
      render: (b) => (
        <div style={{ fontSize: '0.8125rem' }}>
          <div style={{ color: isDark ? '#F1F5F9' : '#1E293B', whiteSpace: 'nowrap' }}>
            {b.scheduledDate ? new Date(b.scheduledDate.includes('-') ? b.scheduledDate.replace(/-/g, '/') : b.scheduledDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today'}
          </div>
          <div style={{ color: '#94A3B8', whiteSpace: 'nowrap' }}>{b.scheduledTimeSlot || b.scheduledSlot || '10:00 AM'}</div>
        </div>
      ),
    },
    {
      header: 'Amount',
      width: '8%',
      render: (b) => (
        <span style={{ fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A' }}>
          ₹{(b.totalPrice || b.amount || 499).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      header: 'Status',
      width: '10%',
      render: (b) => {
        const s = (b.status || 'PENDING').toUpperCase();
        if (s === 'COMPLETED' || s === 'ACTIVE') {
          return (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '3px 8px',
                borderRadius: 9999,
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                color: '#059669',
                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
                whiteSpace: 'nowrap',
              }}
            >
              Completed
            </span>
          );
        }
        if (s === 'IN_PROGRESS' || s === 'CONFIRMED' || s === 'ACCEPTED') {
          return (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '3px 8px',
                borderRadius: 9999,
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: isDark ? 'rgba(37, 99, 235, 0.15)' : '#EFF6FF',
                color: '#2563EB',
                border: isDark ? '1px solid rgba(37, 99, 235, 0.3)' : '1px solid #BFDBFE',
                whiteSpace: 'nowrap',
              }}
            >
              {s === 'IN_PROGRESS' ? 'In Progress' : 'Confirmed'}
            </span>
          );
        }
        if (s === 'CANCELLED' || s === 'REJECTED') {
          return (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '3px 8px',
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
              padding: '3px 8px',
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
      },
    },
    {
      header: 'Actions',
      align: 'right',
      width: '17%',
      render: (b) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end', whiteSpace: 'nowrap' }}>
          <InvoiceDownloadMenu
            variant="button"
            compact={true}
            booking={b}
            isDark={isDark}
            buttonLabel="Invoice"
            align="right"
          />
          <Button
            variant="ghost"
            size="sm"
            iconLeft={<Eye size={13} />}
            onClick={() => onOpenBookingDetail(b)}
            style={{ padding: '5px 8px', fontSize: '0.75rem', height: 28, flexShrink: 0 }}
          >
            Details
          </Button>
        </div>
      ),
    },
  ], [isDark, onOpenBookingDetail]);

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        borderRadius: 12,
        border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '20px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', margin: 0, letterSpacing: '-0.02em' }}>
              Bookings Management ({filteredBookings.length})
            </h3>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878', marginTop: 4, marginBottom: 0 }}>
              Track customer bookings, arrival schedules, status progression, and invoices.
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
                border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#172033',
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
              placeholder="Search by ID, client, or service..."
              value={searchQuery}
              maxLength={60}
              onChange={(e) => {
                setSearchQuery(e.target.value.slice(0, 60));
                setBookingsPage(1);
              }}
              style={{
                height: 38,
                fontSize: '0.8125rem',
                width: 260,
                minWidth: 200,
                padding: '0 12px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#172033',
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

        <div style={{ marginTop: 16 }}>
          <DataTable
            columns={bookingColumns}
            data={paginatedBookings}
            keyExtractor={(b) => b.id || b._id || Math.random().toString()}
            isDark={isDark}
            emptyTitle="No bookings found"
            emptyDescription="No bookings matching the current criteria."
            cellPadding="8px 10px"
            headerPadding="9px 10px"
            containerStyle={{
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
              background: 'transparent',
              borderRadius: 8,
            }}
            tableStyle={{ width: '100%', minWidth: 980, tableLayout: 'fixed' }}
            headerRowStyle={{
              background: isDark ? 'rgba(255, 255, 255, 0.02)' : '#F8FAFC',
              borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
            }}
          />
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
