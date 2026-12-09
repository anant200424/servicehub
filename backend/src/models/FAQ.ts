import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IFAQAction {
  label: string;
  route?: string;
  params?: Record<string, any>;
  actionType?: 'navigate' | 'external' | 'query';
  query?: string;
}

export interface IFAQ extends Document {
  question: string;
  normalizedQuestion: string;
  answer: string;
  category: string;
  keywords: string[];
  actions?: IFAQAction[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FAQSchema = new Schema<IFAQ>(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    normalizedQuestion: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    answer: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      default: 'GENERAL',
      index: true,
    },
    keywords: {
      type: [String],
      default: [],
      index: true,
    },
    actions: [
      {
        label: { type: String, required: true },
        route: { type: String },
        params: { type: Schema.Types.Mixed },
        actionType: { type: String, enum: ['navigate', 'external', 'query'], default: 'navigate' },
        query: { type: String },
      },
    ],
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

FAQSchema.index({ normalizedQuestion: 1, active: 1 });
FAQSchema.index({ question: 'text', answer: 'text', keywords: 'text' });

export const FAQModel: Model<IFAQ> = mongoose.models.FAQ || mongoose.model<IFAQ>('FAQ', FAQSchema);
