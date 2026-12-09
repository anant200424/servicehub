import mongoose, { Schema, Document } from 'mongoose';

export interface IOtpVerification extends Document {
  email: string;
  otpHash: string;
  registrationData: {
    firstName: string;
    lastName: string;
    phone: string;
    passwordHash: string;
    role: string;
    businessName?: string;
    city?: string;
    experienceYears?: number;
    bio?: string;
  };
  attempts: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OtpVerificationSchema = new Schema<IOtpVerification>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
    registrationData: {
      type: Schema.Types.Mixed,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // MongoDB automatic TTL expiry index
    },
  },
  {
    timestamps: true,
  }
);

export const OtpVerificationModel = mongoose.model<IOtpVerification>(
  'OtpVerification',
  OtpVerificationSchema
);
