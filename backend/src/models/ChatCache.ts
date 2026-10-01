import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IChatCache extends Document {
  key: string;
  normalizedQuestion: string;
  answer: string;
  actions?: Array<{
    label: string;
    route?: string;
    params?: Record<string, any>;
    actionType?: string;
    query?: string;
  }>;
  intent: string;
  sources: any[];
  createdAt: Date;
}

const ChatCacheSchema = new Schema<IChatCache>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    normalizedQuestion: {
      type: String,
      required: true,
      index: true,
    },
    answer: {
      type: String,
      required: true,
    },
    actions: [
      {
        label: { type: String },
        route: { type: String },
        params: { type: Schema.Types.Mixed },
        actionType: { type: String },
        query: { type: String },
      },
    ],
    intent: {
      type: String,
      default: 'FAQ',
    },
    sources: {
      type: [Schema.Types.Mixed] as any,
      default: [],
    },


    createdAt: {
      type: Date,
      default: Date.now,
      expires: 86400, // 24 hours TTL in seconds
    },
  },
  {
    timestamps: false,
  }
);

export const ChatCacheModel: Model<IChatCache> =
  mongoose.models.ChatCache ||
  mongoose.model<IChatCache>('ChatCache', ChatCacheSchema);
