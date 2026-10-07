import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IChatMessageSource {
  documentId: string;
  documentName: string;
  page?: number;
  chunkIndex?: number;
  score?: number;
  title?: string;
}

export interface IChatLatencyBreakdown {
  normalizationMs?: number;
  guardrailMs?: number;
  gibberishMs?: number;
  intentMs?: number;
  faqMs?: number;
  embeddingMs?: number;
  qdrantMs?: number;
  rerankerMs?: number;
  llmMs?: number;
  totalMs?: number;
}


export interface IChatMessage extends Document {
  conversationId: mongoose.Types.ObjectId;
  sessionId: string;
  userId?: mongoose.Types.ObjectId;
  role: 'user' | 'assistant' | 'system';
  content: string;
  intent?: string;
  route?: string;
  retrievalUsed: boolean;
  sources: IChatMessageSource[];
  latencyMs?: IChatLatencyBreakdown;
  actions?: Array<{
    label: string;
    route?: string;
    params?: Record<string, any>;
    actionType?: string;
    query?: string;
  }>;
  confirmationCard?: any;
  bookingCard?: any;
  paymentCard?: any;
  serviceCard?: any;
  authPromptCard?: any;
  bookingWorkflowCard?: any;
  createdAt: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    intent: {
      type: String,
      default: 'GENERAL_QUERY',
    },
    route: {
      type: String,
      default: 'RAG_PIPELINE',
    },
    retrievalUsed: {
      type: Boolean,
      default: false,
    },
    sources: [
      {
        documentId: { type: String },
        documentName: { type: String },
        page: { type: Number },
        chunkIndex: { type: Number },
        score: { type: Number },
        title: { type: String },
      },
    ],
    latencyMs: {
      normalizationMs: { type: Number },
      gibberishMs: { type: Number },
      intentMs: { type: Number },
      faqMs: { type: Number },
      embeddingMs: { type: Number },
      qdrantMs: { type: Number },
      llmMs: { type: Number },
      totalMs: { type: Number },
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
    confirmationCard: { type: Schema.Types.Mixed },
    bookingCard: { type: Schema.Types.Mixed },
    paymentCard: { type: Schema.Types.Mixed },
    serviceCard: { type: Schema.Types.Mixed },
    authPromptCard: { type: Schema.Types.Mixed },
    bookingWorkflowCard: { type: Schema.Types.Mixed },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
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

ChatMessageSchema.index({ conversationId: 1, createdAt: 1 });
ChatMessageSchema.index({ sessionId: 1, createdAt: 1 });

export const ChatMessageModel: Model<IChatMessage> =
  mongoose.models.ChatMessage ||
  mongoose.model<IChatMessage>('ChatMessage', ChatMessageSchema);
