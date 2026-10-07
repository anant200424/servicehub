import mongoose, { Schema, Document } from 'mongoose';
import { JsonTransformDoc } from './types.js';

export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'DLQ';
export type JobPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface IBackgroundJob extends Document {
  _id: mongoose.Types.ObjectId;
  queue: string; // e.g. 'SLA_EVALUATION', 'REFUND_SETTLEMENT', 'KYC_PROCESSING', 'NOTIFICATION_DISPATCH'
  name: string;
  payload: Record<string, any>;
  status: JobStatus;
  priority: JobPriority;
  retryCount: number;
  maxRetries: number;
  nextRunAt: Date;
  lastFailureReason?: string;
  processedAt?: Date;
  completedAt?: Date;
  idempotencyKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BackgroundJobSchema = new Schema<IBackgroundJob>(
  {
    queue: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      index: true,
    },
    payload: {
      type: Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'DLQ'],
      default: 'PENDING',
      index: true,
    },
    priority: {
      type: String,
      enum: ['HIGH', 'MEDIUM', 'LOW'],
      default: 'MEDIUM',
      index: true,
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    maxRetries: {
      type: Number,
      default: 3,
    },
    nextRunAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    lastFailureReason: {
      type: String,
    },
    processedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
    idempotencyKey: {
      type: String,
      sparse: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const r = ret as JsonTransformDoc;
        r.id = r._id ? (r._id as { toString(): string }).toString() : undefined;
        delete r._id;
        delete r.__v;
        return r;
      },
    },
  }
);

BackgroundJobSchema.index({ status: 1, nextRunAt: 1, priority: -1 });

export const BackgroundJobModel = mongoose.model<IBackgroundJob>(
  'BackgroundJob',
  BackgroundJobSchema
);
