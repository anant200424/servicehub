import React, { useState, useEffect } from 'react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';
import { useToast } from '../common/ToastContext';
import { apiRequest, API_BASE_URL } from '../../services/apiClient';
import { KycOverviewData } from './kyc/types';
import { ProviderKycHeader } from './kyc/ProviderKycHeader';
import { ProviderKycUploadForm, DocumentValidationRule } from './kyc/ProviderKycUploadForm';
import { ProviderKycDocumentsList } from './kyc/ProviderKycDocumentsList';

export const ProviderKycManager: React.FC = () => {
  const { theme, language } = useThemeLanguage();
  const { showToast } = useToast();
  const isDark = theme === 'dark';

  const [overview, setOverview] = useState<KycOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Upload Form State
  const [selectedDocType, setSelectedDocType] = useState('AADHAAR');
  const [docNumber, setDocNumber] = useState('');
  const [docError, setDocError] = useState<string | null>(null);
  const [docTouched, setDocTouched] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Document Format & Validation Rules
  const DOC_VALIDATION_RULES: Record<string, DocumentValidationRule> = {
    AADHAAR: {
      label: 'Aadhaar Card (UIDAI)',
      placeholder: 'e.g. 5432-8765-1234',
      maxLength: 14,
      minLength: 12,
      regex: /^(\d{4}-?\d{4}-?\d{4}|\d{12})$/,
      hint: '12-digit UIDAI number (digits or XXXX-XXXX-XXXX)',
      formatGuide: 'Must be a valid 12-digit Aadhaar number',
    },
    PAN: {
      label: 'PAN Card (Income Tax Dept)',
      placeholder: 'e.g. ABCDE1234F',
      maxLength: 10,
      minLength: 10,
      regex: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
      hint: '10-char alphanumeric: 5 letters, 4 digits, 1 letter',
      formatGuide: 'Format: 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F)',
    },
    TRADE_CERTIFICATE: {
      label: 'Trade / Skill Certificate',
      placeholder: 'e.g. CERT-PLUMB-2024',
      maxLength: 30,
      minLength: 3,
      regex: /^[A-Za-z0-9\-\/ ]{3,30}$/,
      hint: 'Official certification, ITI, or council license code (3-30 chars)',
      formatGuide: '3 to 30 alphanumeric characters',
    },
    DRIVING_LICENCE: {
      label: 'Driving Licence / Address Proof',
      placeholder: 'e.g. DL-0420110012345',
      maxLength: 20,
      minLength: 6,
      regex: /^[A-Za-z0-9\-\/ ]{6,20}$/,
      hint: 'RTO-issued driving licence or verified utility address proof',
      formatGuide: '6 to 20 alphanumeric characters',
    },
  };

  const currentRule = DOC_VALIDATION_RULES[selectedDocType] || DOC_VALIDATION_RULES.AADHAAR;

  // Validate Document Number
  const validateDocNumber = (value: string, type: string): string | null => {
    const rule = DOC_VALIDATION_RULES[type];
    if (!rule) return null;
    const clean = value.trim();
    if (!clean) return `${rule.label} number is required.`;

    if (type === 'AADHAAR') {
      const digitsOnly = clean.replace(/-/g, '');
      if (digitsOnly.length !== 12) return 'Aadhaar must contain exactly 12 numeric digits.';
      if (!/^\d{12}$/.test(digitsOnly)) return 'Aadhaar must contain numeric digits only.';
      return null;
    }

    if (type === 'PAN') {
      const upper = clean.toUpperCase();
      if (upper.length !== 10) return 'PAN must be exactly 10 characters (e.g. ABCDE1234F).';
      if (!rule.regex.test(upper)) {
        return 'Invalid PAN format. Must be 5 uppercase letters, 4 digits, 1 letter.';
      }
      return null;
    }

    if (clean.length < rule.minLength) {
      return `Must be at least ${rule.minLength} characters.`;
    }
    if (!rule.regex.test(clean)) {
      return `Invalid format. ${rule.formatGuide}`;
    }
    return null;
  };

  // Auto-format digits with hyphen: XXXX-XXXX-XXXX
  const formatDocNumber = (raw: string, type: string): string => {
    if (type === 'AADHAAR') {
      const digits = raw.replace(/\D/g, '').slice(0, 12);
      const parts = [];
      for (let i = 0; i < digits.length; i += 4) {
        parts.push(digits.substring(i, i + 4));
      }
      return parts.join('-');
    }
    if (type === 'PAN') {
      return raw.toUpperCase().slice(0, 10);
    }
    return raw.slice(0, currentRule.maxLength);
  };

  const handleDocTypeChange = (type: string) => {
    setSelectedDocType(type);
    setDocNumber('');
    setDocError(null);
    setDocTouched(false);
  };

  const handleDocNumberChange = (val: string) => {
    const formatted = formatDocNumber(val, selectedDocType);
    setDocNumber(formatted);
    if (docTouched) {
      setDocError(validateDocNumber(formatted, selectedDocType));
    }
  };

  const handleDocBlur = () => {
    setDocTouched(true);
    setDocError(validateDocNumber(docNumber, selectedDocType));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedMime = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMime.includes(file.type)) {
      setFileError('Allowed formats: PDF, JPG, PNG, WEBP only.');
      setSelectedFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError('File size must not exceed 10 MB.');
      setSelectedFile(null);
      return;
    }

    setFileError(null);
    setSelectedFile(file);
  };

  // Load KYC Overview
  const loadKycOverview = async () => {
    setIsLoading(true);
    try {
      const res = (await apiRequest('/providers/kyc/overview')) as ({ overview?: KycOverviewData } & Partial<KycOverviewData>);
      if (res && res.overview) {
        setOverview(res.overview);
      } else if (res && res.kycStatus) {
        setOverview(res as KycOverviewData);
      }
    } catch {
      // Fallback state
      setOverview({
        kycStatus: 'PENDING',
        approvalStatus: 'PENDING',
        isOnline: false,
        requiredDocuments: ['AADHAAR', 'PAN'],
        uploadedDocuments: [],
        missingDocuments: ['AADHAAR', 'PAN'],
        badges: [],
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadKycOverview();
  }, []);

  // Handle Document Upload
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocTouched(true);

    const numErr = validateDocNumber(docNumber, selectedDocType);
    if (numErr) {
      setDocError(numErr);
      showToast(numErr, 'error');
      return;
    }

    if (!selectedFile) {
      setFileError('Please select a valid document file.');
      showToast('Please select a valid document file to upload.', 'error');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('documentType', selectedDocType);
      formData.append('documentNumber', docNumber.trim());
      formData.append('file', selectedFile);

      await apiRequest('/providers/kyc/upload', {
        method: 'POST',
        body: formData,
      });

      showToast(
        `${currentRule.label} uploaded successfully. Quality Council review pending.`,
        'success'
      );

      setDocNumber('');
      setSelectedFile(null);
      setDocTouched(false);
      setDocError(null);
      setFileError(null);

      await loadKycOverview();
    } catch (err: any) {
      const msg = err.message || 'Failed to upload document. Please verify format and try again.';
      showToast(msg, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'AADHAAR': return 'Aadhaar Card (UIDAI)';
      case 'PAN': return 'PAN Card (Income Tax)';
      case 'TRADE_CERTIFICATE': return 'Trade / Skill Certificate';
      case 'DRIVING_LICENCE': return 'Driving Licence / Address Proof';
      default: return type.replace(/_/g, ' ');
    }
  };

  const cardBg = isDark ? '#162032' : '#FFFFFF';
  const borderColor = isDark ? '#334155' : '#E2E8F0';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1 & 2: Header & Lifecycle Milestones */}
      <ProviderKycHeader
        overview={overview}
        isLoading={isLoading}
        loadKycOverview={loadKycOverview}
        language={language as 'en' | 'hi'}
        isDark={isDark}
        cardBg={cardBg}
        borderColor={borderColor}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
      />

      {/* 3. Document Upload Form */}
      <ProviderKycUploadForm
        cardBg={cardBg}
        borderColor={borderColor}
        isDark={isDark}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        selectedDocType={selectedDocType}
        handleDocTypeChange={handleDocTypeChange}
        docNumber={docNumber}
        handleDocNumberChange={handleDocNumberChange}
        handleDocBlur={handleDocBlur}
        docError={docError}
        docTouched={docTouched}
        currentRule={currentRule}
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
        handleFileChange={handleFileChange}
        fileError={fileError}
        isUploading={isUploading}
        handleUploadSubmit={handleUploadSubmit}
      />

      {/* 4. Uploaded Documents Vault */}
      <ProviderKycDocumentsList
        cardBg={cardBg}
        borderColor={borderColor}
        isDark={isDark}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        uploadedDocuments={overview?.uploadedDocuments || []}
        getDocTypeLabel={getDocTypeLabel}
        apiBaseUrl={API_BASE_URL}
      />
    </div>
  );
};

export default ProviderKycManager;
