import mongoose, { Schema, Document } from 'mongoose';
import {
  AlertType,
  AlertSeverity,
  AlertStatus,
  EntityType,
  ALERT_TYPES,
  ALERT_SEVERITY,
  ALERT_STATUS,
  ENTITY_TYPES,
} from '../constants/sla.js';
import { JsonTransformDoc } from './types.js';

export interface IOperationalAlert extends Document {
  _id: mongoose.Types.ObjectId;
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  description: string;
  entityType: EntityType;
  entityId: string;
  dedupKey: string;
  bookingId?: mongoose.Types.ObjectId;
  providerId?: mongoose.Types.ObjectId;
  customerId?: mongoose.Types.ObjectId;
  metadata?: Record<string, any>;
  triggeredAt: Date;
  acknowledgedAt?: Date;
  acknowledgedBy?: mongoose.Types.ObjectId;
  resolvedAt?: Date;
  resolvedBy?: mongoose.Types.ObjectId;
  resolutionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OperationalAlertSchema = new Schema<IOperationalAlert>(
  {
    type: {
      type: String,
      enum: Object.values(ALERT_TYPES),
      required: true,
      index: true,
    },
    severity: {
      type: String,
      enum: Object.values(ALERT_SEVERITY),
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(ALERT_STATUS),
      default: ALERT_STATUS.OPEN,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    entityType: {
      type: String,
      enum: Object.values(ENTITY_TYPES),
      required: true,
      index: true,
    },
    entityId: {
      type: String,
      required: true,
      index: true,
    },
    dedupKey: {
      type: String,
      required: true,
      index: true,
    },
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      index: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'Provider',
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
    triggeredAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    acknowledgedAt: {
      type: Date,
    },
    acknowledgedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    resolvedAt: {
      type: Date,
      index: true,
    },
    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    resolutionNotes: {
      type: String,
      trim: true,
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

OperationalAlertSchema.index({ dedupKey: 1, status: 1 });
OperationalAlertSchema.index({ status: 1, severity: 1, triggeredAt: -1 });
OperationalAlertSchema.index({ entityType: 1, entityId: 1, status: 1 });

export const OperationalAlertModel = mongoose.model<IOperationalAlert>(
  'OperationalAlert',
  OperationalAlertSchema
);
