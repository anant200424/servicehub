import mongoose, { Schema, Document } from 'mongoose';

export interface INewsletterSubscriber extends Document {
  email: string;
  source: string;
  voucherCode: string;
  ip?: string;
  createdAt: Date;
  updatedAt: Date;
}

const NewsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 60,
      index: true,
    },
    source: {
      type: String,
      default: 'CLUB_FOOTER',
    },
    voucherCode: {
      type: String,
      default: 'CLUB15',
    },
    ip: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export const NewsletterSubscriberModel = mongoose.model<INewsletterSubscriber>(
  'NewsletterSubscriber',
  NewsletterSubscriberSchema
);
