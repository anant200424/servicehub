import mongoose, { Schema, Document } from 'mongoose';
import { JsonTransformDoc } from './types.js';

export interface IProviderService extends Document {
  _id: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  customPrice?: number;
  customDurationMinutes?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProviderServiceSchema = new Schema<IProviderService>(
  {
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'Provider',
      required: true,
      index: true,
    },
    serviceId: {
      type: Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true,
    },
    customPrice: {
      type: Number,
      min: 0,
    },
    customDurationMinutes: {
      type: Number,
      min: 15,
    },
    isActive: {
      type: Boolean,
      default: true,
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

ProviderServiceSchema.index({ providerId: 1, serviceId: 1 }, { unique: true });

export const ProviderServiceModel = mongoose.model<IProviderService>(
  'ProviderService',
  ProviderServiceSchema
);
