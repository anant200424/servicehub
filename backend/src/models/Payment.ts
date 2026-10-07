import mongoose, { Schema, Document } from 'mongoose';
import { PAYMENT_STATUS, PaymentStatus } from '../constants/status.js';
import { JsonTransformDoc } from './types.js';

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId;
  bookingId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  orderId: string;
  paymentId?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  gateway: string;
  signature?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    paymentId: {
      type: String,
      sparse: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
      index: true,
    },
    gateway: {
      type: String,
      default: 'RAZORPAY',
    },
    signature: {
      type: String,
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

export const PaymentModel = mongoose.model<IPayment>('Payment', PaymentSchema);
