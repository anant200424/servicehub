import React from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { Edit3, AlertTriangle, Ban, CheckCircle2 } from 'lucide-react';

interface AdminProviderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: any;
  isDark?: boolean;
  onOpenEdit: (provider: any) => void;
  onOpenBlock: (provider: any, action: 'SUSPEND' | 'BLOCK') => void;
  onApprove: (providerId: string) => Promise<void> | void;
}

export const AdminProviderDetailModal: React.FC<AdminProviderDetailModalProps> = ({
  isOpen,
  onClose,
  provider,
  isDark = false,
  onOpenEdit,
  onOpenBlock,
  onApprove,
}) => {
  if (!provider) return null;

  return (
    <Modal
      isOpen={isOpen && Boolean(provider)}
      onClose={onClose}
      title="Service Specialist Partner Profile"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Header Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              backgroundColor: '#FFF1F2',
              color: '#E11D48',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
            }}
          >
            🛠️
          </div>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: isDark ? '#F1F5F9' : '#1E293B' }}>
              {provider.businessName}
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B' }}>
              Specialist: {provider.userId?.firstName} {provider.userId?.lastName} ({provider.userId?.email})
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <span
                className={`sh-badge ${
                  provider.approvalStatus === 'APPROVED' ? 'sh-badge-completed' : 'sh-badge-pending'
                }`}
              >
                {provider.approvalStatus}
              </span>
              <span className="sh-badge sh-badge-rose">
                ★ {provider.rating?.toFixed(1) || '5.0'} ({provider.reviewCount || 0} reviews)
              </span>
            </div>
          </div>
        </div>

        {/* Provider Attributes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 14,
            backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
            padding: 16,
            borderRadius: 12,
            border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>City Hub</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B' }}>
              {provider.city || 'Metro'}
            </span>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>Dispatch Radius</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B' }}>
              {provider.serviceAreaRadiusKm || 25} km
            </span>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>Experience</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B' }}>
              {provider.experienceYears || 4} Years
            </span>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>Total Jobs Done</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B' }}>
              {provider.jobsCompleted || 0} Orders
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 8 }}>
          <Button
            variant="outline"
            iconLeft={<Edit3 size={16} />}
            onClick={() => {
              onClose();
              onOpenEdit(provider);
            }}
          >
            Edit Operational Profile
          </Button>

          {provider.approvalStatus === 'APPROVED' && (
            <>
              <Button
                variant="ghost"
                iconLeft={<AlertTriangle size={16} />}
                style={{ color: '#D97706', backgroundColor: isDark ? 'rgba(245, 158, 11, 0.1)' : '#FEF3C7' }}
                onClick={() => {
                  onClose();
                  onOpenBlock(provider, 'SUSPEND');
                }}
              >
                Suspend Specialist
              </Button>
              <Button
                variant="ghost"
                iconLeft={<Ban size={16} />}
                style={{ color: '#EF4444', backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2' }}
                onClick={() => {
                  onClose();
                  onOpenBlock(provider, 'BLOCK');
                }}
              >
                Block Specialist
              </Button>
            </>
          )}

          {(provider.approvalStatus === 'SUSPENDED' || provider.approvalStatus === 'BLOCKED') && (
            <Button
              variant="primary"
              iconLeft={<CheckCircle2 size={16} />}
              onClick={() => onApprove(provider.id || provider._id)}
            >
              Unblock Specialist
            </Button>
          )}

          {(provider.approvalStatus === 'PENDING' || provider.approvalStatus === 'REJECTED') && (
            <Button
              variant="primary"
              iconLeft={<CheckCircle2 size={16} />}
              onClick={() => onApprove(provider.id || provider._id)}
            >
              Approve Specialist
            </Button>
          )}

          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AdminProviderDetailModal;
