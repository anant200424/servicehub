import React from 'react';
import { UploadCloud, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

export interface DocumentValidationRule {
  label: string;
  placeholder: string;
  maxLength: number;
  minLength: number;
  regex: RegExp;
  hint: string;
  formatGuide: string;
}

export interface ProviderKycUploadFormProps {
  cardBg: string;
  borderColor: string;
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  selectedDocType: string;
  handleDocTypeChange: (type: string) => void;
  docNumber: string;
  handleDocNumberChange: (val: string) => void;
  handleDocBlur: () => void;
  docError: string | null;
  docTouched: boolean;
  currentRule: DocumentValidationRule;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileError: string | null;
  isUploading: boolean;
  handleUploadSubmit: (e: React.FormEvent) => void;
}

export const ProviderKycUploadForm: React.FC<ProviderKycUploadFormProps> = ({
  cardBg,
  borderColor,
  isDark,
  textPrimary,
  textSecondary,
  selectedDocType,
  handleDocTypeChange,
  docNumber,
  handleDocNumberChange,
  handleDocBlur,
  docError,
  docTouched,
  currentRule,
  selectedFile,
  setSelectedFile,
  handleFileChange,
  fileError,
  isUploading,
  handleUploadSubmit,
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
        Upload Identity &amp; Trade Documents
      </h4>

      <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          {/* Document Type */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
              Document Type <span style={{ color: '#E11D48' }}>*</span>
            </label>
            <select
              value={selectedDocType}
              onChange={(e) => handleDocTypeChange(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: `1px solid ${borderColor}`,
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: textPrimary,
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <option value="AADHAAR">Aadhaar Card (UIDAI)</option>
              <option value="PAN">PAN Card (Income Tax)</option>
              <option value="TRADE_CERTIFICATE">Trade / Skill Certificate</option>
              <option value="DRIVING_LICENCE">Driving Licence / Address Proof</option>
            </select>
            <div style={{ fontSize: '0.72rem', color: textSecondary, marginTop: 4 }}>
              {currentRule.hint}
            </div>
          </div>

          {/* Document Number */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: textSecondary }}>
                {currentRule.label} Number <span style={{ color: '#E11D48' }}>*</span>
              </label>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: docNumber.length === currentRule.maxLength ? '#10B981' : textSecondary }}>
                {docNumber.length} / {currentRule.maxLength}
              </span>
            </div>
            <input
              type="text"
              placeholder={currentRule.placeholder}
              value={docNumber}
              maxLength={currentRule.maxLength}
              onChange={(e) => handleDocNumberChange(e.target.value)}
              onBlur={handleDocBlur}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: docError
                  ? '1.5px solid #E11D48'
                  : docNumber && !docError && docTouched
                  ? '1.5px solid #10B981'
                  : `1px solid ${borderColor}`,
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: textPrimary,
                fontSize: '0.875rem',
                fontWeight: selectedDocType === 'PAN' ? 700 : 500,
                letterSpacing: selectedDocType === 'PAN' ? '0.06em' : 'normal',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
            {docError ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.74rem', color: '#E11D48', marginTop: 4 }}>
                <AlertCircle size={13} style={{ flexShrink: 0 }} />
                <span>{docError}</span>
              </div>
            ) : (
              <div style={{ fontSize: '0.72rem', color: textSecondary, marginTop: 4 }}>
                Max {currentRule.maxLength} characters • {currentRule.formatGuide}
              </div>
            )}
          </div>
        </div>

        {/* File Picker with Validation */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: textSecondary }}>
              Official Document File <span style={{ color: '#E11D48' }}>*</span>
            </label>
            <span style={{ fontSize: '0.72rem', color: textSecondary }}>
              PDF, JPG, PNG, WEBP (Max 10 MB)
            </span>
          </div>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            onChange={handleFileChange}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: 10,
              border: fileError ? '1.5px dashed #E11D48' : `1px dashed ${borderColor}`,
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: textPrimary,
              boxSizing: 'border-box',
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          />
          {fileError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.74rem', color: '#E11D48', marginTop: 4 }}>
              <AlertCircle size={13} style={{ flexShrink: 0 }} />
              <span>{fileError}</span>
            </div>
          )}
          {selectedFile && !fileError && (
            <div
              style={{
                marginTop: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: 8,
                backgroundColor: isDark ? '#1E293B' : '#ECFDF5',
                border: '1px solid #A7F3D0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: '#065F46', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#10B981" />
                <span>{selectedFile.name}</span>
                <span style={{ opacity: 0.7, fontSize: '0.75rem' }}>
                  ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                ✕ Remove
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: textSecondary }}>
            🔒 Protected in ServiceHub Secure Compliance Vault
          </span>
          <button
            type="submit"
            disabled={isUploading || Boolean(docError) || !docNumber || !selectedFile}
            style={{
              padding: '10px 24px',
              borderRadius: 10,
              backgroundColor: isUploading || Boolean(docError) || !docNumber || !selectedFile ? '#94A3B8' : '#E11D48',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: 700,
              fontSize: '0.875rem',
              cursor: isUploading ? 'wait' : Boolean(docError) || !docNumber || !selectedFile ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: Boolean(docError) || !docNumber || !selectedFile ? 'none' : '0 4px 12px rgba(225,29,72,0.25)',
              transition: 'all 0.18s ease',
            }}
          >
            {isUploading ? <RefreshCw size={16} className="animate-spin" /> : <UploadCloud size={16} />}
            <span>{isUploading ? 'Securing & Uploading...' : 'Upload Document for Verification'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
