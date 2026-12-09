import React, { useState, useEffect } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { Edit3, AlertTriangle, Ban, CheckCircle2, Award, TrendingUp, DollarSign } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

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
  const [performance, setPerformance] = useState<any>(null);
  const [isLoadingPerf, setIsLoadingPerf] = useState(false);

  useEffect(() => {
    const provId = provider?.id || provider?._id;
    if (isOpen && provId) {
      setIsLoadingPerf(true);
      apiRequest(`/admin/providers/${provId}/performance`)
        .then((res) => {
          if (res.success && res.data) {
            setPerformance(res.data);
          } else {
            setPerformance(null);
          }
        })
        .catch(() => setPerformance(null))
        .finally(() => setIsLoadingPerf(false));
    } else {
      setPerformance(null);
    }
  }, [isOpen, provider]);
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
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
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
              {performance?.completedBookings ?? (provider.jobsCompleted || 0)} Orders
            </span>
          </div>
        </div>

        {/* Feature 5 & 6: Provider Health Score & Performance Metrics */}
        {isLoadingPerf ? (
          <div style={{ padding: '12px', fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', textAlign: 'center' }}>
            Calculating real-time performance telemetry...
          </div>
        ) : performance ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Health Score Banner */}
            <div
              style={{
                backgroundColor: isDark ? '#0F172A' : '#FFFBEB',
                border: isDark ? '1px solid #334155' : '1px solid #FDE68A',
                borderRadius: 12,
                padding: '14px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Award size={18} color="#D97706" />
                  <span style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#92400E' }}>
                    Transparent Provider Health Score
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#B45309', marginTop: 2 }}>
                  {performance.healthScore?.formula}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 900,
                    color: performance.healthScore?.score >= 85 ? '#10B981' : performance.healthScore?.score >= 70 ? '#D97706' : '#EF4444',
                    lineHeight: 1,
                  }}
                >
                  {performance.healthScore?.score}
                </span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#64748B' : '#94A3B8' }}>/100</span>
              </div>
            </div>

            {/* Health Score Components Breakdown */}
            {performance.healthScore?.breakdown && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 8,
                  fontSize: '0.75rem',
                  textAlign: 'center',
                }}
              >
                {Object.values(performance.healthScore.breakdown).map((comp: any, idx: number) => (
                  <div
                    key={idx}
                    style={{
                      padding: '8px 6px',
                      backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                      border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      borderRadius: 8,
                    }}
                  >
                    <div style={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.6875rem' }}>{comp.label}</div>
                    <div style={{ fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', marginTop: 2 }}>
                      {comp.score} / {comp.max}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Operational Revenue & Order Metrics */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 8,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  padding: '10px',
                  backgroundColor: isDark ? '#0F172A' : '#F0FDF4',
                  border: isDark ? '1px solid #1E293B' : '1px solid #DCFCE7',
                  borderRadius: 8,
                }}
              >
                <div style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#166534', fontWeight: 700 }}>
                  COMPLETION RATE
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#10B981', marginTop: 2 }}>
                  {performance.completionRate}%
                </div>
              </div>
              <div
                style={{
                  padding: '10px',
                  backgroundColor: isDark ? '#0F172A' : '#FEF2F2',
                  border: isDark ? '1px solid #1E293B' : '1px solid #FEE2E2',
                  borderRadius: 8,
                }}
              >
                <div style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#991B1B', fontWeight: 700 }}>
                  CANCELLATION RATE
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#EF4444', marginTop: 2 }}>
                  {performance.cancellationRate}%
                </div>
              </div>
              <div
                style={{
                  padding: '10px',
                  backgroundColor: isDark ? '#0F172A' : '#EFF6FF',
                  border: isDark ? '1px solid #1E293B' : '1px solid #DBEAFE',
                  borderRadius: 8,
                }}
              >
                <div style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#1E40AF', fontWeight: 700 }}>
                  NET PAYOUTS
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#2563EB', marginTop: 2 }}>
                  ₹{performance.netEarnings?.toLocaleString('en-IN') || 0}
                </div>
              </div>
            </div>
          </div>
        ) : null}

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
