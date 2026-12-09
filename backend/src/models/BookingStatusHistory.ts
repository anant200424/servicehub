import mongoose, { Schema, Document } from 'mongoose';
import { BookingStatus } from '../constants/status.js';
import { JsonTransformDoc } from './types.js';

export interface IBookingStatusHistory extends Document {
  _id: mongoose.Types.ObjectId;
  bookingId: mongoose.Types.ObjectId;
  fromStatus: BookingStatus;
  toStatus: BookingStatus;
  changedBy: mongoose.Types.ObjectId;
  notes?: string;
  createdAt: Date;
}

const BookingStatusHistorySchema = new Schema<IBookingStatusHistory>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    fromStatus: {
      type: String,
      required: true,
    },
    toStatus: {
      type: String,
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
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

export const BookingStatusHistoryModel = mongoose.model<IBookingStatusHistory>(
  'BookingStatusHistory',
  BookingStatusHistorySchema
);
