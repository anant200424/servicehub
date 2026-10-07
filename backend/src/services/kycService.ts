import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { KycDocumentModel, IKycDocument, KycDocumentType, KycDocumentStatus } from '../models/KycDocument.js';
import { ProviderModel } from '../models/Provider.js';
import { AuditLogModel } from '../models/AuditLog.js';
import { ROLES, UserRole } from '../constants/roles.js';
import { PROVIDER_STATUS, ProviderApprovalStatus } from '../constants/status.js';

export class KycService {
  private static readonly STORAGE_DIR = path.resolve(process.cwd(), 'private_storage', 'kyc');

  public static initializeStorage(): void {
    if (!fs.existsSync(this.STORAGE_DIR)) {
      fs.mkdirSync(this.STORAGE_DIR, { recursive: true });
    }
  }

  /**
   * Securely saves an uploaded KYC document with unguessable key and metadata
   */
  public static async uploadDocument(params: {
    providerId: string;
    userId: string;
    documentType: KycDocumentType;
    documentNumber?: string;
    file: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer?: Buffer;
      path?: string;
    };
    ip?: string;
    userAgent?: string;
  }) {
    this.initializeStorage();

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowedMimeTypes.includes(params.file.mimetype)) {
      throw new Error('Unsupported document format. Please upload JPEG, PNG, WEBP, or PDF.');
    }

    if (params.file.size > 5 * 1024 * 1024) {
      throw new Error('File exceeds maximum allowed upload size of 5MB.');
    }

    const ext = path.extname(params.file.originalname) || '.png';
    const storageKey = `kyc_${params.providerId}_${params.documentType}_${crypto.randomBytes(8).toString('hex')}${ext}`;
    const targetFilePath = path.join(this.STORAGE_DIR, storageKey);

    // Write file to private storage
    if (params.file.buffer) {
      fs.writeFileSync(targetFilePath, params.file.buffer);
    } else if (params.file.path) {
      fs.copyFileSync(params.file.path, targetFilePath);
      try {
        fs.unlinkSync(params.file.path);
      } catch {}
    } else {
      throw new Error('Uploaded file payload empty.');
    }

    // Mask document number (e.g. "XXXX-XXXX-4821")
    let documentNumberMasked: string | undefined;
    if (params.documentNumber) {
      const clean = params.documentNumber.trim();
      if (clean.length > 4) {
        documentNumberMasked = `•••• •••• ${clean.slice(-4)}`;
      } else {
        documentNumberMasked = `•••• ${clean}`;
      }
    }

    // Upsert or replace existing document record for this type
    const doc = await KycDocumentModel.create({
      providerId: new mongoose.Types.ObjectId(params.providerId),
      userId: new mongoose.Types.ObjectId(params.userId),
      documentType: params.documentType,
      documentNumberMasked,
      originalFileName: path.basename(params.file.originalname),
      storageKey,
      fileSize: params.file.size,
      mimeType: params.file.mimetype,
      status: 'PENDING',
    });

    // Update Provider KYC state
    await ProviderModel.findByIdAndUpdate(params.providerId, {
      kycStatus: 'UNDER_REVIEW',
    });

    // Write Audit Log
    await AuditLogModel.create({
      actorId: new mongoose.Types.ObjectId(params.userId),
      actorRole: ROLES.PROVIDER,
      action: 'DOCUMENT_UPLOADED',
      resourceType: 'KYC_DOCUMENT',
      resourceId: doc._id.toString(),
      result: 'SUCCESS',
      ipAddress: params.ip,
      userAgent: params.userAgent,
      details: {
        documentType: params.documentType,
        originalFileName: doc.originalFileName,
        fileSize: doc.fileSize,
      },
    }).catch(() => {});

    return {
      success: true,
      documentId: doc._id.toString(),
      documentType: doc.documentType,
      status: doc.status,
      message: `${params.documentType.replace('_', ' ')} uploaded successfully for verification.`,
    };
  }

  /**
   * Retrieves secure file stream path with strict IDOR and authorization enforcement
   */
  public static async getDocumentFilePath(
    documentId: string,
    requester: { id: string; role: UserRole; providerId?: string }
  ): Promise<{ filePath: string; mimeType: string; originalFileName: string }> {
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      throw new Error('Invalid document identifier.');
    }

    const doc = await KycDocumentModel.findById(documentId);
    if (!doc) {
      throw new Error('Requested verification document does not exist.');
    }

    // Strict Authorization: Only owning provider OR Admin can access!
    const isOwner =
      doc.userId.toString() === requester.id ||
      (requester.providerId && doc.providerId.toString() === requester.providerId);
    const isAdmin = requester.role === ROLES.ADMIN || requester.role === ROLES.SUPER_ADMIN;

    if (!isOwner && !isAdmin) {
      throw new Error('ACCESS DENIED: You are not authorized to view or download this verification document.');
    }

    const filePath = path.join(this.STORAGE_DIR, doc.storageKey);
    const resolvedPath = path.resolve(filePath);
    const resolvedBase = path.resolve(this.STORAGE_DIR);
    if (!resolvedPath.startsWith(resolvedBase + path.sep)) {
      throw new Error('ACCESS DENIED: Illegal file path traversal detected.');
    }
    if (!fs.existsSync(filePath)) {
      throw new Error('Document file missing from secure storage.');
    }

    return {
      filePath,
      mimeType: doc.mimeType,
      originalFileName: doc.originalFileName,
    };
  }

  /**
   * Admin verification action for individual document
   */
  public static async verifyDocument(params: {
    documentId: string;
    status: KycDocumentStatus;
    rejectionReason?: string;
    adminUserId: string;
    adminRole: string;
    ip?: string;
    userAgent?: string;
  }) {
    const doc = await KycDocumentModel.findById(params.documentId);
    if (!doc) {
      throw new Error('Document not found.');
    }

    doc.status = params.status;
    doc.rejectionReason = params.rejectionReason;
    doc.verifiedBy = new mongoose.Types.ObjectId(params.adminUserId);
    doc.verifiedAt = new Date();
    await doc.save();

    // Check all documents for provider to update provider kycStatus
    const allDocs = await KycDocumentModel.find({ providerId: doc.providerId });
    const hasRejected = allDocs.some((d) => d.status === 'REJECTED');
    const hasCorrection = allDocs.some((d) => d.status === 'CORRECTION_REQUIRED');
    const allVerified = allDocs.length >= 2 && allDocs.every((d) => d.status === 'VERIFIED');

    let newKycStatus: any = 'UNDER_REVIEW';
    if (allVerified) newKycStatus = 'VERIFIED';
    else if (hasCorrection) newKycStatus = 'CORRECTION_REQUIRED';
    else if (hasRejected) newKycStatus = 'REJECTED';

    await ProviderModel.findByIdAndUpdate(doc.providerId, {
      kycStatus: newKycStatus,
      ...(allVerified ? { verificationBadges: ['KYC_VERIFIED', 'IDENTITY_VERIFIED', 'TRADE_VERIFIED', 'ADMIN_APPROVED'] } : {}),
    });

    // Audit Log
    await AuditLogModel.create({
      actorId: new mongoose.Types.ObjectId(params.adminUserId),
      actorRole: params.adminRole,
      action: params.status === 'VERIFIED' ? 'DOCUMENT_VERIFIED' : 'DOCUMENT_REJECTED',
      resourceType: 'KYC_DOCUMENT',
      resourceId: doc._id.toString(),
      result: 'SUCCESS',
      ipAddress: params.ip,
      userAgent: params.userAgent,
      details: {
        documentType: doc.documentType,
        newStatus: params.status,
        reason: params.rejectionReason,
      },
    }).catch(() => {});

    return {
      success: true,
      documentId: doc._id.toString(),
      status: doc.status,
      providerKycStatus: newKycStatus,
    };
  }

  /**
   * Admin approves or suspends provider account
   */
  public static async updateProviderApproval(params: {
    providerId: string;
    approvalStatus: 'APPROVED' | 'REJECTED' | 'SUSPENDED';
    reason?: string;
    adminUserId: string;
    adminRole: string;
    ip?: string;
    userAgent?: string;
  }) {
    const provider = await ProviderModel.findById(params.providerId);
    if (!provider) {
      throw new Error('Provider record not found.');
    }

    provider.approvalStatus = params.approvalStatus as ProviderApprovalStatus;
    if (params.approvalStatus === 'APPROVED') {
      provider.isSuspended = false;
      provider.kycStatus = 'VERIFIED';
      provider.verificationBadges = ['KYC_VERIFIED', 'IDENTITY_VERIFIED', 'TRADE_VERIFIED', 'ADMIN_APPROVED'];
    } else if (params.approvalStatus === 'SUSPENDED') {
      provider.isSuspended = true;
      provider.isOnline = false;
    }
    await provider.save();

    await AuditLogModel.create({
      actorId: new mongoose.Types.ObjectId(params.adminUserId),
      actorRole: params.adminRole,
      action: `PROVIDER_${params.approvalStatus}`,
      resourceType: 'PROVIDER',
      resourceId: provider._id.toString(),
      result: 'SUCCESS',
      ipAddress: params.ip,
      userAgent: params.userAgent,
      details: {
        businessName: provider.businessName,
        approvalStatus: params.approvalStatus,
        reason: params.reason,
      },
    }).catch(() => {});

    return {
      success: true,
      providerId: provider._id.toString(),
      approvalStatus: provider.approvalStatus,
      isOnline: provider.isOnline,
    };
  }
}
