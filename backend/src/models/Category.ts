import mongoose, { Schema, Document } from 'mongoose';
import { JsonTransformDoc } from './types.js';

export interface ICategory extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  icon: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      default: 'scissors',
    },
    imageUrl: {
      type: String,
      required: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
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

CategorySchema.index({ isActive: 1, sortOrder: 1 });

export const CategoryModel = mongoose.model<ICategory>('Category', CategorySchema);
