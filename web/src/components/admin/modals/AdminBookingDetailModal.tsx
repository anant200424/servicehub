import React, { useState, useEffect } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { apiRequest } from '../../../services/apiClient';

interface AdminBookingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: any;
}

export const AdminBookingDetailModal: React.FC<AdminBookingDetailModalProps> = ({
  isOpen,
  onClose,
  booking,
}) => {
  const [timelineEvents, setTimelineEvents] = useState<any[]>([]);
  const [isTimelineLoading, setIsTimelineLoading] = useState(false);

  // Matching Intelligence States
  const [showMatching, setShowMatching] = useState(false);
  const [isMatchingLoading, setIsMatchingLoading] = useState(false);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [reassigningProviderId, setReassigningProviderId] = useState<string | null>(null);
  const [reassignReason, setReassignReason] = useState('Operational dispatch reallocation');
  const [isReassignSubmitting, setIsReassignSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchMatchCandidates = async () => {
    if (showMatching) {
      setShowMatching(false);
      return;
    }
    const bookingId = booking?.id || booking?._id;
    if (!bookingId) return;

    setIsMatchingLoading(true);
    setSuccessMsg(null);
    try {
      const res = await apiRequest(`/admin/bookings/${bookingId}/match-candidates`);
      if (res.success && res.data?.candidates) {
        setCandidates(res.data.candidates);
        setShowMatching(true);
      }
    } catch {
      setCandidates([]);
    } finally {
      setIsMatchingLoading(false);
    }
  };

  const handleConfirmReassign = async (newProviderId: string) => {
    const bookingId = booking?.id || booking?._id;
    if (!bookingId) return;

    setIsReassignSubmitting(true);
    try {
      const res = await apiRequest(`/admin/bookings/${bookingId}/reassign`, {
        method: 'POST',
        body: JSON.stringify({
          providerId: newProviderId,
          reason: reassignReason || 'Operational dispatch reallocation',
        }),
      });

      if (res.success) {
        setSuccessMsg('Specialist successfully reassigned! Audit trail & notifications dispatched.');
        setReassigningProviderId(null);
        setShowMatching(false);
        // Refresh timeline
        apiRequest(`/admin/bookings/${bookingId}/timeline`).then((tRes) => {
          if (tRes.success && tRes.data?.timeline) {
            setTimelineEvents(tRes.data.timeline);
          }
        });
      }
    } catch {
      // Keep state
    } finally {
      setIsReassignSubmitting(false);
    }
  };

  useEffect(() => {
    const bookingId = booking?.id || booking?._id;
    if (isOpen && bookingId) {
      setShowMatching(false);
      setSuccessMsg(null);
      setIsTimelineLoading(true);
      apiRequest(`/admin/bookings/${bookingId}/timeline`)
        .then((res) => {
          if (res.success && res.data?.timeline) {
            setTimelineEvents(res.data.timeline);
          } else {
            setTimelineEvents([]);
          }
        })
        .catch(() => setTimelineEvents([]))
        .finally(() => setIsTimelineLoading(false));
    } else {
      setTimelineEvents([]);
      setShowMatching(false);
    }
  }, [isOpen, booking]);

  if (!booking) return null;

  return (
    <Modal
      isOpen={isOpen && Boolean(booking)}
      onClose={onClose}
      title="Booking Order Verification & Dispatch"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#172033' }}>
              {booking.serviceId?.name || 'Home Service'}
            </h3>
            <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#8A93A3' }}>
              Ref #{booking.bookingNumber || ((booking.id || booking._id) || '').slice(-8).toUpperCase()}
            </span>
          </div>
          <span
            className={`sh-badge ${
              booking.status === 'COMPLETED'
                ? 'sh-badge-completed'
                : booking.status === 'CANCELLED'
                ? 'sh-badge-cancelled'
                : 'sh-badge-pending'
            }`}
          >
            {booking.status}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 14,
            backgroundColor: '#F8FAFC',
            padding: 16,
            borderRadius: 12,
            border: '1px solid #E9ECF1',
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', color: '#8A93A3', display: 'block' }}>Customer</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#172033' }}>
              {booking.customerId?.firstName} {booking.customerId?.lastName}
            </span>
            <div style={{ fontSize: '0.75rem', color: '#8A93A3' }}>
              {booking.customerId?.email}
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', color: '#8A93A3', display: 'block' }}>Assigned Specialist</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#172033' }}>
              {booking.providerId?.businessName || 'Auto-dispatch queue'}
            </span>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', color: '#8A93A3', display: 'block' }}>Scheduled Arrival</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#172033' }}>
              {booking.scheduledDate ? new Date(booking.scheduledDate.includes('-') ? booking.scheduledDate.replace(/-/g, '/') : booking.scheduledDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today'} at {booking.scheduledTimeSlot || booking.timeSlot || booking.scheduledSlot || '10:00 AM'}
            </span>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', color: '#8A93A3', display: 'block' }}>Total Paid Amount</span>
            <span style={{ fontSize: '1.125rem', fontWeight: 800, color: '#172033' }}>
              ₹{(booking.pricing?.total || booking.totalPrice || booking.amount || 499).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {booking.completionOtp && (
          <div
            style={{
              backgroundColor: '#FFF1F5',
              border: '1px dashed #F8BBD0',
              padding: '12px 16px',
              borderRadius: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#E91E63', display: 'block' }}>
                Customer Completion OTP
              </span>
              <span style={{ fontSize: '0.75rem', color: '#5F6878' }}>
                Share with specialist at doorstep once service is verified.
              </span>
            </div>
            <span style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '1.25rem', color: '#E91E63' }}>
              {booking.completionOtp}
            </span>
          </div>
        )}

        {/* Feature 4: Intelligent Specialist Matching & Operational Reassignment */}
        {['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(booking.status) && (
          <div
            style={{
              padding: '14px',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E9ECF1',
              borderRadius: 10,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: '#172033', display: 'block' }}>
                  Intelligent Specialist Dispatch & Matching
                </span>
                <span style={{ fontSize: '0.75rem', color: '#5F6878' }}>
                  Deterministic ranking by distance, schedule availability, active workload, and performance.
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchMatchCandidates}
                disabled={isMatchingLoading}
                style={{ fontSize: '0.75rem' }}
              >
                {isMatchingLoading ? 'Analyzing...' : showMatching ? 'Hide Candidates' : 'Find Best Matches'}
              </Button>
            </div>

            {successMsg && (
              <div style={{ padding: '8px 12px', backgroundColor: '#DCFCE7', color: '#15803D', borderRadius: 6, fontSize: '0.75rem', fontWeight: 600 }}>
                ✓ {successMsg}
              </div>
            )}

            {showMatching && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                {candidates.length === 0 ? (
                  <div style={{ padding: '16px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    No other approved specialists accredited for this service.
                  </div>
                ) : (
                  candidates.map((cand) => (
                    <div
                      key={cand.providerId}
                      style={{
                        padding: '10px 12px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E9ECF1',
                        borderRadius: 8,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.8125rem',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <strong style={{ color: '#172033' }}>{cand.businessName}</strong>
                          <span
                            style={{
                              fontSize: '0.6875rem',
                              fontWeight: 800,
                              padding: '2px 6px',
                              borderRadius: 4,
                              backgroundColor: cand.matchScore >= 80 ? '#ECFDF3' : '#FFF7ED',
                              color: cand.matchScore >= 80 ? '#16A34A' : '#D97706',
                              border: `1px solid ${cand.matchScore >= 80 ? '#BBF7D0' : '#FED7AA'}`,
                            }}
                          >
                            {cand.matchScore}% Match
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#D97706' }}>
                            ★ {cand.rating.toFixed(1)}
                          </span>
                        </div>
                        <div style={{ color: '#5F6878', fontSize: '0.75rem', marginTop: 2 }}>
                          {cand.distanceKm} km away • {cand.activeWorkload} active jobs • Score: {cand.performanceScore}/100
                        </div>
                        <div style={{ color: '#16A34A', fontSize: '0.6875rem', marginTop: 2 }}>
                          {cand.reasons.slice(0, 2).join(' • ')}
                        </div>
                      </div>

                      <div>
                        {reassigningProviderId === cand.providerId ? (
                          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                            <input
                              type="text"
                              placeholder="Reason..."
                              value={reassignReason}
                              onChange={(e) => setReassignReason(e.target.value)}
                              style={{
                                padding: '4px 8px',
                                fontSize: '0.75rem',
                                border: '1px solid #E9ECF1',
                                borderRadius: 4,
                                width: 130,
                              }}
                            />
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={isReassignSubmitting}
                              onClick={() => handleConfirmReassign(cand.providerId)}
                              style={{ fontSize: '0.6875rem', padding: '4px 8px' }}
                            >
                              Confirm
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setReassigningProviderId(null)}
                              style={{ fontSize: '0.6875rem', padding: '4px 6px' }}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReassigningProviderId(cand.providerId);
                              setReassignReason('Operational dispatch reallocation');
                            }}
                            style={{ fontSize: '0.75rem' }}
                          >
                            Reassign
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Feature 3: Verified Chronological Booking Timeline */}
        <div style={{ marginTop: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 800, color: '#172033', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
              Authoritative Lifecycle Timeline
            </span>
            <span style={{ fontSize: '0.6875rem', backgroundColor: '#F8FAFC', border: '1px solid #E9ECF1', padding: '2px 6px', borderRadius: 4, fontWeight: 700, color: '#5F6878' }}>
              Real Database Events
            </span>
          </div>

          {isTimelineLoading ? (
            <div style={{ fontSize: '0.8125rem', color: '#8A93A3', padding: '12px 0' }}>
              Loading chronological event timeline...
            </div>
          ) : timelineEvents.length === 0 ? (
            <div style={{ fontSize: '0.8125rem', color: '#8A93A3', padding: '12px 0' }}>
              No recorded status transitions yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, position: 'relative', paddingLeft: 14 }}>
              <div
                style={{
                  position: 'absolute',
                  left: 20,
                  top: 10,
                  bottom: 10,
                  width: 2,
                  backgroundColor: '#E9ECF1',
                }}
              />
              {timelineEvents.map((ev: any, idx: number) => (
                <div key={ev.id || idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, position: 'relative' }}>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      backgroundColor: idx === timelineEvents.length - 1 ? '#E91E63' : '#2563EB',
                      border: '2px solid #FFFFFF',
                      boxShadow: '0 0 0 2px rgba(233, 30, 99, 0.2)',
                      flexShrink: 0,
                      marginTop: 3,
                      zIndex: 1,
                    }}
                  />
                  <div style={{ flex: 1, backgroundColor: '#F8FAFC', border: '1px solid #E9ECF1', borderRadius: 8, padding: '8px 12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#172033' }}>
                        {ev.title}
                      </span>
                      <span style={{ fontSize: '0.6875rem', color: '#8A93A3' }}>
                        {new Date(ev.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#5F6878', marginTop: 2 }}>
                      Actor: <strong>{ev.actor}</strong> ({ev.actorRole})
                    </div>
                    {ev.notes && (
                      <div style={{ fontSize: '0.75rem', color: '#172033', marginTop: 4, fontStyle: 'italic' }}>
                        "{ev.notes}"
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AdminBookingDetailModal;
