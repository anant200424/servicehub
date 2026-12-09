import React from 'react';
import { Modal } from '../../common/Modal.js';
import { Button } from '../../common/Button.js';
import { ShieldCheck } from 'lucide-react';

export interface ProviderEligibilityModalProps {
  isDark: boolean;
  language: string;
  isOpen: boolean;
  onClose: () => void;
  eligibilityReasons: string[];
  onNavigateToTab: (tab: any) => void;
}

export const ProviderEligibilityModal: React.FC<ProviderEligibilityModalProps> = ({
  isDark,
  language,
  isOpen,
  onClose,
  eligibilityReasons,
  onNavigateToTab,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={language === 'hi' ? 'पात्रता सत्यापन आवश्यक' : 'Online Eligibility Requirements'}
        maxWidth="500px"
      >
        <div style={{ padding: '8px 0' }}>
          <div
            style={{
              padding: '16px',
              borderRadius: 14,
              backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              marginBottom: 18,
            }}
          >
            <ShieldCheck size={24} color="#EF4444" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: isDark ? '#FCA5A5' : '#991B1B', marginBottom: 4 }}>
                Cannot Activate Live Discovery Yet
              </div>
              <div style={{ fontSize: '0.82rem', color: isDark ? '#FECACA' : '#7F1D1D', lineHeight: 1.45 }}>
                For customer safety and regulatory compliance, service specialists must satisfy all verification rules before appearing on customer live discovery maps:
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
            {eligibilityReasons.map((reason, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: textPrimary,
                }}
              >
                <span style={{ color: '#EF4444' }}>•</span>
                <span>{reason}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onNavigateToTab('PROFILE');
              }}
            >
              Go to KYC & Upload Documents
            </Button>
          </div>
        </div>
      </Modal>
  );
};

export default ProviderEligibilityModal;
