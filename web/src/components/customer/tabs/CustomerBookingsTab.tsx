import React from 'react';
import {
  Plus,
  Clock,
  MapPin,
  Star,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { ActiveBookingTrackerCard } from '../ActiveBookingTrackerCard.js';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';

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
            backgroundColor: '#E11D48',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.84rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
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
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#E11D48', display: 'inline-block', boxShadow: '0 0 8px #E11D48' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: 0 }}>
              {language === 'hi' ? 'सक्रिय अपॉइंटमेंट ट्रैकिंग' : 'Live Active Appointment Tracking'}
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
              padding: '8px 16px',
              borderRadius: 10,
              border: 'none',
              backgroundColor: bookingStatusFilter === st ? (isDark ? '#334155' : '#1E293B') : subtleBg,
              color: bookingStatusFilter === st ? '#FFFFFF' : textSecondary,
              fontSize: '0.8125rem',
              fontWeight: bookingStatusFilter === st ? 700 : 500,
              cursor: 'pointer',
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
          .map((booking) => (
            <div
              key={booking.id}
              style={{
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                borderRadius: 18,
                border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
                padding: '20px 24px',
                boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.3)' : '0 2px 6px rgba(0,0,0,0.02)',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              {/* Top Bar of Booking Card */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <InvoiceDownloadMenu
                    variant="transaction-id"
                    isDark={isDark}
                    invoiceData={{
                      invoiceId: `INV-${String(booking.id).slice(-8).toUpperCase()}`,
                      orderId: booking.id,
                      transactionId: booking.id,
                      date: new Date(booking.createdAt).toLocaleDateString(),
                      customerName: user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Johnson',
                      customerEmail: user?.email,
                      customerPhone: user?.phone,
                      serviceName: booking.serviceName,
                      providerName: booking.providerName,
                      amount: booking.totalAmount || booking.price || 742,
                      status: booking.status === 'COMPLETED' ? 'PAID' : booking.paymentStatus || 'PAID',
                      paymentMethod: booking.paymentMethod || 'Razorpay / UPI',
                      address: booking.address,
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>•</span>
                  <span style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                    Booked on {new Date(booking.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: 20,
                      backgroundColor:
                        booking.status === 'COMPLETED'
                          ? (isDark ? 'rgba(16, 185, 129, 0.2)' : '#DCFCE7')
                          : booking.status === 'IN_PROGRESS'
                          ? (isDark ? 'rgba(245, 158, 11, 0.2)' : '#FEF3C7')
                          : (isDark ? 'rgba(37, 99, 235, 0.2)' : '#EFF6FF'),
                      color:
                        booking.status === 'COMPLETED'
                          ? '#10B981'
                          : booking.status === 'IN_PROGRESS'
                          ? '#F59E0B'
                          : '#3B82F6',
                    }}
                  >
                    {booking.status}
                  </span>

                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: 20,
                      backgroundColor: booking.paymentStatus === 'PAID'
                        ? (isDark ? 'rgba(16, 185, 129, 0.2)' : '#DCFCE7')
                        : (isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2'),
                      color: booking.paymentStatus === 'PAID' ? '#10B981' : '#EF4444',
                    }}
                  >
                    {booking.paymentStatus === 'PAID' ? 'PAID' : 'PAYMENT PENDING'}
                  </span>
                </div>
              </div>

              {/* Middle Details Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 20, alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <img
                    src={booking.image}
                    alt=""
                    style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover' }}
                  />
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: '0 0 4px 0' }}>
                      {booking.serviceName}
                    </h4>
                    <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={13} />
                      <span>{booking.date} • {booking.timeSlot}</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: isDark ? '#64748B' : '#94A3B8', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={12} />
                      <span style={{ maxWidth: 260, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {booking.address}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ borderLeft: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6', paddingLeft: 18 }}>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: isDark ? '#64748B' : '#94A3B8', fontWeight: 700 }}>
                    Assigned Specialist
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', marginTop: 2 }}>
                    {booking.providerName}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#D97706', fontWeight: 700 }}>
                      <Star size={12} fill="#D97706" /> {booking.providerRating}
                    </span>
                    <span>•</span>
                    <span style={{ color: '#E11D48', cursor: 'pointer', fontWeight: 600 }} onClick={() => setActiveNav('messages')}>
                      Chat Specialist
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: isDark ? '#64748B' : '#94A3B8', fontWeight: 700 }}>
                    Total Price
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', margin: '2px 0 10px 0' }}>
                    ₹{booking.price}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
                    {booking.paymentStatus !== 'PAID' ? (
                      <button
                        onClick={() => handleOpenPayment(booking)}
                        style={{
                          padding: '8px 16px',
                          borderRadius: 10,
                          border: 'none',
                          backgroundColor: '#E11D48',
                          color: '#FFFFFF',
                          fontWeight: 800,
                          fontSize: '0.8125rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          boxShadow: '0 4px 10px rgba(225,29,72,0.25)',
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
                          date: new Date(booking.createdAt).toLocaleDateString(),
                          customerName: user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Johnson',
                          customerEmail: user?.email,
                          customerPhone: user?.phone,
                          serviceName: booking.serviceName,
                          providerName: booking.providerName,
                          amount: booking.totalAmount || booking.price || 742,
                          status: booking.status === 'COMPLETED' ? 'PAID' : booking.paymentStatus || 'PAID',
                          paymentMethod: booking.paymentMethod || 'Razorpay / UPI',
                          address: booking.address,
                        }}
                      />
                    )}

                    <button
                      onClick={() => {
                        setActiveNav('services');
                        showToast('Opening service catalog for re-booking', 'info');
                      }}
                      style={{
                        padding: '8px 14px',
                        borderRadius: 10,
                        border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                        backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                        color: isDark ? '#F8FAFC' : '#1E293B',
                        fontWeight: 700,
                        fontSize: '0.8125rem',
                        cursor: 'pointer',
                      }}
                    >
                      Book Again
                    </button>
                  </div>
                </div>
              </div>

              {['ASSIGNED', 'IN_PROGRESS', 'ON_THE_WAY'].includes(booking.status) && (
                <div
                  style={{
                    backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                    borderRadius: 12,
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: isDark ? '#CBD5E1' : '#475569' }}>
                    <ShieldCheck size={16} color="#16A34A" />
                    <span>Share this Doorstep Security OTP with specialist only when service is completed to your satisfaction:</span>
                  </div>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', letterSpacing: '0.15em', fontFamily: 'monospace' }}>
                    {booking.otp}
                  </span>
                </div>
              )}
            </div>
          ))}
      </div>

      {/* Verified Payment Transactions & Invoices History */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
          marginTop: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={18} color="#E11D48" />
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

        {transactions.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.84rem' }}>
            No recorded transactions yet. Once you complete a payment, it appears here in real-time.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6', color: isDark ? '#94A3B8' : '#64748B' }}>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Transaction ID</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Service</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Specialist</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Amount</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Gateway</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>Receipt</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t, idx) => (
                  <tr key={t.id || idx} style={{ borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F8FAFC' }}>
                    <td style={{ padding: '12px' }}>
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
                    </td>
                    <td style={{ padding: '12px', fontWeight: 600, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                      {t.serviceName}
                    </td>
                    <td style={{ padding: '12px', color: isDark ? '#94A3B8' : '#64748B' }}>
                      {t.providerName}
                    </td>
                    <td style={{ padding: '12px', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                      ₹{t.amount}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ padding: '3px 8px', borderRadius: 6, backgroundColor: isDark ? 'rgba(37,99,235,0.2)' : '#EFF6FF', color: isDark ? '#60A5FA' : '#2563EB', fontWeight: 700, fontSize: '0.72rem' }}>
                        {t.gateway || 'RAZORPAY'}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ padding: '3px 8px', borderRadius: 6, backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#DCFCE7', color: isDark ? '#34D399' : '#16A34A', fontWeight: 700, fontSize: '0.72rem' }}>
                        {t.status || 'PAID'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
