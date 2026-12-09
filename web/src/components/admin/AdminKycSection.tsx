import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  FileCheck,
  AlertCircle,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Search,
  ExternalLink,
  ShieldAlert,
  UserCheck,
  UserX,
  Filter,
} from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { useToast } from '../common/ToastContext.js';
import { apiRequest, API_BASE_URL } from '../../services/apiClient.js';
import { Modal } from '../common/Modal.js';
import { Button } from '../common/Button.js';
import { SEED_KYC_APPLICATIONS } from './adminData.js';

interface ApplicationItem {
  providerId: string;
  providerName: string;
  email: string;
  phone: string;
  kycStatus: string;
  approvalStatus: string;
  isOnline: boolean;
  documents: Array<{
    id: string;
    documentType: string;
    documentNumber: string;
    status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'CORRECTION_REQUIRED';
    rejectionReason?: string;
    createdAt: string;
    fileSize: number;
    mimeType: string;
  }>;
  createdAt: string;
}

export const AdminKycSection: React.FC = () => {
  const { theme, language } = useThemeLanguage();
  const { showToast } = useToast();
  const isDark = theme === 'dark';

  const [applications, setApplications] = useState<ApplicationItem[]>(SEED_KYC_APPLICATIONS as any);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Document Reject Modal State
  const [rejectDocModalOpen, setRejectDocModalOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessingDoc, setIsProcessingDoc] = useState(false);

  // Provider Review Modal State
  const [reviewProviderModalOpen, setReviewProviderModalOpen] = useState(false);
  const [selectedProviderForReview, setSelectedProviderForReview] = useState<ApplicationItem | null>(null);
  const [reviewDecision, setReviewDecision] = useState<'APPROVE' | 'REJECT'>('APPROVE');
  const [providerReviewNotes, setProviderReviewNotes] = useState('');
  const [isProcessingProvider, setIsProcessingProvider] = useState(false);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const query = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
      const res = await apiRequest(`/admin/kyc/applications${query}`);
      if (res.success && res.data && Array.isArray(res.data.applications) && res.data.applications.length > 0) {
        setApplications(res.data.applications);
      } else {
        let filtered = [...SEED_KYC_APPLICATIONS] as any[];
        if (statusFilter !== 'ALL') {
          filtered = filtered.filter((app) => app.kycStatus === statusFilter);
        }
        setApplications(filtered);
      }
    } catch {
      let filtered = [...SEED_KYC_APPLICATIONS] as any[];
      if (statusFilter !== 'ALL') {
        filtered = filtered.filter((app) => app.kycStatus === statusFilter);
      }
      setApplications(filtered);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  // Handle Verify Document
  const handleVerifyDocument = async (documentId: string) => {
    try {
      const res = await apiRequest('/admin/kyc/verify-document', {
        method: 'POST',
        body: JSON.stringify({ documentId, status: 'VERIFIED' }),
      });
      if (res.success) {
        showToast('Document marked as VERIFIED and audit recorded.', 'success');
        fetchApplications();
      } else {
        showToast(res.error?.message || 'Failed to verify document.', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error executing verification.', 'error');
    }
  };

  // Open Reject Modal
  const handleOpenRejectDocModal = (documentId: string) => {
    setSelectedDocId(documentId);
    setRejectionReason('');
    setRejectDocModalOpen(true);
  };

  // Submit Reject Document
  const handleSubmitRejectDoc = async () => {
    if (!selectedDocId) return;
    if (!rejectionReason.trim()) {
      showToast('Please provide a reason for document rejection', 'error');
      return;
    }
    setIsProcessingDoc(true);
    try {
      const res = await apiRequest('/admin/kyc/verify-document', {
        method: 'POST',
        body: JSON.stringify({
          documentId: selectedDocId,
          status: 'REJECTED',
          rejectionReason: rejectionReason.trim(),
        }),
      });
      if (res.success) {
        showToast('Document rejected and notification/audit recorded.', 'info');
        setRejectDocModalOpen(false);
        fetchApplications();
      } else {
        showToast(res.error?.message || 'Failed to reject document.', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error processing rejection.', 'error');
    } finally {
      setIsProcessingDoc(false);
    }
  };

  // Open Review Provider Modal
  const handleOpenReviewProviderModal = (app: ApplicationItem, decision: 'APPROVE' | 'REJECT') => {
    setSelectedProviderForReview(app);
    setReviewDecision(decision);
    setProviderReviewNotes('');
    setReviewProviderModalOpen(true);
  };

  // Submit Provider KYC Decision
  const handleSubmitProviderDecision = async () => {
    if (!selectedProviderForReview) return;
    setIsProcessingProvider(true);
    try {
      const res = await apiRequest('/admin/kyc/review-provider', {
        method: 'POST',
        body: JSON.stringify({
          providerId: selectedProviderForReview.providerId,
          decision: reviewDecision,
          notes: providerReviewNotes.trim(),
        }),
      });
      if (res.success) {
        showToast(
          reviewDecision === 'APPROVE'
            ? 'Provider KYC Approved! Specialist can now go available.'
            : 'Provider KYC Rejected. Notification sent.',
          'success'
        );
        setReviewProviderModalOpen(false);
        fetchApplications();
      } else {
        showToast(res.error?.message || 'Failed to update provider status.', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error updating provider status.', 'error');
    } finally {
      setIsProcessingProvider(false);
    }
  };

  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const borderColor = isDark ? '#1E293B' : '#E9ECF1';
  const textPrimary = isDark ? '#F8FAFC' : '#172033';
  const textSecondary = isDark ? '#94A3B8' : '#5F6878';

  const filteredApps = applications.filter((app) => {
    const q = searchQuery.toLowerCase();
    return (
      !q ||
      app.providerName.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Banner & Filter Controls */}
      <div
        className="sh-admin-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
          padding: '18px 22px',
          borderRadius: 14,
          backgroundColor: cardBg,
          border: `1px solid ${borderColor}`,
          boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: textPrimary, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={22} color="#E91E63" />
            <span>{language === 'hi' ? 'प्रदाता सत्यापन एवं केवाईसी समीक्षा' : 'Provider KYC Review & Identity Compliance'}</span>
          </h2>
          <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: '4px 0 0 0' }}>
            Inspect legal documents (Aadhaar, PAN, Trade Certificates), verify identities, and approve specialists for live customer discovery.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Search Input */}
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#8A93A3' }} />
            <input
              type="text"
              placeholder="Search specialists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '7px 12px 7px 30px',
                borderRadius: 8,
                fontSize: '0.8125rem',
                border: `1px solid ${borderColor}`,
                backgroundColor: isDark ? '#090D16' : '#FFFFFF',
                color: textPrimary,
                outline: 'none',
                width: 180,
              }}
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              fontSize: '0.8125rem',
              fontWeight: 600,
              border: `1px solid ${borderColor}`,
              backgroundColor: isDark ? '#090D16' : '#FFFFFF',
              color: textPrimary,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <button
            onClick={fetchApplications}
            disabled={isLoading}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              border: `1px solid ${borderColor}`,
              backgroundColor: isDark ? '#090D16' : '#FFFFFF',
              color: textPrimary,
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Applications Roster */}
      {filteredApps.length === 0 ? (
        <div
          style={{
            padding: '56px 20px',
            textAlign: 'center',
            backgroundColor: cardBg,
            borderRadius: 14,
            border: `1px solid ${borderColor}`,
          }}
        >
          <ShieldCheck size={40} style={{ color: '#16A34A', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 6px 0' }}>
            No Pending KYC Applications
          </h3>
          <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: 0 }}>
            All specialist documents have been reviewed and verified.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredApps.map((app) => (
            <div
              key={app.providerId}
              className="sh-admin-card"
              style={{
                borderRadius: 14,
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                padding: '20px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
              }}
            >
              {/* Specialist Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      backgroundColor: isDark ? 'rgba(233, 30, 99, 0.16)' : '#FFF1F5',
                      color: '#E91E63',
                      border: '1px solid rgba(233, 30, 99, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '1.05rem',
                    }}
                  >
                    {app.providerName.charAt(0) || 'P'}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                        {app.providerName}
                      </h4>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 20,
                          backgroundColor:
                            app.kycStatus === 'VERIFIED'
                              ? '#ECFDF3'
                              : app.kycStatus === 'REJECTED'
                              ? '#FEF2F2'
                              : '#FFF7ED',
                          color:
                            app.kycStatus === 'VERIFIED'
                              ? '#16A34A'
                              : app.kycStatus === 'REJECTED'
                              ? '#DC2626'
                              : '#D97706',
                          border: `1px solid ${
                            app.kycStatus === 'VERIFIED'
                              ? '#BBF7D0'
                              : app.kycStatus === 'REJECTED'
                              ? '#FECACA'
                              : '#FED7AA'
                          }`,
                        }}
                      >
                        KYC: {app.kycStatus}
                      </span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 20,
                          backgroundColor: app.approvalStatus === 'APPROVED' ? '#ECFDF3' : '#FEF2F2',
                          color: app.approvalStatus === 'APPROVED' ? '#16A34A' : '#DC2626',
                          border: `1px solid ${app.approvalStatus === 'APPROVED' ? '#BBF7D0' : '#FECACA'}`,
                        }}
                      >
                        Status: {app.approvalStatus}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: textSecondary, marginTop: 4 }}>
                      📧 {app.email} • 📱 {app.phone} • Registered: {new Date(app.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {/* Overall Provider Approval Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    onClick={() => handleOpenReviewProviderModal(app, 'APPROVE')}
                    disabled={app.approvalStatus === 'APPROVED'}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 8,
                      backgroundColor: app.approvalStatus === 'APPROVED' ? '#16A34A' : '#E91E63',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: app.approvalStatus === 'APPROVED' ? 'default' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      boxShadow: app.approvalStatus === 'APPROVED' ? 'none' : '0 1px 3px rgba(233, 30, 99, 0.25)',
                    }}
                  >
                    <CheckCircle2 size={13} />
                    <span>{app.approvalStatus === 'APPROVED' ? 'Approved Partner' : 'Approve Specialist'}</span>
                  </button>

                  <button
                    onClick={() => handleOpenReviewProviderModal(app, 'REJECT')}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 8,
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                      color: '#DC2626',
                      border: `1px solid ${borderColor}`,
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <XCircle size={13} />
                    <span>Reject / Correction</span>
                  </button>
                </div>
              </div>

              {/* Uploaded Documents Sub-list */}
              <div style={{ borderTop: `1px solid ${borderColor}`, paddingTop: 14 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: textSecondary, marginBottom: 10 }}>
                  Attached Identity Documents ({app.documents.length})
                </div>

                {app.documents.length === 0 ? (
                  <div style={{ fontSize: '0.8rem', color: '#D97706' }}>
                    ⚠️ No identity documents uploaded yet by this specialist.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                    {app.documents.map((doc) => (
                      <div
                        key={doc.id}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 10,
                          border: `1px solid ${borderColor}`,
                          backgroundColor: isDark ? '#090D16' : '#F8FAFC',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.84rem', color: textPrimary }}>
                            {doc.documentType}
                          </span>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              padding: '2px 6px',
                              borderRadius: 4,
                              backgroundColor:
                                doc.status === 'VERIFIED'
                                  ? '#ECFDF3'
                                  : doc.status === 'REJECTED'
                                  ? '#FEF2F2'
                                  : '#EFF6FF',
                              color:
                                doc.status === 'VERIFIED'
                                  ? '#16A34A'
                                  : doc.status === 'REJECTED'
                                  ? '#DC2626'
                                  : '#2563EB',
                            }}
                          >
                            {doc.status}
                          </span>
                        </div>

                        <div style={{ fontSize: '0.75rem', color: textSecondary }}>
                          Masked ID: <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{doc.documentNumber}</span>
                        </div>

                        {doc.rejectionReason && (
                          <div style={{ fontSize: '0.72rem', color: '#DC2626' }}>
                            Reason: {doc.rejectionReason}
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                          <a
                            href={`${API_BASE_URL}/providers/kyc/documents/${doc.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              padding: '5px 10px',
                              borderRadius: 6,
                              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                              color: textPrimary,
                              border: `1px solid ${borderColor}`,
                              fontSize: '0.74rem',
                              fontWeight: 600,
                              textDecoration: 'none',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Eye size={12} />
                            <span>Inspect</span>
                          </a>

                          {doc.status !== 'VERIFIED' && (
                            <button
                              onClick={() => handleVerifyDocument(doc.id)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: 6,
                                backgroundColor: '#16A34A',
                                color: '#FFFFFF',
                                border: 'none',
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              Verify
                            </button>
                          )}

                          {doc.status !== 'REJECTED' && (
                            <button
                              onClick={() => handleOpenRejectDocModal(doc.id)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: 6,
                                backgroundColor: '#DC2626',
                                color: '#FFFFFF',
                                border: 'none',
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Document Modal */}
      <Modal
        isOpen={rejectDocModalOpen}
        onClose={() => setRejectDocModalOpen(false)}
        title="Reject KYC Document & Request Correction"
        maxWidth="460px"
      >
        <div style={{ padding: '8px 0' }}>
          <p style={{ fontSize: '0.84rem', color: textSecondary, margin: '0 0 14px 0' }}>
            State the exact reason for document rejection. This note will be visible to the specialist so they can re-upload a compliant copy.
          </p>
          <textarea
            rows={3}
            placeholder="e.g. Document image is blurry, name mismatch with Aadhaar, or expired certificate."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 10,
              border: `1px solid ${borderColor}`,
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: textPrimary,
              fontSize: '0.84rem',
              boxSizing: 'border-box',
              marginBottom: 16,
            }}
          />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setRejectDocModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={isProcessingDoc}
              onClick={handleSubmitRejectDoc}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>

      {/* Approve / Reject Provider Modal */}
      <Modal
        isOpen={reviewProviderModalOpen}
        onClose={() => setReviewProviderModalOpen(false)}
        title={reviewDecision === 'APPROVE' ? 'Approve Service Specialist KYC' : 'Reject Specialist Application'}
        maxWidth="460px"
      >
        <div style={{ padding: '8px 0' }}>
          <p style={{ fontSize: '0.84rem', color: textSecondary, margin: '0 0 14px 0' }}>
            {reviewDecision === 'APPROVE'
              ? 'Approving this provider will grant them authorization to Go Online, enabling real-time geospatial discovery on customer maps.'
              : 'Rejecting this application will restrict the provider from receiving active job dispatches.'}
          </p>
          <input
            type="text"
            placeholder="Audit notes or administrative reference (optional)"
            value={providerReviewNotes}
            onChange={(e) => setProviderReviewNotes(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 10,
              border: `1px solid ${borderColor}`,
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: textPrimary,
              fontSize: '0.84rem',
              boxSizing: 'border-box',
              marginBottom: 16,
            }}
          />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setReviewProviderModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={reviewDecision === 'APPROVE' ? 'primary' : 'danger'}
              isLoading={isProcessingProvider}
              onClick={handleSubmitProviderDecision}
            >
              {reviewDecision === 'APPROVE' ? 'Approve & Enable Online' : 'Confirm Rejection'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
