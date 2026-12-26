import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../components/common/ToastContext.js';
import { Button } from '../../components/common/Button.js';
import { Badge } from '../../components/common/Badge.js';
import { Modal } from '../../components/common/Modal.js';
import { Skeleton } from '../../components/common/Skeleton.js';
import { BookingCardSkeleton } from '../../components/common/CardSkeletons.js';
import { EmptyState } from '../../components/common/EmptyState.js';
import { ErrorState } from '../../components/common/ErrorState.js';
import { apiRequest } from '../../services/apiClient.js';
import { Calendar, Clock, MapPin, Star, AlertCircle, RefreshCw, XCircle, RotateCcw } from 'lucide-react';
import { ActiveBookingTrackerCard } from '../../components/customer/ActiveBookingTrackerCard.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { RequestRefundModal } from '../../components/customer/modals/RequestRefundModal.js';

interface MyBookingsPageProps {
  onNavigate: (route: string, params?: any) => void;
}

export const MyBookingsPage: React.FC<MyBookingsPageProps> = ({ onNavigate }) => {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { language, theme, t } = useThemeLanguage();

  const [bookings, setBookings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review Modal State
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<any>(null);
  const [rating, setRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Cancel Modal State
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [selectedBookingForCancel, setSelectedBookingForCancel] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [isSubmittingCancel, setIsSubmittingCancel] = useState(false);

  // Refund Modal State
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [selectedBookingForRefund, setSelectedBookingForRefund] = useState<any>(null);

  const fetchBookings = async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/bookings?limit=30');
      if (res.success && res.data) {
        setBookings(res.data);
      } else {
        setError(res.error?.message || 'Failed to fetch bookings.');
      }
    } catch (err: any) {
      setError(err.message || 'Error fetching bookings.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [isAuthenticated]);

  const handleOpenReview = (booking: any) => {
    setSelectedBookingForReview(booking);
    setRating(5);
    setReviewComment('');
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingForReview) return;
    if (reviewComment.length < 5) {
      showToast('Comment must be at least 5 characters', 'error');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          bookingId: selectedBookingForReview.id || selectedBookingForReview._id,
          rating,
          comment: reviewComment,
        }),
      });

      if (res.success) {
        showToast('Thank you! Your review has been published.', 'success');
        setIsReviewModalOpen(false);
        fetchBookings();
      } else {
        showToast(res.error?.message || 'Failed to submit review', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Review submission error', 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleOpenCancel = (booking: any) => {
    setSelectedBookingForCancel(booking);
    setCancelReason('');
    setIsCancelModalOpen(true);
  };

  const handleSubmitCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingForCancel) return;
    if (cancelReason.length < 5) {
      showToast('Please provide a reason (min 5 characters)', 'error');
      return;
    }

    setIsSubmittingCancel(true);
    try {
      const res = await apiRequest(`/bookings/${selectedBookingForCancel.id || selectedBookingForCancel._id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: cancelReason }),
      });

      if (res.success) {
        showToast('Booking has been cancelled.', 'success');
        setIsCancelModalOpen(false);
        fetchBookings();
      } else {
        showToast(res.error?.message || 'Cancellation failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Cancellation request error', 'error');
    } finally {
      setIsSubmittingCancel(false);
    }
  };

  // Filter bookings by active tab
  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'ACTIVE') {
      return ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status);
    }
    if (activeTab === 'COMPLETED') return b.status === 'COMPLETED';
    if (activeTab === 'CANCELLED') return b.status === 'CANCELLED';
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="pending">{language === 'hi' ? 'Booking का इंतजार है' : 'Pending Acceptance'}</Badge>;
      case 'ACCEPTED':
        return <Badge variant="accepted">{language === 'hi' ? 'Booking Confirm हो गई' : 'Accepted'}</Badge>;
      case 'ON_THE_WAY':
        return <Badge variant="progress">{language === 'hi' ? 'Professional रास्ते में हैं' : 'Provider En Route'}</Badge>;
      case 'IN_PROGRESS':
        return <Badge variant="progress">{language === 'hi' ? 'Service शुरू हो गई है' : 'Service In Progress'}</Badge>;
      case 'COMPLETED':
        return <Badge variant="completed">{language === 'hi' ? 'Service पूरी हो गई' : 'Completed'}</Badge>;
      case 'CANCELLED':
        return <Badge variant="cancelled">{language === 'hi' ? 'Booking Cancel हो गई' : 'Cancelled'}</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  return (
    <div className="sh-container" style={{ paddingTop: 32, paddingBottom: 64 }}>
      {/* Title Header */}
      <div style={{ marginBottom: 28 }}>
        <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--sh-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Customer Dashboard
        </span>
        <h1 style={{ fontSize: '2.25rem', marginTop: 4 }}>
          {language === 'hi' ? 'मेरी Service Bookings' : 'My Service Bookings'}
        </h1>
        <p style={{ color: 'var(--sh-text-secondary)' }}>
          {language === 'hi'
            ? 'अपनी सक्रिय Bookings ट्रैक करें, बिल देखें और पिछली Services की जानकारी पाएं।'
            : 'Track active service dispatches, view receipts, and review past completed appointments.'}
        </p>
      </div>

      {/* Live Active Booking Tracker Card */}
      {(() => {
        const activeBooking = bookings.find((b) =>
          ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status)
        );
        return activeBooking ? (
          <ActiveBookingTrackerCard
            booking={activeBooking}
            onNavigate={onNavigate}
          />
        ) : null;
      })()}

      {/* Tabs Filter */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          borderBottom: '1px solid var(--sh-border)',
          paddingBottom: 14,
          marginBottom: 28,
        }}
      >
        {([
          { key: 'ALL', label: language === 'hi' ? 'सभी Bookings' : 'All Bookings' },
          { key: 'ACTIVE', label: language === 'hi' ? 'Active Bookings' : 'Active Appointments' },
          { key: 'COMPLETED', label: language === 'hi' ? 'पूरी हुई Services' : 'Completed' },
          { key: 'CANCELLED', label: language === 'hi' ? 'Cancelled' : 'Cancelled' },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              background: 'none',
              border: 'none',
              padding: '6px 14px',
              borderRadius: 'var(--sh-radius-md)',
              fontWeight: 700,
              fontSize: '0.875rem',
              color: activeTab === tab.key ? 'var(--sh-primary)' : 'var(--sh-text-secondary)',
              backgroundColor: activeTab === tab.key ? 'var(--sh-primary-light)' : 'transparent',
              cursor: 'pointer',
              transition: 'var(--sh-transition)',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* States */}
      {error && <ErrorState message={error} onRetry={fetchBookings} />}

      {!error && isLoading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[1, 2, 3].map((n) => (
            <BookingCardSkeleton key={n} />
          ))}
        </div>
      )}

      {!error && !isLoading && filteredBookings.length === 0 && (
        <EmptyState
          title={language === 'hi' ? 'कोई Booking नहीं मिली' : 'No bookings found'}
          description={
            activeTab === 'ACTIVE'
              ? (language === 'hi' ? 'आपकी कोई Active Booking नहीं है।' : 'You do not have any active appointments scheduled.')
              : (language === 'hi' ? 'आपने अभी तक कोई Service Book नहीं की है। अभी हमारे Verified Professionals खोजें।' : 'You have not made any service bookings yet. Explore verified local services now.')
          }
          actionText={language === 'hi' ? 'Services देखें' : 'Browse Services'}
          onAction={() => onNavigate('services')}
        />
      )}

      {!error && !isLoading && filteredBookings.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredBookings.map((b) => (
            <div
              key={b.id || b._id}
              className="sh-card sh-booking-item-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: '120px 1.5fr 1fr',
                gap: 24,
                alignItems: 'center',
              }}
            >
              {/* Service Thumbnail */}
              <div style={{ height: 100, borderRadius: 'var(--sh-radius-md)', overflow: 'hidden' }}>
                <img
                  src={b.serviceId?.imageUrl || 'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_400/v1798301812/servicehub/catalog/photo-1599351431202-1e0f0137899a.jpg'}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {/* Service & Provider Details */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--sh-primary)', letterSpacing: '0.04em' }}>
                    {b.bookingNumber}
                  </span>
                  {getStatusBadge(b.status)}
                </div>

                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 4 }}>
                  {b.serviceId?.name || (language === 'hi' ? 'Service Booking' : 'Service Booking')}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary)', marginBottom: 10 }}>
                  Professional: <strong>{b.providerId?.businessName}</strong>
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: '0.8125rem', color: 'var(--sh-text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={14} /> {b.scheduledDate}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={14} /> {b.scheduledTimeSlot}
                  </span>
                </div>
              </div>

              {/* Price & Action CTA */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  gap: 12,
                  borderLeft: '1px solid var(--sh-border)',
                  paddingLeft: 20,
                }}
                className="sh-booking-item-actions"
              >
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)', display: 'block' }}>
                    {language === 'hi' ? 'कुल कीमत' : 'Total Price'}
                  </span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--sh-text-primary)' }}>
                    ₹{b.totalAmount}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--sh-success)', fontWeight: 600 }}>
                    ● {language === 'hi' ? 'Online Paid' : 'Paid Online'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  {b.status === 'COMPLETED' && (
                    <Button
                      variant="outline"
                      size="sm"
                      iconLeft={<Star size={14} />}
                      onClick={() => handleOpenReview(b)}
                    >
                      {language === 'hi' ? 'Review दें' : 'Rate & Review'}
                    </Button>
                  )}

                  {['PENDING', 'ACCEPTED'].includes(b.status) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      style={{ color: 'var(--sh-danger)' }}
                      iconLeft={<XCircle size={14} />}
                      onClick={() => handleOpenCancel(b)}
                    >
                      {language === 'hi' ? 'Booking Cancel करें' : 'Cancel'}
                    </Button>
                  )}

                  {['COMPLETED', 'CANCELLED'].includes(b.status) && b.paymentStatus === 'PAID' && (
                    <Button
                      variant="outline"
                      size="sm"
                      iconLeft={<RotateCcw size={14} />}
                      onClick={() => {
                        setSelectedBookingForRefund(b);
                        setIsRefundModalOpen(true);
                      }}
                    >
                      {language === 'hi' ? 'रिफंड अनुरोध' : 'Request Refund'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Leave Review Modal */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title={language === 'hi' ? 'Review दें' : 'Leave a Review'}
      >
        {selectedBookingForReview && (
          <form onSubmit={handleSubmitReview}>
            <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.875rem', marginBottom: 16 }}>
              {language === 'hi'
                ? `${selectedBookingForReview.serviceId?.name} के लिए ${selectedBookingForReview.providerId?.businessName} के साथ अपना अनुभव साझा करें।`
                : `Share your experience with ${selectedBookingForReview.providerId?.businessName} for ${selectedBookingForReview.serviceId?.name}.`}
            </p>

            {/* Star Selector */}
            <div style={{ marginBottom: 20 }}>
              <label className="sh-label" style={{ marginBottom: 8, display: 'block' }}>
                {language === 'hi' ? 'Rating दें' : 'Your Rating'}
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                  >
                    <Star
                      size={28}
                      fill={starVal <= rating ? '#F59E0B' : 'transparent'}
                      color={starVal <= rating ? '#F59E0B' : 'var(--sh-text-muted)'}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment Area */}
            <div style={{ marginBottom: 20 }}>
              <label className="sh-label" style={{ marginBottom: 6, display: 'block' }}>
                {language === 'hi' ? 'अपना अनुभव लिखें' : 'Your Feedback'}
              </label>
              <textarea
                className="sh-textarea"
                rows={4}
                placeholder={
                  language === 'hi'
                    ? 'Service की गुणवत्ता, समय की पाबंदी और व्यवहार कैसा रहा?'
                    : 'How was the punctuality, hygiene, and service quality?'
                }
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="ghost" type="button" onClick={() => setIsReviewModalOpen(false)}>
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </Button>
              <Button variant="primary" type="submit" isLoading={isSubmittingReview}>
                {language === 'hi' ? 'Review Submit करें' : 'Publish Review'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Cancel Booking Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title={language === 'hi' ? 'Booking Cancel करें' : 'Cancel Appointment'}
      >
        {selectedBookingForCancel && (
          <form onSubmit={handleSubmitCancel}>
            <p style={{ color: 'var(--sh-text-secondary)', fontSize: '0.875rem', marginBottom: 16 }}>
              {language === 'hi'
                ? `क्या आप Booking #${selectedBookingForCancel.bookingNumber} Cancel करना चाहते हैं? आपका Refund अपने आप Process हो जाएगा।`
                : `Are you sure you want to cancel booking #${selectedBookingForCancel.bookingNumber}? Your payment will be automatically queued for a refund.`}
            </p>

            <div style={{ marginBottom: 20 }}>
              <label className="sh-label" style={{ marginBottom: 6, display: 'block' }}>
                {language === 'hi' ? 'Cancel करने का कारण' : 'Reason for Cancellation'}
              </label>
              <textarea
                className="sh-textarea"
                rows={3}
                placeholder={
                  language === 'hi'
                    ? 'जैसे: समय बदलना है, आपातकाल, गलती से Book हो गया...'
                    : 'E.g., Schedule change, emergency, booked by mistake...'
                }
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="ghost" type="button" onClick={() => setIsCancelModalOpen(false)}>
                {language === 'hi' ? 'Booking जारी रखें' : 'Keep Booking'}
              </Button>
              <Button variant="danger" type="submit" isLoading={isSubmittingCancel}>
                {language === 'hi' ? 'हाँ, Cancel करें' : 'Confirm Cancellation'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <RequestRefundModal
        isOpen={isRefundModalOpen}
        onClose={() => {
          setIsRefundModalOpen(false);
          setSelectedBookingForRefund(null);
        }}
        booking={selectedBookingForRefund}
        isDark={theme === 'dark'}
        onSuccess={() => {
          fetchBookings();
        }}
      />
    </div>
  );
};
