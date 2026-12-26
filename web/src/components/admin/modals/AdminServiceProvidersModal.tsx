import React, { useState } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { Search, Eye, Edit3, AlertTriangle, Ban, CheckCircle2, X } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient.js';
import { useToast } from '../../common/ToastContext.js';

interface AdminServiceProvidersModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedService: any;
  providers: any[];
  setProviders: React.Dispatch<React.SetStateAction<any[]>>;
  fetchProviders: () => void;
  getProvidersForService: (srv: any) => any[];
  isDark?: boolean;
  onViewProvider: (provider: any) => void;
  onEditProvider: (provider: any) => void;
  onBlockProvider: (provider: any, actionType: 'SUSPEND' | 'BLOCK') => void;
}

export const AdminServiceProvidersModal: React.FC<AdminServiceProvidersModalProps> = ({
  isOpen,
  onClose,
  selectedService,
  providers,
  setProviders,
  fetchProviders,
  getProvidersForService,
  isDark = false,
  onViewProvider,
  onEditProvider,
  onBlockProvider,
}) => {
  const { showToast } = useToast();
  const [serviceProvidersSearchQuery, setServiceProvidersSearchQuery] = useState('');
  const [isDisassociatingProvider, setIsDisassociatingProvider] = useState<string | null>(null);

  if (!selectedService) return null;

  const assignedProviders = getProvidersForService(selectedService).filter((p: any) => {
    if (!serviceProvidersSearchQuery) return true;
    const q = serviceProvidersSearchQuery.toLowerCase();
    return (
      p.businessName?.toLowerCase().includes(q) ||
      p.city?.toLowerCase().includes(q) ||
      p.userId?.firstName?.toLowerCase().includes(q) ||
      p.userId?.email?.toLowerCase().includes(q)
    );
  });

  return (
    <Modal
      isOpen={isOpen && Boolean(selectedService)}
      onClose={onClose}
      title={`Service Specialists Fleet: ${selectedService?.name || 'Service'}`}
      maxWidth="840px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Header / Info Banner */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px',
            borderRadius: 14,
            backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img
              src={
                selectedService.imageUrl ||
                'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_200/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg'
              }
              alt={selectedService.name}
              style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover' }}
            />
            <div>
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: isDark ? '#F1F5F9' : '#1E293B' }}>
                {selectedService.name}
              </h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                  Base Rate: <strong style={{ color: '#E11D48' }}>₹{selectedService.basePrice}</strong>
                </span>
                <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>•</span>
                <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                  Duration: <strong>{selectedService.durationMinutes} mins</strong>
                </span>
                <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>•</span>
                <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 700 }}>
                  {getProvidersForService(selectedService).length} Specialists Linked
                </span>
              </div>
            </div>
          </div>

          {/* Search Within Specialists */}
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Search specialists..."
              value={serviceProvidersSearchQuery}
              maxLength={60}
              title="Search specialists (max 60 characters)"
              onChange={(e) => setServiceProvidersSearchQuery(e.target.value.slice(0, 60))}
              style={{
                height: 36,
                fontSize: '0.8125rem',
                paddingLeft: 32,
                paddingRight: 10,
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                background: isDark ? '#1E293B' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#1E293B',
                outline: 'none',
                width: 200,
              }}
            />
          </div>
        </div>

        {/* Providers list */}
        {assignedProviders.length === 0 ? (
          <div style={{ padding: '36px 20px', textAlign: 'center', color: isDark ? '#94A3B8' : '#64748B' }}>
            <p style={{ margin: 0, fontWeight: 600 }}>No specialists found matching criteria for this service.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '440px', overflowY: 'auto', paddingRight: 4 }}>
            {assignedProviders.map((p: any) => {
              const pid = p.id || p._id;
              return (
                <div
                  key={pid}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 12,
                    border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={
                        p.avatarUrl ||
                        'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_120/v1798301784/servicehub/catalog/photo-1534528741775-53994a69daeb.jpg'
                      }
                      alt={p.businessName}
                      style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <h5 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B' }}>
                          {p.businessName}
                        </h5>
                        <span
                          className={`sh-badge ${
                            p.approvalStatus === 'APPROVED'
                              ? 'sh-badge-completed'
                              : p.approvalStatus === 'PENDING'
                              ? 'sh-badge-pending'
                              : 'sh-badge-cancelled'
                          }`}
                          style={{ fontSize: '0.7rem', padding: '2px 8px' }}
                        >
                          {p.approvalStatus}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                        <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          {p.city || 'Metro'} • {p.experienceYears || 3} yrs exp
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#D97706', fontWeight: 700 }}>
                          ★ {p.rating?.toFixed(1) || '4.9'} ({p.reviewsCount || 120} reviews)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      iconLeft={<Eye size={13} />}
                      onClick={() => onViewProvider(p)}
                    >
                      Details
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      iconLeft={<Edit3 size={13} />}
                      onClick={() => onEditProvider(p)}
                      style={{ borderColor: isDark ? '#334155' : '#CBD5E1' }}
                    >
                      Edit
                    </Button>

                    {p.approvalStatus === 'APPROVED' ? (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          iconLeft={<AlertTriangle size={13} />}
                          style={{ color: '#D97706', backgroundColor: isDark ? 'rgba(245, 158, 11, 0.1)' : '#FEF3C7' }}
                          onClick={() => onBlockProvider(p, 'SUSPEND')}
                        >
                          Suspend
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          iconLeft={<Ban size={13} />}
                          style={{ color: '#EF4444', backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2' }}
                          onClick={() => onBlockProvider(p, 'BLOCK')}
                        >
                          Block
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        iconLeft={<CheckCircle2 size={13} />}
                        style={{ color: '#10B981' }}
                        onClick={async () => {
                          const res = await apiRequest(`/admin/providers/${pid}/status`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: 'APPROVED', reason: 'Restored by admin' }),
                          });
                          if (res.success) {
                            showToast(`Provider "${p.businessName}" restored to APPROVED!`, 'success');
                            setProviders((prev) =>
                              prev.map((item) => (item.id === pid || item._id === pid ? { ...item, approvalStatus: 'APPROVED' } : item))
                            );
                            fetchProviders();
                          }
                        }}
                      >
                        Restore
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      iconLeft={<X size={13} />}
                      disabled={isDisassociatingProvider === pid}
                      style={{ color: '#EF4444' }}
                      onClick={async () => {
                        if (!window.confirm(`Disassociate "${p.businessName}" from service "${selectedService.name}"?`)) return;
                        setIsDisassociatingProvider(pid);
                        try {
                          const currentSrvIds = Array.isArray(p.serviceIds)
                            ? p.serviceIds.map((s: any) => String(s?._id || s?.id || s))
                            : [];
                          const srvId = String(selectedService.id || selectedService._id);
                          const newSrvIds = currentSrvIds.filter((id: string) => id !== srvId);
                          const res = await apiRequest(`/admin/providers/${pid}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ serviceIds: newSrvIds }),
                          });
                          if (res.success) {
                            showToast(`Specialist disassociated from service.`, 'info');
                            setProviders((prev) =>
                              prev.map((item) => (item.id === pid || item._id === pid ? { ...item, serviceIds: newSrvIds } : item))
                            );
                            fetchProviders();
                          } else {
                            showToast(res.error?.message || 'Failed to disassociate', 'error');
                          }
                        } catch {
                          showToast('Network error disassociating specialist', 'error');
                        } finally {
                          setIsDisassociatingProvider(null);
                        }
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 12, borderTop: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0' }}>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AdminServiceProvidersModal;
