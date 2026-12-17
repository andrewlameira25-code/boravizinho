import mongoose, { Schema, type Document } from 'mongoose';

export interface IMetric extends Document {
  dia: string; // YYYY-MM-DD em America/Belem
  postsCriados: number;
  cadastros: number;
  views: number;
  clicks: number;
}

const metricSchema = new Schema<IMetric>({
  dia: { type: String, required: true, unique: true, index: true },
  postsCriados: { type: Number, default: 0 },
  cadastros: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  clicks: { type: Number, default: 0 },
});

export const Metric = mongoose.model<IMetric>('Metric', metricSchema);
