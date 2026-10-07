import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  Calendar,
  User,
  Shield,
  CreditCard,
  FileCheck,
  ExternalLink,
} from 'lucide-react';
import { Modal } from '../../common/Modal.js';
import { OperationalAlert, formatAlertAge } from './operationalAlertTypes.js';

interface DetailModalProps {
  alert: OperationalAlert | null;
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  onAcknowledge: (alert: OperationalAlert, notes?: string) => Promise<void>;
  onResolve: (alert: OperationalAlert, resolutionNotes?: string) => Promise<void>;
  onViewEntity: (alert: OperationalAlert) => void;
}

export const OperationalAlertDetailModal: React.FC<DetailModalProps> = ({
  alert,
  isOpen,
  onClose,
  isDark,
  onAcknowledge,
  onResolve,
  onViewEntity,
}) => {
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!alert) return null;

  const age = formatAlertAge(alert.triggeredAt || alert.createdAt);
  const isResolved = alert.status === 'RESOLVED';
  const isAcked = alert.status === 'ACKNOWLEDGED';

  const handleAcknowledge = async () => {
    setIsSubmitting(true);
    try {
      await onAcknowledge(alert, notes);
      setNotes('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResolve = async () => {
    setIsSubmitting(true);
    try {
      await onResolve(alert, notes || 'Resolved by operational dispatch operator.');
      setNotes('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Operational Alert Context: ${alert.title}`}
      maxWidth="620px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Top Header Card */}
        <div
          style={{
            backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase' }}>
              Incident Type
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', marginTop: 4 }}>
              {alert.type}
            </div>
            <div style={{ fontSize: '0.8125rem', color: isDark ? '#CBD5E1' : '#475569', marginTop: 6, lineHeight: 1.4 }}>
              {alert.description}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: alert.severity === 'CRITICAL' ? '#E11D48' : alert.severity === 'WARNING' ? '#F59E0B' : '#3B82F6',
                color: '#FFFFFF',
              }}
            >
              {alert.severity}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: isDark ? '#94A3B8' : '#64748B',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Clock size={12} /> Age: {age}
            </span>
          </div>
        </div>

        {/* Operational Entity Information */}
        <div
          style={{
            backgroundColor: isDark ? '#162032' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A', textTransform: 'uppercase' }}>
              Target Entity Context
            </span>
            <button
              type="button"
              onClick={() => onViewEntity(alert)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                background: 'none',
                border: 'none',
                color: '#3B82F6',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <ExternalLink size={13} />
              <span>Open Entity Record</span>
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, fontSize: '0.8125rem' }}>
            <div>
              <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Entity Type: </span>
              <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>{alert.entityType}</strong>
            </div>

            {alert.metadata?.bookingNumber && (
              <div>
                <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Booking #: </span>
                <strong style={{ color: '#3B82F6' }}>#{alert.metadata.bookingNumber}</strong>
              </div>
            )}

            {alert.metadata?.serviceName && (
              <div>
                <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Service: </span>
                <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>{alert.metadata.serviceName}</strong>
              </div>
            )}

            {alert.metadata?.providerName && (
              <div>
                <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Specialist Provider: </span>
                <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>{alert.metadata.providerName}</strong>
              </div>
            )}

            {alert.metadata?.orderId && (
              <div>
                <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Order ID: </span>
                <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>{alert.metadata.orderId}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Operator Notes / Resolution Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#F8FAFC' : '#0F172A' }}>
            {isResolved ? 'Resolution History' : 'Operator Mitigation Notes'}
          </label>
          {isResolved ? (
            <div
              style={{
                backgroundColor: isDark ? '#064E3B' : '#ECFDF5',
                border: isDark ? '1px solid #047857' : '1px solid #A7F3D0',
                borderRadius: 8,
                padding: '12px',
                fontSize: '0.8125rem',
                color: isDark ? '#D1FAE5' : '#065F46',
              }}
            >
              {alert.resolutionNotes || 'Operational issue resolved.'}
              {alert.resolvedAt && (
                <div style={{ marginTop: 4, fontSize: '0.75rem', opacity: 0.85 }}>
                  Resolved at: {new Date(alert.resolvedAt).toLocaleString()}
                </div>
              )}
            </div>
          ) : (
            <textarea
              rows={3}
              placeholder="Enter operator actions, specialist contact details, or escalation notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{
                backgroundColor: isDark ? '#0B132B' : '#FFFFFF',
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                borderRadius: 8,
                padding: '10px 12px',
                color: isDark ? '#F8FAFC' : '#0F172A',
                fontSize: '0.875rem',
                outline: 'none',
                resize: 'vertical',
              }}
            />
          )}
        </div>

        {/* Modal Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: 'transparent',
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              color: isDark ? '#F8FAFC' : '#0F172A',
              borderRadius: 8,
              padding: '8px 16px',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Close
          </button>

          {!isResolved && !isAcked && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleAcknowledge}
              style={{
                backgroundColor: '#2563EB',
                border: 'none',
                color: '#FFFFFF',
                borderRadius: 8,
                padding: '8px 16px',
                fontSize: '0.875rem',
                fontWeight: 700,
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
              }}
            >
              Acknowledge Alert
            </button>
          )}

          {!isResolved && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleResolve}
              style={{
                backgroundColor: '#059669',
                border: 'none',
                color: '#FFFFFF',
                borderRadius: 8,
                padding: '8px 16px',
                fontSize: '0.875rem',
                fontWeight: 700,
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
              }}
            >
              Resolve Incident
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};
