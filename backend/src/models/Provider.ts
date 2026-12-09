import mongoose, { Schema, Document } from 'mongoose';
import { PROVIDER_STATUS, ProviderStatus } from '../constants/status.js';
import { JsonTransformDoc } from './types.js';

export interface IProvider extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  businessName: string;
  bio: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  approvalStatus: ProviderStatus;
  serviceIds: mongoose.Types.ObjectId[];
  serviceAreaRadiusKm: number;
  city: string;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  isAvailableToday: boolean;
  isOnline: boolean;
  locationUpdatedAt?: Date;
  kycStatus: 'NOT_SUBMITTED' | 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'CORRECTION_REQUIRED';
  isSuspended: boolean;
  verificationBadges?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProviderSchema = new Schema<IProvider>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
    },
    bio: {
      type: String,
      required: true,
    },
    experienceYears: {
      type: Number,
      default: 2,
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 1,
      max: 5,
      index: true,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    approvalStatus: {
      type: String,
      enum: Object.values(PROVIDER_STATUS),
      default: PROVIDER_STATUS.PENDING,
      index: true,
    },
    serviceIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Service',
        index: true,
      },
    ],
    serviceAreaRadiusKm: {
      type: Number,
      default: 15,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        default: [77.5946, 12.9716], // Default Bengaluru [lng, lat]
      },
    },
    isAvailableToday: {
      type: Boolean,
      default: true,
    },
    isOnline: {
      type: Boolean,
      default: true,
      index: true,
    },
    locationUpdatedAt: {
      type: Date,
      default: Date.now,
    },
    kycStatus: {
      type: String,
      enum: ['NOT_SUBMITTED', 'PENDING', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'CORRECTION_REQUIRED'],
      default: 'VERIFIED', // Defaulting to VERIFIED preserves existing seed/approved providers
      index: true,
    },
    isSuspended: {
      type: Boolean,
      default: false,
      index: true,
    },
    verificationBadges: {
      type: [String],
      default: ['KYC_VERIFIED', 'IDENTITY_VERIFIED', 'ADMIN_APPROVED'],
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

ProviderSchema.index({ location: '2dsphere' });
ProviderSchema.index({ approvalStatus: 1, rating: -1 });
ProviderSchema.index({ isOnline: 1, kycStatus: 1, approvalStatus: 1 });

export const ProviderModel = mongoose.model<IProvider>('Provider', ProviderSchema);
