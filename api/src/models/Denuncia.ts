import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { REPORT_REASONS, type ReportReason } from '../constants/categories.js';

export interface IDenuncia extends Document {
  postId: Types.ObjectId;
  motivo: ReportReason;
  detalhe?: string;
  ipHash: string;
  status: 'aberta' | 'resolvida';
  createdAt: Date;
}

const denunciaSchema = new Schema<IDenuncia>(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    motivo: { type: String, enum: REPORT_REASONS, required: true },
    detalhe: { type: String, trim: true, maxlength: 300 },
    ipHash: { type: String, required: true },
    status: { type: String, enum: ['aberta', 'resolvida'], default: 'aberta' },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

denunciaSchema.index({ postId: 1, ipHash: 1 }, { unique: true });

export const Denuncia = mongoose.model<IDenuncia>('Denuncia', denunciaSchema);
