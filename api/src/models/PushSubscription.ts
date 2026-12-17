import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { CATEGORIES, type Category } from '../constants/categories.js';

export interface IPushSubscription extends Document {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  userId?: Types.ObjectId;
  categorias: Category[];
  userAgent?: string;
  lastWindowKey?: string;
  lastPostId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const pushSubscriptionSchema = new Schema<IPushSubscription>(
  {
    endpoint: { type: String, required: true, unique: true, index: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    categorias: { type: [String], enum: CATEGORIES, default: [] },
    userAgent: { type: String, maxlength: 250 },
    lastWindowKey: { type: String },
    lastPostId: { type: Schema.Types.ObjectId, ref: 'Post' },
  },
  { timestamps: true },
);

export const PushSubscription = mongoose.model<IPushSubscription>(
  'PushSubscription',
  pushSubscriptionSchema,
);
