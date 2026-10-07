import mongoose, { Schema, Document } from 'mongoose';
import { JsonTransformDoc } from './types.js';

export interface IPaymentTransaction extends Document {
  _id: mongoose.Types.ObjectId;
  paymentId: mongoose.Types.ObjectId;
  event: string;
  idempotencyKey: string;
  rawPayload: any;
  status: string;
  createdAt: Date;
}

const PaymentTransactionSchema = new Schema<IPaymentTransaction>(
  {
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
      required: true,
      index: true,
    },
    event: {
      type: String,
      required: true,
    },
    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    rawPayload: {
      type: Schema.Types.Mixed,
    },
    status: {
      type: String,
      default: 'PROCESSED',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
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

export const PaymentTransactionModel = mongoose.model<IPaymentTransaction>(
  'PaymentTransaction',
  PaymentTransactionSchema
);
