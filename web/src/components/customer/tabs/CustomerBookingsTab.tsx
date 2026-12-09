import React, { useState, useMemo } from 'react';
import {
  Plus,
  Clock,
  MapPin,
  Star,
  CreditCard,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { ActiveBookingTrackerCard } from '../ActiveBookingTrackerCard.js';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';
import { DataTable, ColumnDef } from '../../common/DataTable.js';
import { RequestRefundModal } from '../modals/RequestRefundModal.js';
import { getServiceImageUrl } from '../../../data/customerServicesData.js';

interface CustomerBookingsTabProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  user: any;
  bookings: any[];
  activeBooking: any;
  bookingStatusFilter: string;
  setBookingStatusFilter: (status: string) => void;
  setActiveNav: (tab: any) => void;
  handleOpenPayment: (booking: any) => void;
  transactions: any[];
  fetchTransactions: () => void;
  isLoadingTransactions: boolean;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerBookingsTab: React.FC<CustomerBookingsTabProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  user,
  bookings,
  activeBooking,
  bookingStatusFilter,
  setBookingStatusFilter,
  setActiveNav,
  handleOpenPayment,
  transactions,
  fetchTransactions,
  isLoadingTransactions,
  showToast,
}) => {
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [selectedBookingForRefund, setSelectedBookingForRefund] = useState<any>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: 0 }}>
            {language === 'hi' ? 'मेरी सभी बुकिंग्स' : 'My Service Bookings'}
          </h2>
          <span style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B' }}>
            Track, manage, pay, and review your home service appointments
          </span>
        </div>
        <button
          onClick={() => setActiveNav('services')}
          style={{
            padding: '10px 18px',
            borderRadius: 12,
            border: 'none',
            backgroundColor: '#E91E63',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.84rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 2px 8px rgba(233, 30, 99, 0.22)',
            transition: 'opacity 0.15s ease',
          }}
        >
          <Plus size={16} />
          <span>Book New Service</span>
        </button>
      </div>

      {/* Active Live Appointment Tracker Card */}
      {activeBooking && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Clock size={16} color="#E91E63" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', margin: 0 }}>
              {language === 'hi' ? 'सक्रिय अपॉइंटमेंट ट्रैकिंग' : 'Active Appointment Tracking'}
            </h3>
          </div>
          <ActiveBookingTrackerCard
            booking={activeBooking}
            onNavigate={() => setActiveNav('bookings')}
            onOpenSupport={() => setActiveNav('messages')}
          />
        </div>
      )}

      {/* Status Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          borderBottom: `1px solid ${borderColor}`,
          paddingBottom: 12,
          overflowX: 'auto',
        }}
      >
        {['ALL', 'PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            onClick={() => setBookingStatusFilter(st)}
            style={{
              padding: '7px 15px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: bookingStatusFilter === st ? (isDark ? '#E91E63' : '#172033') : (isDark ? '#162032' : '#F1F5F9'),
              color: bookingStatusFilter === st ? '#FFFFFF' : textSecondary,
              fontSize: '0.8125rem',
              fontWeight: bookingStatusFilter === st ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Bookings Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {bookings
          .filter((b) => bookingStatusFilter === 'ALL' || b.status === bookingStatusFilter)
          .map((booking) => {
            const displayAmount = booking.amount ?? booking.price ?? booking.totalAmount ?? 699;
            const bookingImage = booking.image || getServiceImageUrl(booking);
            let bookingDateStr = 'Recent Appointment';
            if (booking.createdAt && !isNaN(new Date(booking.createdAt).getTime())) {
              bookingDateStr = new Date(booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            } else if (booking.date) {
              const d = new Date(booking.date);
              bookingDateStr = !isNaN(d.getTime()) ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : booking.date;
            }

            return (
              <div
                key={booking.id}
                style={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderRadius: 14,
                  border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
                  padding: '18px 22px',
                  boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.3)' : '0 2px 6px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {/* Top Bar of Booking Card */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <InvoiceDownloadMenu
                      variant="transaction-id"
                      isDark={isDark}
                      invoiceData={{
                        invoiceId: `INV-${String(booking.id).slice(-8).toUpperCase()}`,
                        orderId: booking.id,
                        transactionId: booking.id,
                        date: bookingDateStr,
                        customerName: user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Johnson',
                        customerEmail: user?.email,
                        customerPhone: user?.phone,
                        serviceName: booking.serviceName,
                        providerName: booking.providerName,
                        amount: displayAmount,
                        status: booking.status === 'COMPLETED' ? 'PAID' : booking.paymentStatus || 'PAID',
                        paymentMethod: booking.paymentMethod || 'Razorpay / UPI',
                        address: booking.address,
                      }}
                    />
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>•</span>
                    <span style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#5F6878' }}>
                      Booked on {bookingDateStr}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {booking.otp && ['ASSIGNED', 'IN_PROGRESS', 'ON_THE_WAY', 'CONFIRMED'].includes(booking.status) && (
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: 6,
                          backgroundColor: isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF0F5',
                          color: '#E91E63',
                          border: isDark ? '1px solid rgba(233, 30, 99, 0.3)' : '1px solid #FCE4EC',
                          letterSpacing: '0.04em',
                        }}
                      >
                        OTP: {booking.otp}
                      </span>
                    )}

                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: 6,
                        backgroundColor:
                          booking.status === 'COMPLETED'
                            ? (isDark ? 'rgba(22, 163, 74, 0.15)' : '#DCFCE7')
                            : ['IN_PROGRESS', 'ON_THE_WAY'].includes(booking.status)
                            ? (isDark ? 'rgba(37, 99, 235, 0.15)' : '#EFF6FF')
                            : booking.status === 'CANCELLED'
                            ? (isDark ? 'rgba(220, 38, 38, 0.15)' : '#FEE2E2')
                            : (isDark ? 'rgba(217, 119, 6, 0.15)' : '#FEF3C7'),
                        color:
                          booking.status === 'COMPLETED'
                            ? '#16A34A'
                            : ['IN_PROGRESS', 'ON_THE_WAY'].includes(booking.status)
                            ? '#2563EB'
                            : booking.status === 'CANCELLED'
                            ? '#DC2626'
                            : '#D97706',
                      }}
                    >
                      {booking.status}
                    </span>

                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: 6,
                        backgroundColor: booking.paymentStatus === 'PAID'
                          ? (isDark ? 'rgba(22, 163, 74, 0.15)' : '#DCFCE7')
                          : (isDark ? 'rgba(220, 38, 38, 0.15)' : '#FEE2E2'),
                        color: booking.paymentStatus === 'PAID' ? '#16A34A' : '#DC2626',
                      }}
                    >
                      {booking.paymentStatus === 'PAID' ? 'PAID' : 'PAYMENT PENDING'}
                    </span>
                  </div>
                </div>

                {/* Middle Details Grid - Balanced 3-Column Layout */}
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1.8fr) minmax(200px, 1.2fr) minmax(160px, 1fr)', gap: 16, alignItems: 'center' }}>
                  {/* Col 1: Service info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <img
                      src={bookingImage}
                      alt={booking.serviceName}
                      style={{ width: 68, height: 68, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <h4 style={{ fontSize: '0.94rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033', margin: '0 0 4px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {booking.serviceName}
                      </h4>
                      <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#5F6878', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <Clock size={13} style={{ flexShrink: 0 }} />
                        <span>{booking.date} • {booking.timeSlot}</span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: isDark ? '#64748B' : '#8A93A3', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={12} style={{ flexShrink: 0 }} />
                        <span style={{ maxWidth: 320, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {booking.address}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Col 2: Specialist */}
                  <div style={{ borderLeft: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0', paddingLeft: 18 }}>
                    <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: isDark ? '#64748B' : '#8A93A3', fontWeight: 700, letterSpacing: '0.04em' }}>
                      Assigned Specialist
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033', marginTop: 2 }}>
                      {booking.providerName}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: isDark ? '#94A3B8' : '#5F6878', display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#D97706', fontWeight: 700 }}>
                        <Star size={12} fill="#D97706" /> {booking.providerRating || 4.9}
                      </span>
                      <span>•</span>
                      <span style={{ color: '#E91E63', cursor: 'pointer', fontWeight: 600 }} onClick={() => setActiveNav('messages')}>
                        Chat Specialist
                      </span>
                    </div>
                  </div>

                  {/* Col 3: Price */}
                  <div style={{ borderLeft: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0', paddingLeft: 18, textAlign: 'right' }}>
                    <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: isDark ? '#64748B' : '#8A93A3', fontWeight: 700, letterSpacing: '0.04em' }}>
                      Total Amount
                    </div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#E91E63', margin: '2px 0 2px 0' }}>
                      ₹{displayAmount.toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                      {booking.paymentMethod || 'Razorpay / UPI'}
                    </div>
                  </div>
                </div>

                {/* Bottom Action Bar Row */}
                <div
                  style={{
                    borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
                    paddingTop: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#5F6878' }}>
                    <ShieldCheck size={14} color="#10B981" />
                    <span>ServiceHub 30-Day Workmanship Warranty Included</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {booking.paymentStatus !== 'PAID' ? (
                      <button
                        onClick={() => handleOpenPayment(booking)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: '#E91E63',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <CreditCard size={14} />
                        <span>Pay with Card / UPI</span>
                      </button>
                    ) : (
                      <InvoiceDownloadMenu
                        buttonLabel="Invoice"
                        isDark={isDark}
                        invoiceData={{
                          invoiceId: `INV-${String(booking.id).slice(-8).toUpperCase()}`,
                          orderId: booking.id,
                          transactionId: booking.id,
                          date: bookingDateStr,
                          customerName: user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Johnson',
                          customerEmail: user?.email,
                          customerPhone: user?.phone,
                          serviceName: booking.serviceName,
                          providerName: booking.providerName,
                          amount: displayAmount,
                          status: booking.status === 'COMPLETED' ? 'PAID' : booking.paymentStatus || 'PAID',
                          paymentMethod: booking.paymentMethod || 'Razorpay / UPI',
                          address: booking.address,
                        }}
                      />
                    )}

                    {booking.paymentStatus === 'PAID' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBookingForRefund(booking);
                          setIsRefundModalOpen(true);
                        }}
                        style={{
                          padding: '7px 12px',
                          borderRadius: 8,
                          border: isDark ? '1px solid #334155' : '1px solid #E8EBF0',
                          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                          color: '#E91E63',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <RotateCcw size={13} />
                        <span>Request Refund</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setActiveNav('services');
                        showToast('Opening service catalog for re-booking', 'info');
                      }}
                      style={{
                        padding: '7px 14px',
                        borderRadius: 8,
                        border: isDark ? '1px solid #334155' : '1px solid #E8EBF0',
                        backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                        color: isDark ? '#F8FAFC' : '#172033',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      Book Again
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* Verified Payment Transactions & Invoices History */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 14,
          border: `1px solid ${borderColor}`,
          padding: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
          marginTop: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={18} color="#E91E63" />
              <span>{language === 'hi' ? 'भुगतान रसीदें एवं सुरक्षित लेनदेन' : 'Payment Transactions & Invoices'}</span>
            </h3>
            <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: 0 }}>
              All captured Razorpay gateway transactions and verified tax invoices
            </p>
          </div>
          <button
            onClick={fetchTransactions}
            style={{
              padding: '6px 14px',
              borderRadius: 10,
              border: `1px solid ${borderColor}`,
              backgroundColor: subtleBg,
              color: textPrimary,
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {isLoadingTransactions ? 'Refreshing...' : '↻ Refresh Ledger'}
          </button>
        </div>

        <DataTable<any>
          columns={[
            {
              header: 'Transaction ID',
              render: (t: any) => (
                <InvoiceDownloadMenu
                  variant="transaction-id"
                  isDark={isDark}
                  invoiceData={{
                    invoiceId: `RCP-${String(t.transactionId).slice(-8).toUpperCase()}`,
                    orderId: t.orderId,
                    transactionId: t.transactionId,
                    date: new Date(t.createdAt).toLocaleDateString(),
                    customerName: user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Johnson',
                    customerEmail: user?.email,
                    serviceName: t.serviceName,
                    providerName: t.providerName,
                    amount: t.amount,
                    status: t.status || 'PAID',
                    paymentMethod: t.gateway || 'RAZORPAY',
                  }}
                />
              ),
            },
            {
              header: 'Service',
              render: (t: any) => (
                <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                  {t.serviceName}
                </span>
              ),
            },
            {
              header: 'Specialist',
              render: (t: any) => (
                <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
                  {t.providerName}
                </span>
              ),
            },
            {
              header: 'Amount',
              render: (t: any) => (
                <span style={{ fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                  ₹{t.amount}
                </span>
              ),
            },
            {
              header: 'Gateway',
              render: (t: any) => (
                <span style={{ padding: '3px 8px', borderRadius: 6, backgroundColor: isDark ? 'rgba(37,99,235,0.2)' : '#EFF6FF', color: isDark ? '#60A5FA' : '#2563EB', fontWeight: 700, fontSize: '0.72rem' }}>
                  {t.gateway || 'RAZORPAY'}
                </span>
              ),
            },
            {
              header: 'Status',
              render: (t: any) => (
                <span style={{ padding: '3px 8px', borderRadius: 6, backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#DCFCE7', color: isDark ? '#34D399' : '#16A34A', fontWeight: 700, fontSize: '0.72rem' }}>
                  {t.status || 'PAID'}
                </span>
              ),
            },
            {
              header: 'Receipt',
              align: 'right',
              render: (t: any) => (
                <InvoiceDownloadMenu
                  buttonLabel="Receipt"
                  isDark={isDark}
                  align="right"
                  invoiceData={{
                    invoiceId: `RCP-${String(t.transactionId).slice(-8).toUpperCase()}`,
                    orderId: t.orderId,
                    transactionId: t.transactionId,
                    date: new Date(t.createdAt).toLocaleDateString(),
                    customerName: user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Johnson',
                    customerEmail: user?.email,
                    serviceName: t.serviceName,
                    providerName: t.providerName,
                    amount: t.amount,
                    status: t.status || 'PAID',
                    paymentMethod: t.gateway || 'RAZORPAY',
                  }}
                />
              ),
            },
          ]}
          data={transactions}
          isDark={isDark}
          rowKey={(t: any, idx: number) => t.id || t.transactionId || String(idx)}
          emptyMessage="No recorded transactions yet. Once you complete a payment, it appears here in real-time."
          cellPadding="12px"
          headerPadding="10px 12px"
        />
      </div>

      <RequestRefundModal
        isOpen={isRefundModalOpen}
        onClose={() => {
          setIsRefundModalOpen(false);
          setSelectedBookingForRefund(null);
        }}
        booking={selectedBookingForRefund}
        isDark={isDark}
        onSuccess={() => {
          fetchTransactions();
        }}
      />
    </div>
  );
};
