import React from 'react';
import { ShieldCheck, Clock, RefreshCw } from 'lucide-react';
import { KycOverviewData } from './types';

export interface ProviderKycHeaderProps {
  overview: KycOverviewData | null;
  isLoading: boolean;
  loadKycOverview: () => void;
  language: 'en' | 'hi';
  isDark: boolean;
  cardBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
}

export const ProviderKycHeader: React.FC<ProviderKycHeaderProps> = ({
  overview,
  isLoading,
  loadKycOverview,
  language,
  isDark,
  cardBg,
  borderColor,
  textPrimary,
  textSecondary,
}) => {
  const isKycFullyVerified = overview?.kycStatus === 'VERIFIED' && overview?.approvalStatus === 'APPROVED';

  return (
    <>
      {/* 1. Header & Verification Status Banner */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: isKycFullyVerified
            ? isDark
              ? 'rgba(16, 185, 129, 0.15)'
              : '#ECFDF5'
            : isDark
            ? 'rgba(245, 158, 11, 0.15)'
            : '#FFFBEB',
          border: `1.5px solid ${isKycFullyVerified ? '#10B981' : '#F59E0B'}`,
          padding: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: isKycFullyVerified ? '#10B981' : '#F59E0B',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {isKycFullyVerified ? <ShieldCheck size={28} /> : <Clock size={28} />}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: textPrimary }}>
                {isKycFullyVerified
                  ? language === 'hi'
                    ? 'सत्यापित विशेषज्ञ पार्टनर (KYC Verified)'
                    : 'Verified Specialist Partner (KYC Verified)'
                  : language === 'hi'
                  ? 'केवाईसी सत्यापन प्रक्रियाधीन (Under Review)'
                  : 'KYC & Specialist Verification In Progress'}
              </h3>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: 20,
                  backgroundColor: isKycFullyVerified ? '#10B981' : '#F59E0B',
                  color: '#FFFFFF',
                }}
              >
                {overview?.kycStatus || 'PENDING'}
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: textSecondary, margin: 0 }}>
              {isKycFullyVerified
                ? 'Your government identity documents and skill credentials have been verified by ServiceHub Quality Council. You are authorized to Go Online.'
                : 'Upload your government identity cards (Aadhaar & PAN) and Trade Certificate. Admin review takes under 24 hours.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadKycOverview}
          disabled={isLoading}
          style={{
            padding: '8px 14px',
            borderRadius: 10,
            border: `1px solid ${borderColor}`,
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            color: textPrimary,
            fontWeight: 700,
            fontSize: '0.8rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* 2. Provider Lifecycle Progress Bar (Section 18 & Section 23) */}
      <div
        style={{
          borderRadius: 18,
          backgroundColor: cardBg,
          border: `1px solid ${borderColor}`,
          padding: '20px 24px',
        }}
      >
        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: textPrimary, margin: '0 0 16px 0' }}>
          Verification Lifecycle Milestones
        </h4>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          {/* Step 1 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: '#10B981', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 800 }}>
              ✓
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: textPrimary }}>Account Created</div>
              <div style={{ fontSize: '0.7rem', color: '#10B981' }}>Completed</div>
            </div>
          </div>

          {/* Step 2 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: '#10B981', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 800 }}>
              ✓
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: textPrimary }}>Profile Setup</div>
              <div style={{ fontSize: '0.7rem', color: '#10B981' }}>Completed</div>
            </div>
          </div>

          {/* Step 3 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: (overview?.uploadedDocuments?.length || 0) >= 2 ? '#10B981' : '#F59E0B',
                color: '#FFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                fontWeight: 800,
              }}
            >
              {(overview?.uploadedDocuments?.length || 0) >= 2 ? '✓' : '●'}
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: textPrimary }}>Documents Upload</div>
              <div style={{ fontSize: '0.7rem', color: (overview?.uploadedDocuments?.length || 0) >= 2 ? '#10B981' : '#F59E0B' }}>
                {overview?.uploadedDocuments?.length || 0}/2 Uploaded
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: overview?.approvalStatus === 'APPROVED' ? '#10B981' : isDark ? '#334155' : '#E2E8F0',
                color: overview?.approvalStatus === 'APPROVED' ? '#FFF' : textSecondary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                fontWeight: 800,
              }}
            >
              {overview?.approvalStatus === 'APPROVED' ? '✓' : '○'}
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: textPrimary }}>Admin Approval</div>
              <div style={{ fontSize: '0.7rem', color: textSecondary }}>
                {overview?.approvalStatus === 'APPROVED' ? 'Approved' : 'Pending Review'}
              </div>
            </div>
          </div>

          {/* Step 5 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: overview?.isOnline ? '#10B981' : isDark ? '#334155' : '#E2E8F0',
                color: overview?.isOnline ? '#FFF' : textSecondary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                fontWeight: 800,
              }}
            >
              {overview?.isOnline ? '🟢' : '○'}
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: textPrimary }}>Live Discovery</div>
              <div style={{ fontSize: '0.7rem', color: overview?.isOnline ? '#10B981' : textSecondary }}>
                {overview?.isOnline ? 'Online on Map' : 'Offline'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
