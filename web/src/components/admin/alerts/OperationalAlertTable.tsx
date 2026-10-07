import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Info,
  Clock,
  Eye,
  CheckCircle2,
  Calendar,
  User,
  Shield,
  CreditCard,
  FileCheck,
} from 'lucide-react';
import { OperationalAlert, formatAlertAge } from './operationalAlertTypes.js';
import { EmptyState } from '../../common/EmptyState.js';

interface OperationalAlertTableProps {
  alerts: OperationalAlert[];
  isLoading: boolean;
  isDark: boolean;
  onSelectAlert: (alert: OperationalAlert) => void;
  onAcknowledge: (alert: OperationalAlert) => void;
  onResolve: (alert: OperationalAlert) => void;
  onViewEntity: (alert: OperationalAlert) => void;
}

export const OperationalAlertTable: React.FC<OperationalAlertTableProps> = ({
  alerts,
  isLoading,
  isDark,
  onSelectAlert,
  onAcknowledge,
  onResolve,
  onViewEntity,
}) => {
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFE4E6',
              color: '#E11D48',
              border: isDark ? '1px solid rgba(225, 29, 72, 0.4)' : '1px solid #FECDD3',
            }}
          >
            <ShieldAlert size={12} />
            SLA Breached
          </span>
        );
      case 'WARNING':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.2)' : '#FEF3C7',
              color: '#D97706',
              border: isDark ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid #FDE68A',
            }}
          >
            <AlertTriangle size={12} />
            Approaching SLA
          </span>
        );
      default:
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#DBEAFE',
              color: '#2563EB',
              border: isDark ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid #BFDBFE',
            }}
          >
            <Info size={12} />
            Within SLA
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
              backgroundColor: isDark ? '#37181D' : '#FEE2E2',
              color: '#DC2626',
            }}
          >
            OPEN
          </span>
        );
      case 'ACKNOWLEDGED':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isDark ? '#1E293B' : '#DBEAFE',
              color: '#2563EB',
            }}
          >
            HANDLING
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
              backgroundColor: isDark ? '#064E3B' : '#D1FAE5',
              color: '#059669',
            }}
          >
            RESOLVED
          </span>
        );
      default:
        return null;
    }
  };

  const getEntityIcon = (entityType: string) => {
    switch (entityType) {
      case 'BOOKING':
        return <Calendar size={14} color="#3B82F6" />;
      case 'PROVIDER':
        return <Shield size={14} color="#10B981" />;
      case 'PAYMENT':
        return <CreditCard size={14} color="#F59E0B" />;
      case 'KYC':
        return <FileCheck size={14} color="#8B5CF6" />;
      default:
        return <Info size={14} />;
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
              height: 48,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              borderRadius: 8,
              animation: 'pulse 1.5s infinite',
            }}
          />
        ))}
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <EmptyState
        title="No Operational Issues Detected"
        description="All monitored operations and customer workflows are currently within configured SLA thresholds."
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
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      {/* Desktop / Tablet Table View */}
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '0.875rem',
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                borderBottom: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                color: isDark ? '#94A3B8' : '#64748B',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              <th style={{ padding: '14px 18px' }}>Severity & SLA</th>
              <th style={{ padding: '14px 18px' }}>Alert & Context</th>
              <th style={{ padding: '14px 18px' }}>Target Entity</th>
              <th style={{ padding: '14px 18px' }}>Operational Age</th>
              <th style={{ padding: '14px 18px' }}>Status</th>
              <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((alert) => {
              const age = formatAlertAge(alert.triggeredAt || alert.createdAt);
              const isResolved = alert.status === 'RESOLVED';
              const isAcked = alert.status === 'ACKNOWLEDGED';

              return (
                <tr
                  key={alert.id}
                  style={{
                    borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
                    backgroundColor: isResolved
                      ? isDark
                        ? 'rgba(15, 23, 42, 0.4)'
                        : 'rgba(248, 250, 252, 0.6)'
                      : 'transparent',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = isResolved
                      ? isDark
                        ? 'rgba(15, 23, 42, 0.4)'
                        : 'rgba(248, 250, 252, 0.6)'
                      : 'transparent';
                  }}
                >
                  {/* Severity */}
                  <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                    {getSeverityBadge(alert.severity)}
                  </td>

                  {/* Title & Description */}
                  <td style={{ padding: '14px 18px', maxWidth: 340 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        color: isDark ? '#F8FAFC' : '#0F172A',
                        marginBottom: 4,
                      }}
                    >
                      {alert.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.8125rem',
                        color: isDark ? '#94A3B8' : '#64748B',
                        lineHeight: 1.4,
                      }}
                    >
                      {alert.description}
                    </div>
                  </td>

                  {/* Target Entity */}
                  <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {getEntityIcon(alert.entityType)}
                      <span
                        onClick={() => onViewEntity(alert)}
                        style={{
                          fontWeight: 600,
                          color: '#3B82F6',
                          cursor: 'pointer',
                          textDecoration: 'underline',
                        }}
                        title="Click to view related record"
                      >
                        {alert.metadata?.bookingNumber
                          ? `#${alert.metadata.bookingNumber}`
                          : alert.metadata?.providerName
                          ? alert.metadata.providerName
                          : alert.metadata?.orderId
                          ? alert.metadata.orderId
                          : `${alert.entityType} ID`}
                      </span>
                    </div>
                  </td>

                  {/* Age */}
                  <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={14} color={isDark ? '#94A3B8' : '#64748B'} />
                      <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                        {age}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                      {new Date(alert.triggeredAt || alert.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                    {getStatusBadge(alert.status)}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                      {!isResolved && !isAcked && (
                        <button
                          type="button"
                          onClick={() => onAcknowledge(alert)}
                          style={{
                            backgroundColor: isDark ? '#1E293B' : '#EFF6FF',
                            border: isDark ? '1px solid #334155' : '1px solid #BFDBFE',
                            color: '#2563EB',
                            borderRadius: 6,
                            padding: '5px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Acknowledge
                        </button>
                      )}

                      {!isResolved && (
                        <button
                          type="button"
                          onClick={() => onResolve(alert)}
                          style={{
                            backgroundColor: isDark ? '#064E3B' : '#ECFDF5',
                            border: isDark ? '1px solid #047857' : '1px solid #A7F3D0',
                            color: '#059669',
                            borderRadius: 6,
                            padding: '5px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Resolve
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectAlert(alert)}
                        style={{
                          backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                          border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                          color: isDark ? '#F8FAFC' : '#0F172A',
                          borderRadius: 6,
                          padding: '5px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                        title="View Incident Details"
                      >
                        <Eye size={13} />
                        <span>Details</span>
                      </button>
                    </div>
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
