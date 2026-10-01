import mongoose, { Document, Schema, Model } from 'mongoose';

export type KnowledgeDocumentStatus =
  | 'UPLOADED'
  | 'PROCESSING'
  | 'INDEXED'
  | 'FAILED'
  | 'DELETING';

export type KnowledgeSourceType = 'PDF' | 'TXT' | 'MD' | 'JSON';

export interface IKnowledgeDocument extends Document {
  name: string;
  originalName: string;
  mimeType: string;
  size: number;
  sourceType: KnowledgeSourceType;
  status: KnowledgeDocumentStatus;
  version: number;
  checksum: string;
  chunkCount: number;
  uploadedBy?: mongoose.Types.ObjectId;
  processingError?: string | null;
  filePath?: string;
  createdAt: Date;
  updatedAt: Date;
}

const KnowledgeDocumentSchema = new Schema<IKnowledgeDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    sourceType: {
      type: String,
      enum: ['PDF', 'TXT', 'MD', 'JSON'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['UPLOADED', 'PROCESSING', 'INDEXED', 'FAILED', 'DELETING'],
      default: 'UPLOADED',
      index: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    checksum: {
      type: String,
      required: true,
      index: true,
    },
    chunkCount: {
      type: Number,
      default: 0,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    processingError: {
      type: String,
      default: null,
    },
    filePath: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

KnowledgeDocumentSchema.index({ status: 1, sourceType: 1 });
KnowledgeDocumentSchema.index({ checksum: 1 });

export const KnowledgeDocumentModel: Model<IKnowledgeDocument> =
  mongoose.models.KnowledgeDocument ||
  mongoose.model<IKnowledgeDocument>('KnowledgeDocument', KnowledgeDocumentSchema);
