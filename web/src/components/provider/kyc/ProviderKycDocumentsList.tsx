import React from 'react';
import { FileText, FileCheck, Eye } from 'lucide-react';
import { KycDocumentItem } from './types';

export interface ProviderKycDocumentsListProps {
  cardBg: string;
  borderColor: string;
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  uploadedDocuments: KycDocumentItem[];
  getDocTypeLabel: (type: string) => string;
  apiBaseUrl: string;
}

export const ProviderKycDocumentsList: React.FC<ProviderKycDocumentsListProps> = ({
  cardBg,
  borderColor,
  isDark,
  textPrimary,
  textSecondary,
  uploadedDocuments,
  getDocTypeLabel,
  apiBaseUrl,
}) => {
  return (
    <div
      style={{
        borderRadius: 18,
        backgroundColor: cardBg,
        border: `1px solid ${borderColor}`,
        padding: '24px',
      }}
    >
      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 16px 0' }}>
        Uploaded Document Vault ({uploadedDocuments.length})
      </h4>

      {(!uploadedDocuments || uploadedDocuments.length === 0) ? (
        <div style={{ textAlign: 'center', padding: '32px 16px', color: textSecondary }}>
          <FileText size={36} style={{ margin: '0 auto 8px', color: '#94A3B8' }} />
          <p style={{ margin: 0, fontSize: '0.88rem' }}>No documents uploaded yet. Upload your Aadhaar and PAN to initiate verification.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {uploadedDocuments.map((doc) => {
            const statusBg =
              doc.status === 'VERIFIED'
                ? '#ECFDF5'
                : doc.status === 'REJECTED'
                ? '#FEF2F2'
                : doc.status === 'CORRECTION_REQUIRED'
                ? '#FFFBEB'
                : '#EFF6FF';
            const statusColor =
              doc.status === 'VERIFIED'
                ? '#059669'
                : doc.status === 'REJECTED'
                ? '#DC2626'
                : doc.status === 'CORRECTION_REQUIRED'
                ? '#D97706'
                : '#2563EB';

            return (
              <div
                key={doc.id}
                style={{
                  padding: '14px 18px',
                  borderRadius: 14,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      backgroundColor: statusBg,
                      color: statusColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FileCheck size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem', color: textPrimary }}>
                      {getDocTypeLabel(doc.documentType)}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: textSecondary }}>
                      ID: <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{doc.documentNumber}</span> • {(doc.fileSize / 1024).toFixed(0)} KB • Uploaded on {new Date(doc.createdAt).toLocaleDateString()}
                    </div>
                    {doc.rejectionReason && (
                      <div style={{ marginTop: 4, fontSize: '0.75rem', color: '#DC2626', fontWeight: 600 }}>
                        ⚠️ Rejection note: {doc.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 20,
                      backgroundColor: statusBg,
                      color: statusColor,
                      fontWeight: 700,
                      fontSize: '0.75rem',
                    }}
                  >
                    {doc.status}
                  </span>

                  <a
                    href={`${apiBaseUrl}/providers/kyc/documents/${doc.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: `1px solid ${borderColor}`,
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                      color: textPrimary,
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Eye size={13} />
                    <span>View File</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
