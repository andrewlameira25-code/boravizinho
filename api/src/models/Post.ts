import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  CATEGORIES,
  POST_TYPES,
  PRICE_TYPES,
  type Category,
  type PostType,
  type PriceType,
} from '../constants/categories.js';

export type PostStatus = 'ativo' | 'pausado' | 'em-analise' | 'removido' | 'expirado';

export interface IPost extends Document {
  userId: Types.ObjectId;
  tipo: PostType;
  titulo: string;
  descricao: string;
  categoria: Category;
  preco?: number;
  precoTipo: PriceType;
  fotos: string[];
  entregaBairro: boolean;
  retiradaRapida: boolean;
  atendeDomicilio: boolean;
  isFlashOffer: boolean;
  flashOfferAt?: Date;
  priceDroppedAt?: Date;
  status: PostStatus;
  views: number;
  clicksWhatsApp: number;
  isFeatured: boolean;
  featuredUntil?: Date;
  expiraEm: Date;
  renovadoEm?: Date;
  denunciasCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tipo: { type: String, enum: POST_TYPES, required: true },
    titulo: { type: String, required: true, trim: true, maxlength: 60 },
    descricao: { type: String, required: true, trim: true, maxlength: 500 },
    categoria: { type: String, enum: CATEGORIES, required: true },
    preco: { type: Number, min: 0 },
    precoTipo: { type: String, enum: PRICE_TYPES, default: 'a-combinar' },
    fotos: {
      type: [String],
      default: [],
      validate: [(v: string[]) => v.length <= 4, 'Máximo de 4 fotos por anúncio.'],
    },
    entregaBairro: { type: Boolean, default: false },
    retiradaRapida: { type: Boolean, default: false },
    atendeDomicilio: { type: Boolean, default: false },
    isFlashOffer: { type: Boolean, default: false },
    flashOfferAt: { type: Date },
    priceDroppedAt: { type: Date },
    status: {
      type: String,
      enum: ['ativo', 'pausado', 'em-analise', 'removido', 'expirado'],
      default: 'ativo',
    },
    views: { type: Number, default: 0 },
    clicksWhatsApp: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    featuredUntil: { type: Date },
    expiraEm: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    renovadoEm: { type: Date },
    denunciasCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

postSchema.index({ status: 1, categoria: 1, createdAt: -1 });
postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ titulo: 'text', descricao: 'text' });

export const Post = mongoose.model<IPost>('Post', postSchema);
