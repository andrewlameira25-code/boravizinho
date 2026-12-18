import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { CATEGORIES, type Category } from '../constants/categories.js';

export interface IGuestSession extends Document {
  guestId: string;
  ipHash: string;
  categoriasInteresse: Category[];
  convertedUserId?: Types.ObjectId;
  lastSeenAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const guestSessionSchema = new Schema<IGuestSession>(
  {
    guestId: { type: String, required: true, unique: true, index: true },
    ipHash: { type: String, required: true, index: true },
    categoriasInteresse: { type: [String], enum: CATEGORIES, default: [] },
    convertedUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    lastSeenAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);

export const GuestSession = mongoose.model<IGuestSession>('GuestSession', guestSessionSchema);
