export interface KycDocumentItem {
  id: string;
  documentType: string;
  documentNumber: string;
  originalFilename: string;
  fileSize: number;
  mimeType: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'CORRECTION_REQUIRED';
  rejectionReason?: string;
  createdAt: string;
  verifiedAt?: string;
}

export interface KycOverviewData {
  kycStatus: string;
  approvalStatus: string;
  isOnline: boolean;
  requiredDocuments: string[];
  uploadedDocuments: KycDocumentItem[];
  missingDocuments: string[];
  badges: string[];
}
