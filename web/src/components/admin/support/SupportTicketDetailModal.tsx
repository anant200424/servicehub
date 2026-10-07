import React, { useState } from 'react';
import {
  X,
  Send,
  Lock,
  MessageSquare,
  History,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  ExternalLink,
  Shield,
  Layers,
  ChevronRight,
} from 'lucide-react';
import {
  SupportTicket,
  TicketStatus,
  TicketPriority,
  TicketMessage,
  TicketActivity,
  STATUS_CONFIG,
  PRIORITY_CONFIG,
} from '../../support/supportTypes.js';

interface SupportTicketDetailModalProps {
  ticket: SupportTicket | null;
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  language: string;
  onSendMessage: (ticketId: string, message: string, isInternal: boolean) => Promise<boolean>;
  onUpdateStatus: (ticketId: string, status: TicketStatus, resolutionNotes?: string) => Promise<boolean>;
  onUpdatePriority: (ticketId: string, priority: TicketPriority) => Promise<boolean>;
  onAssignTicket: (ticketId: string, assignedToId: string | null) => Promise<boolean>;
  staffMembers?: Array<{ _id: string; fullName: string; email: string; role: string }>;
}

export const SupportTicketDetailModal: React.FC<SupportTicketDetailModalProps> = ({
  ticket,
  isOpen,
  onClose,
  isDark,
  language,
  onSendMessage,
  onUpdateStatus,
  onUpdatePriority,
  onAssignTicket,
  staffMembers = [],
}) => {
  const [activeTab, setActiveTab] = useState<'CONVERSATION' | 'TIMELINE'>('CONVERSATION');
  const [replyMessage, setReplyMessage] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSubmittingMessage, setIsSubmittingMessage] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [resolutionModalOpen, setResolutionModalOpen] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');

  if (!isOpen || !ticket) return null;

  const currentStatusConfig = STATUS_CONFIG[ticket.status] || {
    label: ticket.status,
    bg: '#F1F5F9',
    text: '#475569',
  };
  const currentPriorityConfig = PRIORITY_CONFIG[ticket.priority] || {
    label: ticket.priority,
    bg: '#F1F5F9',
    text: '#475569',
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || isSubmittingMessage) return;

    setIsSubmittingMessage(true);
    const success = await onSendMessage(ticket._id, replyMessage.trim(), isInternalNote);
    setIsSubmittingMessage(false);

    if (success) {
      setReplyMessage('');
      setIsInternalNote(false);
    }
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (newStatus === ticket.status) return;
    if (newStatus === 'RESOLVED' || newStatus === 'CLOSED') {
      setResolutionModalOpen(true);
      return;
    }
    setIsUpdatingStatus(true);
    await onUpdateStatus(ticket._id, newStatus);
    setIsUpdatingStatus(false);
  };

  const handleConfirmResolution = async () => {
    setIsUpdatingStatus(true);
    await onUpdateStatus(ticket._id, 'RESOLVED', resolutionNotes);
    setIsUpdatingStatus(false);
    setResolutionModalOpen(false);
    setResolutionNotes('');
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '920px',
          maxHeight: '92vh',
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          borderRadius: '14px',
          border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: `1px solid ${isDark ? '#1E293B' : '#E2E8F0'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: '0.95rem',
                fontWeight: 700,
                color: isDark ? '#38BDF8' : '#0284C7',
                padding: '2px 8px',
                borderRadius: '6px',
                backgroundColor: isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(2, 132, 199, 0.08)',
              }}
            >
              {ticket.ticketNumber}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '6px',
                backgroundColor: currentPriorityConfig.bg,
                color: currentPriorityConfig.text,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              {ticket.priority === 'URGENT' && <AlertTriangle size={12} />}
              {currentPriorityConfig.label}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '6px',
                backgroundColor: currentStatusConfig.bg,
                color: currentStatusConfig.text,
              }}
            >
              {currentStatusConfig.label}
            </span>
          </div>

          <button
            onClick={onClose}
            style={{
              padding: '6px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              color: isDark ? '#94A3B8' : '#64748B',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(260px, 1fr)', flex: 1, overflow: 'hidden' }}>
          {/* Main Column: Subject, Messages / Timeline */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              borderRight: `1px solid ${isDark ? '#1E293B' : '#E2E8F0'}`,
              overflowY: 'auto',
            }}
          >
            {/* Subject & Description Card */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: `1px solid ${isDark ? '#1E293B' : '#E2E8F0'}`,
                backgroundColor: isDark ? 'rgba(15, 23, 42, 0.4)' : '#FFFFFF',
              }}
            >
              <h2
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 700,
                  color: isDark ? '#F1F5F9' : '#0F172A',
                  margin: '0 0 8px 0',
                }}
              >
                {ticket.subject}
              </h2>
              <p
                style={{
                  fontSize: '0.875rem',
                  color: isDark ? '#CBD5E1' : '#334155',
                  lineHeight: 1.5,
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {ticket.description}
              </p>
            </div>

            {/* Tabs Bar: Conversation vs Timeline */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 20px',
                borderBottom: `1px solid ${isDark ? '#1E293B' : '#E2E8F0'}`,
                backgroundColor: isDark ? '#0B1120' : '#F8FAFC',
              }}
            >
              <button
                type="button"
                onClick={() => setActiveTab('CONVERSATION')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: activeTab === 'CONVERSATION' ? (isDark ? '#1E293B' : '#FFFFFF') : 'transparent',
                  color: activeTab === 'CONVERSATION' ? (isDark ? '#38BDF8' : '#0284C7') : (isDark ? '#94A3B8' : '#64748B'),
                  boxShadow: activeTab === 'CONVERSATION' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                <MessageSquare size={14} />
                {language === 'hi' ? 'बातचीत' : 'Conversation'} ({ticket.messages?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('TIMELINE')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: activeTab === 'TIMELINE' ? (isDark ? '#1E293B' : '#FFFFFF') : 'transparent',
                  color: activeTab === 'TIMELINE' ? (isDark ? '#38BDF8' : '#0284C7') : (isDark ? '#94A3B8' : '#64748B'),
                  boxShadow: activeTab === 'TIMELINE' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                <History size={14} />
                {language === 'hi' ? 'गतिविधि इतिहास' : 'Activity Timeline'}
              </button>
            </div>

            {/* Conversation View */}
            {activeTab === 'CONVERSATION' && (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '300px',
                }}
              >
                <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                  {ticket.messages && ticket.messages.length > 0 ? (
                    ticket.messages.map((msg: TicketMessage, idx: number) => (
                      <div
                        key={idx}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '10px',
                          backgroundColor: msg.isInternal
                            ? isDark
                              ? 'rgba(245, 158, 11, 0.12)'
                              : '#FEF3C7'
                            : isDark
                            ? '#1E293B'
                            : '#F1F5F9',
                          border: msg.isInternal
                            ? `1px solid ${isDark ? '#D97706' : '#FDE68A'}`
                            : `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#0F172A' }}>
                              {msg.senderName}
                            </span>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                padding: '1px 6px',
                                borderRadius: '4px',
                                backgroundColor: isDark ? '#334155' : '#E2E8F0',
                                color: isDark ? '#94A3B8' : '#475569',
                              }}
                            >
                              {msg.senderRole}
                            </span>
                            {msg.isInternal && (
                              <span
                                style={{
                                  fontSize: '0.675rem',
                                  fontWeight: 700,
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  backgroundColor: '#D97706',
                                  color: '#FFFFFF',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                }}
                              >
                                <Lock size={10} />
                                STAFF ONLY NOTE
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: '0.75rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: isDark ? '#E2E8F0' : '#1E293B', whiteSpace: 'pre-wrap' }}>
                          {msg.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '30px 0', color: isDark ? '#64748B' : '#94A3B8' }}>
                      {language === 'hi' ? 'अभी कोई संदेश नहीं है' : 'No messages in this ticket yet.'}
                    </div>
                  )}
                </div>

                {/* Reply Form */}
                <form
                  onSubmit={handleSend}
                  style={{
                    padding: '12px 16px',
                    borderTop: `1px solid ${isDark ? '#1E293B' : '#E2E8F0'}`,
                    backgroundColor: isDark ? '#0B1120' : '#F8FAFC',
                  }}
                >
                  <textarea
                    rows={2}
                    placeholder={
                      isInternalNote
                        ? language === 'hi'
                          ? 'आंतरिक नोट लिखें (केवल स्टाफ देख सकता है)...'
                          : 'Write an internal staff note (never visible to customer/provider)...'
                        : language === 'hi'
                        ? 'उत्तर लिखें (ग्राहक/प्रदाता को दिखेगा)...'
                        : 'Reply to customer/provider...'
                    }
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      border: isInternalNote
                        ? '1px solid #F59E0B'
                        : `1px solid ${isDark ? '#334155' : '#CBD5E1'}`,
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      color: isDark ? '#F8FAFC' : '#0F172A',
                      outline: 'none',
                      resize: 'none',
                      marginBottom: '8px',
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.8rem', color: isDark ? '#F59E0B' : '#B45309' }}>
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={(e) => setIsInternalNote(e.target.checked)}
                        style={{ cursor: 'pointer' }}
                      />
                      <Lock size={13} />
                      <span style={{ fontWeight: 600 }}>
                        {language === 'hi' ? 'आंतरिक नोट (केवल स्टाफ)' : 'Internal Note (Staff Only)'}
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={isSubmittingMessage || !replyMessage.trim()}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: isInternalNote ? '#D97706' : '#2563EB',
                        color: '#FFFFFF',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: isSubmittingMessage || !replyMessage.trim() ? 'not-allowed' : 'pointer',
                        opacity: isSubmittingMessage || !replyMessage.trim() ? 0.6 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Send size={13} />
                      {isSubmittingMessage ? 'Sending...' : isInternalNote ? 'Save Note' : 'Send Reply'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Timeline View */}
            {activeTab === 'TIMELINE' && (
              <div style={{ padding: '16px 20px', overflowY: 'auto' }}>
                {(ticket.activityTimeline || ticket.activity) && (ticket.activityTimeline?.length || ticket.activity?.length || 0) > 0 ? (
                  <div style={{ position: 'relative', paddingLeft: '20px' }}>
                    <div
                      style={{
                        position: 'absolute',
                        left: '6px',
                        top: '8px',
                        bottom: '8px',
                        width: '2px',
                        backgroundColor: isDark ? '#334155' : '#E2E8F0',
                      }}
                    />
                    {(ticket.activityTimeline || ticket.activity || []).map((act: TicketActivity, idx: number) => (
                      <div key={idx} style={{ position: 'relative', marginBottom: '16px' }}>
                        <div
                          style={{
                            position: 'absolute',
                            left: '-20px',
                            top: '4px',
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            backgroundColor: isDark ? '#38BDF8' : '#0284C7',
                            border: `2px solid ${isDark ? '#0F172A' : '#FFFFFF'}`,
                          }}
                        />
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#0F172A' }}>
                            {act.action.replace(/_/g, ' ')}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                            {new Date(act.timestamp || act.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          {act.details}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '24px 0', color: isDark ? '#64748B' : '#94A3B8' }}>
                    No activity recorded yet.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar Column: Controls, Assignment, Entity Links */}
          <div
            style={{
              padding: '16px 18px',
              backgroundColor: isDark ? '#0B1120' : '#F8FAFC',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              overflowY: 'auto',
            }}
          >
            {/* Status Control */}
            <div>
              <label style={{ fontSize: '0.725rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', display: 'block', marginBottom: '6px' }}>
                STATUS
              </label>
              <select
                value={ticket.status}
                onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
                disabled={isUpdatingStatus}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  border: `1px solid ${isDark ? '#334155' : '#CBD5E1'}`,
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                }}
              >
                <option value="OPEN">OPEN</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="WAITING_FOR_CUSTOMER">WAITING FOR CUSTOMER</option>
                <option value="WAITING_FOR_PROVIDER">WAITING FOR PROVIDER</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>

            {/* Priority Control */}
            <div>
              <label style={{ fontSize: '0.725rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', display: 'block', marginBottom: '6px' }}>
                PRIORITY
              </label>
              <select
                value={ticket.priority}
                onChange={(e) => onUpdatePriority(ticket._id, e.target.value as TicketPriority)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  border: `1px solid ${isDark ? '#334155' : '#CBD5E1'}`,
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                }}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>

            {/* Assignment Control */}
            <div>
              <label style={{ fontSize: '0.725rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', display: 'block', marginBottom: '6px' }}>
                ASSIGNED AGENT
              </label>
              <select
                value={ticket.assignedTo?._id || ''}
                onChange={(e) => onAssignTicket(ticket._id, e.target.value || null)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  border: `1px solid ${isDark ? '#334155' : '#CBD5E1'}`,
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                }}
              >
                <option value="">Unassigned</option>
                {staffMembers.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.fullName || s.email} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Requester Information */}
            <div
              style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
              }}
            >
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', display: 'block', marginBottom: '6px' }}>
                REQUESTER
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: isDark ? '#334155' : '#E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {ticket.createdBy?.fullName?.charAt(0) || 'U'}
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#0F172A' }}>
                    {ticket.createdBy?.fullName || 'User'}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                    {ticket.createdBy?.email} • {ticket.createdByRole}
                  </div>
                </div>
              </div>
            </div>

            {/* Linked Entity (Booking / Payment) */}
            {ticket.bookingId && (
              <div
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                }}
              >
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', display: 'block', marginBottom: '6px' }}>
                  LINKED BOOKING
                </span>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: isDark ? '#38BDF8' : '#0284C7' }}>
                  {ticket.bookingId.bookingReference || ticket.bookingId._id}
                </div>
                {ticket.bookingId.status && (
                  <div style={{ fontSize: '0.7rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: '2px' }}>
                    Status: {ticket.bookingId.status}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resolution Confirmation Modal */}
      {resolutionModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
          onClick={() => setResolutionModalOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              borderRadius: '12px',
              padding: '20px',
              border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1rem', color: isDark ? '#F1F5F9' : '#0F172A' }}>
              Resolve Support Ticket
            </h3>
            <p style={{ margin: '0 0 14px 0', fontSize: '0.85rem', color: isDark ? '#94A3B8' : '#64748B' }}>
              Please enter brief resolution notes explaining how the issue was resolved.
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Refund processed to customer wallet, issue verified."
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '8px 10px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                border: `1px solid ${isDark ? '#334155' : '#CBD5E1'}`,
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                color: isDark ? '#F8FAFC' : '#0F172A',
                marginBottom: '14px',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setResolutionModalOpen(false)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: `1px solid ${isDark ? '#475569' : '#CBD5E1'}`,
                  backgroundColor: 'transparent',
                  color: isDark ? '#CBD5E1' : '#475569',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResolution}
                disabled={isUpdatingStatus}
                style={{
                  padding: '6px 14px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#10B981',
                  color: '#FFFFFF',
                  cursor: isUpdatingStatus ? 'not-allowed' : 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {isUpdatingStatus ? 'Resolving...' : 'Confirm Resolution'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
