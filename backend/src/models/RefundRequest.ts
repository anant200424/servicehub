import mongoose, { Schema, Document } from 'mongoose';
import {
  REFUND_STATUS,
  RefundStatus,
  REFUND_REASONS,
  RefundReason,
} from '../constants/refund.js';
import { JsonTransformDoc } from './types.js';

export interface IRefundTimelineItem {
  action: string;
  actorId?: mongoose.Types.ObjectId;
  actorRole?: string;
  actorName?: string;
  details?: string;
  timestamp: Date;
}

export interface IRefundInternalNote {
  authorId: mongoose.Types.ObjectId;
  authorName: string;
  note: string;
  createdAt: Date;
}

export interface IRefundRequest extends Document {
  _id: mongoose.Types.ObjectId;
  refundNumber: string;
  bookingId: mongoose.Types.ObjectId;
  paymentId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  providerId?: mongoose.Types.ObjectId;
  ticketId?: mongoose.Types.ObjectId;
  originalAmount: number;
  alreadyRefundedAmount: number;
  remainingRefundableAmount: number;
  requestedAmount: number;
  approvedAmount?: number;
  currency: string;
  reason: RefundReason;
  customerNote?: string;
  rejectionReason?: string;
  status: RefundStatus;
  gateway: string;
  gatewayRefundId?: string;
  gatewayStatus?: string;
  failureReason?: string;
  idempotencyKey: string;
  requestedBy: mongoose.Types.ObjectId;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  processedAt?: Date;
  timeline: IRefundTimelineItem[];
  internalNotes: IRefundInternalNote[];
  createdAt: Date;
  updatedAt: Date;
}

const RefundTimelineSchema = new Schema<IRefundTimelineItem>(
  {
    action: { type: String, required: true },
    actorId: { type: Schema.Types.ObjectId, ref: 'User' },
    actorRole: { type: String },
    actorName: { type: String },
    details: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const RefundInternalNoteSchema = new Schema<IRefundInternalNote>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    note: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const RefundRequestSchema = new Schema<IRefundRequest>(
  {
    refundNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
      required: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'Provider',
      index: true,
    },
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: 'SupportTicket',
      index: true,
    },
    originalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    alreadyRefundedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    remainingRefundableAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    requestedAmount: {
      type: Number,
      required: true,
      min: 1,
    },
    approvedAmount: {
      type: Number,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    reason: {
      type: String,
      enum: Object.values(REFUND_REASONS),
      required: true,
    },
    customerNote: {
      type: String,
      maxlength: 2000,
    },
    rejectionReason: {
      type: String,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: Object.values(REFUND_STATUS),
      default: REFUND_STATUS.REQUESTED,
      index: true,
    },
    gateway: {
      type: String,
      default: 'RAZORPAY',
    },
    gatewayRefundId: {
      type: String,
      sparse: true,
      index: true,
    },
    gatewayStatus: {
      type: String,
    },
    failureReason: {
      type: String,
      maxlength: 1000,
    },
    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    processedAt: {
      type: Date,
    },
    timeline: [RefundTimelineSchema],
    internalNotes: [RefundInternalNoteSchema],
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

// Compound Indexes for fast queries
RefundRequestSchema.index({ customerId: 1, status: 1 });
RefundRequestSchema.index({ paymentId: 1, status: 1 });
RefundRequestSchema.index({ createdAt: -1 });

export const RefundRequestModel = mongoose.model<IRefundRequest>(
  'RefundRequest',
  RefundRequestSchema
);
