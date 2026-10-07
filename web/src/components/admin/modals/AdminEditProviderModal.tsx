import React, { useState, useEffect } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { Edit3 } from 'lucide-react';

interface AdminEditProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: any;
  isDark?: boolean;
  onSave: (updatedData: {
    businessName: string;
    city: string;
    serviceAreaRadiusKm: number;
    experienceYears: number;
    rating: number;
    approvalStatus: string;
    rejectionReason: string;
  }) => Promise<void> | void;
}

export const AdminEditProviderModal: React.FC<AdminEditProviderModalProps> = ({
  isOpen,
  onClose,
  provider,
  isDark = false,
  onSave,
}) => {
  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('');
  const [radius, setRadius] = useState(25);
  const [experienceYears, setExperienceYears] = useState(3);
  const [rating, setRating] = useState(4.9);
  const [status, setStatus] = useState('APPROVED');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (provider) {
      setBusinessName(provider.businessName || '');
      setCity(provider.city || '');
      setRadius(provider.serviceAreaRadiusKm || 25);
      setExperienceYears(provider.experienceYears || 3);
      setRating(provider.rating || 4.9);
      setStatus(provider.approvalStatus || 'APPROVED');
      setRejectionReason(provider.rejectionReason || '');
    }
  }, [provider]);

  if (!provider) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave({
        businessName: businessName.trim(),
        city: city.trim(),
        serviceAreaRadiusKm: Number(radius),
        experienceYears: Number(experienceYears),
        rating: Number(rating),
        approvalStatus: status,
        rejectionReason: rejectionReason.trim(),
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen && Boolean(provider)}
      onClose={onClose}
      title="Edit Service Specialist Partner"
      maxWidth="560px"
    >
      <form onSubmit={handleSubmit} style={{ padding: '4px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Header notification */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 14px',
              borderRadius: 12,
              background: isDark ? 'rgba(59, 130, 246, 0.1)' : '#EFF6FF',
              border: '1px solid rgba(59, 130, 246, 0.2)',
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: '#3B82F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                flexShrink: 0,
              }}
            >
              <Edit3 size={18} />
            </div>
            <div style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#334155' }}>
              Editing operational parameters, service radius, quality rating, and platform approval status for{' '}
              <strong>{provider?.businessName}</strong>.
            </div>
          </div>

          {/* Business Trade Name */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 6 }}>
              Business / Storefront Trade Name *
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                background: isDark ? '#0F172A' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#1E293B',
                fontSize: '0.875rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* City & Service Area Radius */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 6 }}>
                Operating Hub City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                  background: isDark ? '#0F172A' : '#FFFFFF',
                  color: isDark ? '#F1F5F9' : '#1E293B',
                  fontSize: '0.875rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 6 }}>
                Dispatch Radius (km)
              </label>
              <input
                type="number"
                min={1}
                max={150}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                  background: isDark ? '#0F172A' : '#FFFFFF',
                  color: isDark ? '#F1F5F9' : '#1E293B',
                  fontSize: '0.875rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Experience & Rating */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 6 }}>
                Experience (Years)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                  background: isDark ? '#0F172A' : '#FFFFFF',
                  color: isDark ? '#F1F5F9' : '#1E293B',
                  fontSize: '0.875rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 6 }}>
                Quality Rating (0 - 5.0)
              </label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                  background: isDark ? '#0F172A' : '#FFFFFF',
                  color: isDark ? '#F1F5F9' : '#1E293B',
                  fontSize: '0.875rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Platform Status Selection */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 6 }}>
              Platform Approval & Verification Status *
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                background: isDark ? '#0F172A' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#1E293B',
                fontSize: '0.875rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            >
              <option value="APPROVED">APPROVED (Active across platform)</option>
              <option value="PENDING">PENDING (Under compliance review)</option>
              <option value="SUSPENDED">SUSPENDED (Temporarily disabled)</option>
              <option value="REJECTED">REJECTED (Failed verification)</option>
              <option value="BLOCKED">BLOCKED (Permanently blacklisted)</option>
            </select>
          </div>

          {(status === 'REJECTED' || status === 'BLOCKED' || status === 'SUSPENDED') && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#EF4444', marginBottom: 6 }}>
                Reason for Status Change (Required) *
              </label>
              <textarea
                rows={2}
                required
                placeholder="Specify why this provider status is changed (visible in audit logs)..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  background: isDark ? '#0F172A' : '#FEF2F2',
                  color: isDark ? '#F1F5F9' : '#1E293B',
                  fontSize: '0.875rem',
                  outline: 'none',
                  resize: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24, paddingTop: 16, borderTop: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0' }}>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSaving}
          >
            Save Provider Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AdminEditProviderModal;
