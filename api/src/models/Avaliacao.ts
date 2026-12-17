import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IAvaliacao extends Document {
  autorId: Types.ObjectId;
  alvoId: Types.ObjectId;
  nota: number;
  comentario?: string;
  createdAt: Date;
}

const avaliacaoSchema = new Schema<IAvaliacao>(
  {
    autorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    alvoId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    nota: { type: Number, required: true, min: 1, max: 5 },
    comentario: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

avaliacaoSchema.index({ autorId: 1, alvoId: 1 }, { unique: true });

export const Avaliacao = mongoose.model<IAvaliacao>('Avaliacao', avaliacaoSchema);
