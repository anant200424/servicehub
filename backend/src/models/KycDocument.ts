import mongoose, { Schema, Document } from 'mongoose';

export type KycDocumentType =
  | 'AADHAAR'
  | 'PAN'
  | 'DRIVING_LICENCE'
  | 'PASSPORT'
  | 'VOTER_ID'
  | 'TRADE_CERTIFICATE'
  | 'BUSINESS_REGISTRATION'
  | 'ADDRESS_PROOF'
  | 'OTHER';

export type KycDocumentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'CORRECTION_REQUIRED';

export interface IKycDocument extends Document {
  _id: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  documentType: KycDocumentType;
  documentNumberMasked?: string;
  originalFileName: string;
  storageKey: string;
  fileSize: number;
  mimeType: string;
  status: KycDocumentStatus;
  rejectionReason?: string;
  verifiedBy?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const KycDocumentSchema = new Schema<IKycDocument>(
  {
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'Provider',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    documentType: {
      type: String,
      enum: [
        'AADHAAR',
        'PAN',
        'DRIVING_LICENCE',
        'PASSPORT',
        'VOTER_ID',
        'TRADE_CERTIFICATE',
        'BUSINESS_REGISTRATION',
        'ADDRESS_PROOF',
        'OTHER',
      ],
      required: true,
      index: true,
    },
    documentNumberMasked: {
      type: String,
      trim: true,
    },
    originalFileName: {
      type: String,
      required: true,
    },
    storageKey: {
      type: String,
      required: true,
      unique: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED', 'CORRECTION_REQUIRED'],
      default: 'PENDING',
      index: true,
    },
    rejectionReason: {
      type: String,
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    verifiedAt: {
      type: Date,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

KycDocumentSchema.index({ providerId: 1, documentType: 1 });
KycDocumentSchema.index({ status: 1, createdAt: -1 });

export const KycDocumentModel = mongoose.model<IKycDocument>('KycDocument', KycDocumentSchema);
