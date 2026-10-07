import React from 'react';
import {
  LifeBuoy,
  Clock,
  User,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  MessageSquare,
  ArrowRight,
  Shield,
} from 'lucide-react';
import { SupportTicket } from '../../support/supportTypes.js';
import { formatAlertAge } from '../alerts/operationalAlertTypes.js';
import { EmptyState } from '../../common/EmptyState.js';

interface SupportTicketTableProps {
  tickets: SupportTicket[];
  isLoading: boolean;
  isDark: boolean;
  onSelectTicket: (ticket: SupportTicket) => void;
  onQuickResolve?: (ticket: SupportTicket) => void;
}

export const SupportTicketTable: React.FC<SupportTicketTableProps> = ({
  tickets,
  isLoading,
  isDark,
  onSelectTicket,
  onQuickResolve,
}) => {
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 800,
              backgroundColor: isDark ? '#37181D' : '#FEF2F2',
              color: '#DC2626',
              border: isDark ? '1px solid rgba(220, 38, 38, 0.4)' : '1px solid #FECACA',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <AlertTriangle size={12} />
            URGENT
          </span>
        );
      case 'HIGH':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.2)' : '#FEF3C7',
              color: '#D97706',
            }}
          >
            HIGH
          </span>
        );
      case 'MEDIUM':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#DBEAFE',
              color: '#2563EB',
            }}
          >
            MEDIUM
          </span>
        );
      default:
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              color: isDark ? '#94A3B8' : '#64748B',
            }}
          >
            LOW
          </span>
        );
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#2C1217' : '#FEE2E2',
              color: '#DC2626',
            }}
          >
            OPEN
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#0D1E3A' : '#EFF6FF',
              color: '#2563EB',
            }}
          >
            IN PROGRESS
          </span>
        );
      case 'WAITING_FOR_CUSTOMER':
      case 'WAITING_FOR_PROVIDER':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#1E1535' : '#F5F3FF',
              color: '#8B5CF6',
            }}
          >
            WAITING ON USER
          </span>
        );
      case 'RESOLVED':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#062618' : '#D1FAE5',
              color: '#059669',
            }}
          >
            RESOLVED
          </span>
        );
      case 'CLOSED':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
              color: isDark ? '#94A3B8' : '#475569',
            }}
          >
            CLOSED
          </span>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div
        style={{
          backgroundColor: isDark ? '#162032' : '#FFFFFF',
          borderRadius: 12,
          border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              height: 52,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              borderRadius: 8,
            }}
          />
        ))}
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <EmptyState
        title="No Support Tickets Found"
        description="No operational support requests match the current filters or query."
        icon={<CheckCircle2 size={44} color="#10B981" />}
      />
    );
  }

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        borderRadius: 12,
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
        overflow: 'hidden',
        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
      }}
    >
      <div style={{ overflowX: 'auto', width: '100%', WebkitOverflowScrolling: 'touch' }}>
        <table
          style={{
            width: '100%',
            minWidth: 680,
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '0.84rem',
            tableLayout: 'fixed',
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                borderBottom: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
                color: isDark ? '#94A3B8' : '#5F6878',
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              <th style={{ padding: '8px 10px', width: '26%', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Ticket # &amp; Subject</th>
              <th style={{ padding: '8px 10px', width: '13%', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Category</th>
              <th style={{ padding: '8px 10px', width: '10%', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Priority</th>
              <th style={{ padding: '8px 10px', width: '13%', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Status</th>
              <th style={{ padding: '8px 10px', width: '12%', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Created By</th>
              <th style={{ padding: '8px 10px', width: '12%', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Assigned To</th>
              <th style={{ padding: '8px 10px', width: '8%', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Age</th>
              <th style={{ padding: '8px 10px', width: '6%', textAlign: 'right', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => {
              const age = formatAlertAge(ticket.createdAt);
              const creatorName = ticket.createdBy
                ? `${ticket.createdBy.firstName || ''} ${ticket.createdBy.lastName || ''}`.trim()
                : 'Customer';
              const assigneeName = ticket.assignedTo
                ? `${ticket.assignedTo.firstName || ''} ${ticket.assignedTo.lastName || ''}`.trim()
                : 'Unassigned';

              return (
                <tr
                  key={ticket.id}
                  style={{
                    borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease',
                  }}
                  onClick={() => onSelectTicket(ticket)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#FAFBFC';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {/* Ticket # & Subject */}
                  <td style={{ padding: '8px 10px', maxWidth: 220, boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 800, color: '#3B82F6', fontSize: '0.8125rem' }}>
                        {ticket.ticketNumber}
                      </span>
                      {ticket.bookingId && (
                        <span
                          style={{
                            fontSize: '0.6875rem',
                            padding: '1px 6px',
                            borderRadius: 4,
                            backgroundColor: isDark ? '#334155' : '#E2E8F0',
                            color: isDark ? '#CBD5E1' : '#475569',
                          }}
                        >
                          BK Linked
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        color: isDark ? '#F8FAFC' : '#0F172A',
                        marginTop: 4,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {ticket.subject}
                    </div>
                  </td>

                  {/* Category */}
                  <td style={{ padding: '8px 10px', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 6,
                        backgroundColor: isDark ? '#0B132B' : '#F1F5F9',
                        color: isDark ? '#94A3B8' : '#475569',
                      }}
                    >
                      {ticket.category}
                    </span>
                  </td>

                  {/* Priority */}
                  <td style={{ padding: '8px 10px', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                    {getPriorityBadge(ticket.priority)}
                  </td>

                  {/* Status */}
                  <td style={{ padding: '8px 10px', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                    {getStatusBadge(ticket.status)}
                  </td>

                  {/* Created By */}
                  <td style={{ padding: '8px 10px', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                    <div style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                      {creatorName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                      {ticket.createdByRole}
                    </div>
                  </td>

                  {/* Assigned To */}
                  <td style={{ padding: '8px 10px', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                    <span
                      style={{
                        fontSize: '0.8125rem',
                        color: ticket.assignedTo ? (isDark ? '#F8FAFC' : '#0F172A') : '#F59E0B',
                        fontWeight: ticket.assignedTo ? 600 : 500,
                      }}
                    >
                      {assigneeName}
                    </span>
                  </td>

                  {/* Age */}
                  <td style={{ padding: '8px 10px', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={13} color={isDark ? '#94A3B8' : '#64748B'} />
                      <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                        {age}
                      </span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '8px 10px', textAlign: 'right', whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTicket(ticket);
                      }}
                      style={{
                        backgroundColor: isDark ? '#1E293B' : '#EFF6FF',
                        border: isDark ? '1px solid #334155' : '1px solid #BFDBFE',
                        color: '#2563EB',
                        borderRadius: 6,
                        padding: '4px 8px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <MessageSquare size={12} />
                      <span>Respond</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
