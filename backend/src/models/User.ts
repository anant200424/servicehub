import mongoose, { Schema, Document } from 'mongoose';
import { ROLES, UserRole } from '../constants/roles.js';
import { USER_STATUS, UserStatus } from '../constants/status.js';
import { JsonTransformDoc } from './types.js';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  phone: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  status: UserStatus;
  avatarUrl?: string;
  coverImageUrl?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // Prevent returning password by default
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CUSTOMER,
      index: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.ACTIVE,
      index: true,
    },
    avatarUrl: {
      type: String,
    },
    coverImageUrl: {
      type: String,
    },
    bio: {
      type: String,
      default: '',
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
        delete r.passwordHash;
        delete r.passwordResetToken;
        delete r.passwordResetExpires;
        delete r.emailVerificationToken;
        if (r.avatarUrl && (r.avatarUrl.startsWith('data:image') || r.avatarUrl.length > 256)) {
          r.avatarUrl = `/api/v1/users/${r.id}/avatar`;
        }
        if (r.coverImageUrl && (r.coverImageUrl.startsWith('data:image') || r.coverImageUrl.length > 256)) {
          r.coverImageUrl = `/api/v1/users/${r.id}/cover`;
        }
        return r;
      },
    },
    toObject: {
      transform(_doc, ret) {
        const r = ret as JsonTransformDoc;
        r.id = r._id ? (r._id as { toString(): string }).toString() : undefined;
        delete r._id;
        delete r.__v;
        delete r.passwordHash;
        delete r.passwordResetToken;
        delete r.passwordResetExpires;
        delete r.emailVerificationToken;
        if (r.avatarUrl && (r.avatarUrl.startsWith('data:image') || r.avatarUrl.length > 256)) {
          r.avatarUrl = `/api/v1/users/${r.id}/avatar`;
        }
        if (r.coverImageUrl && (r.coverImageUrl.startsWith('data:image') || r.coverImageUrl.length > 256)) {
          r.coverImageUrl = `/api/v1/users/${r.id}/cover`;
        }
        return r;
      },
    },
  }
);

export const UserModel = mongoose.model<IUser>('User', UserSchema);
