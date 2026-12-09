import React from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';

interface AdminUserDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onToggleStatus?: (userId: string, currentStatus: string) => void;
}

export const AdminUserDetailModal: React.FC<AdminUserDetailModalProps> = ({
  isOpen,
  onClose,
  user,
  onToggleStatus,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Client Profile & Account Details"
    >
      {user && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                backgroundColor: '#FFF1F2',
                color: '#E11D48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.375rem',
                fontWeight: 800,
                border: '1px solid #FECDD3',
              }}
            >
              {user.firstName ? user.firstName[0].toUpperCase() : 'U'}
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#1E293B' }}>
                {user.firstName} {user.lastName}
              </h3>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <span className="sh-badge sh-badge-rose">{user.role}</span>
                <span
                  className={`sh-badge ${
                    user.status === 'ACTIVE' ? 'sh-badge-completed' : 'sh-badge-cancelled'
                  }`}
                >
                  {user.status}
                </span>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 14,
              backgroundColor: '#F8FAFC',
              padding: 16,
              borderRadius: 12,
              border: '1px solid #E2E8F0',
            }}
          >
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Email Address</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1E293B' }}>{user.email}</span>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Phone Number</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1E293B' }}>{user.phone || 'Not provided'}</span>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Email Verification</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#10B981' }}>
                {user.isEmailVerified ? '✓ Verified' : 'Pending OTP'}
              </span>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>User Reference ID</span>
              <span style={{ fontSize: '0.8125rem', fontFamily: 'monospace', color: '#64748B' }}>
                {user.id || user._id}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <Button
              variant={user.status === 'ACTIVE' ? 'ghost' : 'primary'}
              style={user.status === 'ACTIVE' ? { color: '#E11D48' } : {}}
              onClick={() => onToggleStatus && onToggleStatus(user.id || user._id, user.status)}
            >
              {user.status === 'ACTIVE' ? 'Suspend Client Account' : 'Reactivate Account'}
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default AdminUserDetailModal;
