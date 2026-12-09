import React, { useState } from 'react';
import {
  X,
  Clock,
  Shield,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RotateCcw,
  CreditCard,
  User,
  Send,
  Lock,
} from 'lucide-react';
import {
  RefundRequest,
  formatRefundCurrency,
  REFUND_REASON_LABELS,
} from './refundTypes.js';

interface RefundDetailModalProps {
  refund: RefundRequest | null;
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  onReview: (refundId: string, note?: string) => Promise<void>;
  onApprove: (refundId: string, approvedAmount?: number, note?: string) => Promise<void>;
  onReject: (refundId: string, rejectionReason: string) => Promise<void>;
  onProcess: (refundId: string) => Promise<void>;
  onAddNote: (refundId: string, text: string) => Promise<void>;
}

export const RefundDetailModal: React.FC<RefundDetailModalProps> = ({
  refund,
  isOpen,
  onClose,
  isDark,
  onReview,
  onApprove,
  onReject,
  onProcess,
  onAddNote,
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'NOTES' | 'TIMELINE'>('OVERVIEW');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'NONE' | 'APPROVE' | 'REJECT'>('NONE');
  const [customApprovedAmount, setCustomApprovedAmount] = useState<number>(0);
  const [actionNote, setActionNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [newInternalNote, setNewInternalNote] = useState('');

  if (!isOpen || !refund) return null;

  const handleOpenApprove = () => {
    setCustomApprovedAmount(refund.requestedAmount);
    setActionNote('');
    setErrorMsg(null);
    setActionType('APPROVE');
  };

  const handleOpenReject = () => {
    setRejectionReason('');
    setErrorMsg(null);
    setActionType('REJECT');
  };

  const handleApproveSubmit = async () => {
    if (customApprovedAmount <= 0) {
      setErrorMsg('Approved amount must be greater than zero.');
      return;
    }
    if (customApprovedAmount > refund.remainingRefundableAmount) {
      setErrorMsg(`Approved amount cannot exceed remaining refundable balance of ₹${refund.remainingRefundableAmount}.`);
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onApprove(refund._id, customApprovedAmount, actionNote.trim() || undefined);
      setActionType('NONE');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to approve refund.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectionReason.trim()) {
      setErrorMsg('Rejection reason is mandatory.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onReject(refund._id, rejectionReason.trim());
      setActionType('NONE');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reject refund.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProcessSubmit = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onProcess(refund._id);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gateway disbursement failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInternalNote.trim()) return;
    setIsSubmitting(true);
    try {
      await onAddNote(refund._id, newInternalNote.trim());
      setNewInternalNote('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to add internal note.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalBg = isDark ? '#111827' : '#FFFFFF';
  const cardBg = isDark ? '#1F2937' : '#F9FAFB';
  const borderColor = isDark ? '#374151' : '#E5E7EB';
  const textPrimary = isDark ? '#F9FAFB' : '#111827';
  const textSecondary = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 10001,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: modalBg,
          borderRadius: 16,
          border: `1px solid ${borderColor}`,
          width: '100%',
          maxWidth: 680,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '14px 18px',
            borderBottom: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: textPrimary }}>
              Refund {refund.refundNumber}
            </span>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 6,
                backgroundColor: isDark ? '#374151' : '#E5E7EB',
                color: textPrimary,
              }}
            >
              {refund.status}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: textSecondary, cursor: 'pointer', padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab switcher */}
        <div
          style={{
            display: 'flex',
            borderBottom: `1px solid ${borderColor}`,
            backgroundColor: isDark ? '#162032' : '#F8FAFC',
          }}
        >
          {(['OVERVIEW', 'NOTES', 'TIMELINE'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '10px 16px',
                fontSize: '0.8rem',
                fontWeight: activeTab === tab ? 700 : 500,
                color: activeTab === tab ? '#E11D48' : textSecondary,
                border: 'none',
                borderBottom: activeTab === tab ? '2px solid #E11D48' : '2px solid transparent',
                backgroundColor: 'transparent',
                cursor: 'pointer',
              }}
            >
              {tab === 'OVERVIEW' && 'Financial Overview & Actions'}
              {tab === 'NOTES' && `Internal Staff Notes (${refund.internalNotes?.length || 0})`}
              {tab === 'TIMELINE' && `Audit Trail (${refund.timeline?.length || 0})`}
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ padding: 18, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {errorMsg && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECDD3',
                color: '#DC2626',
                fontSize: '0.8125rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertTriangle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'OVERVIEW' && (
            <>
              {/* Financial Box */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 12,
                  border: `1px solid ${borderColor}`,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: textSecondary, marginBottom: 10 }}>
                  Authoritative Financial Balance
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                  <div>
                    <span style={{ fontSize: '0.68rem', color: textSecondary }}>Original Paid</span>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: textPrimary }}>
                      {formatRefundCurrency(refund.originalAmount, refund.currency)}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.68rem', color: textSecondary }}>Already Refunded</span>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#D97706' }}>
                      {formatRefundCurrency(refund.alreadyRefundedAmount, refund.currency)}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.68rem', color: textSecondary }}>Remaining Refundable</span>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>
                      {formatRefundCurrency(refund.remainingRefundableAmount, refund.currency)}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.68rem', color: textSecondary }}>Customer Requested</span>
                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#DC2626' }}>
                      {formatRefundCurrency(refund.requestedAmount, refund.currency)}
                    </div>
                  </div>
                </div>

                {refund.approvedAmount !== undefined && (
                  <div
                    style={{
                      marginTop: 10,
                      paddingTop: 8,
                      borderTop: `1px dashed ${borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: textSecondary }}>
                      Approved Amount:
                    </span>
                    <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#7C3AED' }}>
                      {formatRefundCurrency(refund.approvedAmount, refund.currency)}
                    </span>
                  </div>
                )}
              </div>

              {/* Customer & Booking Context */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ backgroundColor: cardBg, borderRadius: 10, border: `1px solid ${borderColor}`, padding: 12 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: textSecondary, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <User size={13} />
                    <span>Customer Details</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                    {refund.customerId?.name || 'Customer'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 2 }}>
                    {refund.customerId?.email}
                  </div>
                </div>

                <div style={{ backgroundColor: cardBg, borderRadius: 10, border: `1px solid ${borderColor}`, padding: 12 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: textSecondary, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <CreditCard size={13} />
                    <span>Booking & Gateway</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: textPrimary }}>
                    Booking #{refund.bookingId?.bookingNumber || 'N/A'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 2 }}>
                    Order: {refund.paymentId?.orderId || 'N/A'}
                  </div>
                  {refund.gatewayRefundId && (
                    <div style={{ fontSize: '0.72rem', color: '#059669', marginTop: 2, fontFamily: 'monospace' }}>
                      Gateway Ref: {refund.gatewayRefundId}
                    </div>
                  )}
                </div>
              </div>

              {/* Reason Box */}
              <div style={{ backgroundColor: cardBg, borderRadius: 10, border: `1px solid ${borderColor}`, padding: 12 }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: textSecondary }}>
                  Claim Reason: {REFUND_REASON_LABELS[refund.reason] || refund.reason}
                </div>
                <div style={{ fontSize: '0.8125rem', color: textPrimary, marginTop: 4 }}>
                  {refund.customerNote || 'No supplementary notes provided by customer.'}
                </div>
                {refund.rejectionReason && (
                  <div style={{ marginTop: 6, padding: '6px 8px', borderRadius: 6, backgroundColor: '#FEF2F2', color: '#DC2626', fontSize: '0.75rem' }}>
                    <strong>Rejection:</strong> {refund.rejectionReason}
                  </div>
                )}
                {refund.failureReason && (
                  <div style={{ marginTop: 6, padding: '6px 8px', borderRadius: 6, backgroundColor: '#FEF2F2', color: '#DC2626', fontSize: '0.75rem' }}>
                    <strong>Failure Detail:</strong> {refund.failureReason}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  backgroundColor: isDark ? '#162032' : '#F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {refund.status === 'REQUESTED' && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => onReview(refund._id)}
                      style={{
                        padding: '7px 12px',
                        borderRadius: 6,
                        border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                        color: textPrimary,
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Start Investigation
                    </button>
                  )}

                  {['REQUESTED', 'UNDER_REVIEW'].includes(refund.status) && (
                    <>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleOpenApprove}
                        style={{
                          padding: '7px 14px',
                          borderRadius: 6,
                          border: 'none',
                          backgroundColor: '#059669',
                          color: '#FFFFFF',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <CheckCircle size={14} />
                        <span>Approve Refund</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleOpenReject}
                        style={{
                          padding: '7px 14px',
                          borderRadius: 6,
                          border: 'none',
                          backgroundColor: '#DC2626',
                          color: '#FFFFFF',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <XCircle size={14} />
                        <span>Reject Request</span>
                      </button>
                    </>
                  )}

                  {['APPROVED', 'FAILED'].includes(refund.status) && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleProcessSubmit}
                      style={{
                        padding: '7px 14px',
                        borderRadius: 6,
                        border: 'none',
                        backgroundColor: '#7C3AED',
                        color: '#FFFFFF',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <RotateCcw size={14} />
                      <span>{refund.status === 'FAILED' ? 'Retry Disbursement' : 'Disburse via Gateway'}</span>
                    </button>
                  )}
                </div>

                <div style={{ fontSize: '0.72rem', color: textSecondary }}>
                  {refund.status === 'PROCESSED' && '✓ Settlement confirmed by gateway'}
                  {refund.status === 'REJECTED' && '✕ Finalized as rejected'}
                </div>
              </div>

              {/* Inline Approve Form */}
              {actionType === 'APPROVE' && (
                <div style={{ backgroundColor: isDark ? '#1C1917' : '#FEF3C7', border: '1px solid #F59E0B', borderRadius: 10, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: '0.825rem', fontWeight: 700, color: isDark ? '#FCD34D' : '#92400E' }}>
                    Confirm Refund Approval
                  </div>
                  <div>
                    <label style={{ fontSize: '0.72rem', fontWeight: 600, display: 'block', marginBottom: 2 }}>
                      Approved Amount (₹):
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={refund.remainingRefundableAmount}
                      value={customApprovedAmount}
                      onChange={(e) => setCustomApprovedAmount(Number(e.target.value))}
                      style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #CBD5E1', fontSize: '0.825rem', width: 120 }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                    <button type="button" onClick={() => setActionType('NONE')} style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #CBD5E1', background: 'none', cursor: 'pointer', fontSize: '0.75rem' }}>
                      Cancel
                    </button>
                    <button type="button" disabled={isSubmitting} onClick={handleApproveSubmit} style={{ padding: '5px 12px', borderRadius: 6, backgroundColor: '#059669', color: '#FFFFFF', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.75rem' }}>
                      {isSubmitting ? 'Approving...' : 'Confirm Approval'}
                    </button>
                  </div>
                </div>
              )}

              {/* Inline Reject Form */}
              {actionType === 'REJECT' && (
                <div style={{ backgroundColor: isDark ? '#261214' : '#FFF1F2', border: '1px solid #E11D48', borderRadius: 10, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#E11D48' }}>
                    Confirm Refund Rejection
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Provide business justification for rejection..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #CBD5E1', fontSize: '0.825rem', width: '100%', boxSizing: 'border-box' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                    <button type="button" onClick={() => setActionType('NONE')} style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #CBD5E1', background: 'none', cursor: 'pointer', fontSize: '0.75rem' }}>
                      Cancel
                    </button>
                    <button type="button" disabled={isSubmitting} onClick={handleRejectSubmit} style={{ padding: '5px 12px', borderRadius: 6, backgroundColor: '#DC2626', color: '#FFFFFF', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.75rem' }}>
                      {isSubmitting ? 'Rejecting...' : 'Confirm Rejection'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'NOTES' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 6, backgroundColor: isDark ? '#1E293B' : '#F1F5F9', color: textSecondary, fontSize: '0.72rem' }}>
                <Lock size={13} />
                <span>Internal staff notes are strictly protected and never visible to customers.</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {refund.internalNotes && refund.internalNotes.length > 0 ? (
                  refund.internalNotes.map((note, idx) => (
                    <div key={idx} style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}`, borderRadius: 8, padding: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: textSecondary }}>
                        <span style={{ fontWeight: 700, color: textPrimary }}>{note.authorName}</span>
                        <span>{new Date(note.createdAt).toLocaleString()}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: textPrimary, marginTop: 4 }}>{note.note}</div>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: '0.78rem', color: textSecondary, textAlign: 'center', padding: 16 }}>No internal notes recorded.</div>
                )}
              </div>
              <form onSubmit={handleAddNoteSubmit} style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <input
                  type="text"
                  placeholder="Add confidential investigation note..."
                  value={newInternalNote}
                  onChange={(e) => setNewInternalNote(e.target.value)}
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 6, border: `1px solid ${borderColor}`, backgroundColor: isDark ? '#1E293B' : '#FFFFFF', color: textPrimary, fontSize: '0.8rem' }}
                />
                <button type="submit" disabled={isSubmitting || !newInternalNote.trim()} style={{ padding: '7px 12px', borderRadius: 6, backgroundColor: '#E11D48', color: '#FFFFFF', border: 'none', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Send size={12} />
                  <span>Add Note</span>
                </button>
              </form>
            </div>
          )}

          {activeTab === 'TIMELINE' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {refund.timeline && refund.timeline.length > 0 ? (
                refund.timeline.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 10px', borderRadius: 8, backgroundColor: cardBg, border: `1px solid ${borderColor}` }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', backgroundColor: isDark ? '#374151' : '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Clock size={12} color={textSecondary} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: textPrimary }}>{item.action}</span>
                        <span style={{ fontSize: '0.68rem', color: textSecondary }}>{new Date(item.timestamp).toLocaleString()}</span>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: textSecondary, marginTop: 2 }}>
                        Actor: {item.actorName || item.actorRole || 'System'}
                      </div>
                      {item.details && <div style={{ fontSize: '0.75rem', color: textPrimary, marginTop: 3 }}>{item.details}</div>}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: '0.78rem', color: textSecondary, textAlign: 'center', padding: 16 }}>No timeline events recorded.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
