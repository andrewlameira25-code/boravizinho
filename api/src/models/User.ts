import mongoose, { Schema, type Document } from 'mongoose';
import { CATEGORIES, type Category } from '../constants/categories.js';

export interface IUser extends Document {
  nome: string;
  slug: string;
  previousSlugs: string[];
  whatsapp: string;
  pinHash: string;
  tipo: 'negocio' | 'autonomo';
  categoria: Category;
  descricao: string;
  bairro: string;
  rua?: string;
  logoUrl?: string;
  instagram?: string;
  dondoccaUrl?: string;
  horarioAbre?: string;
  horarioFecha?: string;
  plan: 'free' | 'plus';
  referredBy?: mongoose.Types.ObjectId;
  referralRewarded: boolean;
  referralCredits7d: number;
  status: 'ativo' | 'suspenso' | 'excluido';
  notaMedia: number;
  totalAvaliacoes: number;
  consentimentoLGPD: {
    aceito: boolean;
    em: Date;
  };
  loginAttempts: number;
  lockUntil?: Date;
  deletedAt?: Date;
  purgeAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    nome: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, index: true },
    previousSlugs: { type: [String], default: [], index: true },
    whatsapp: { type: String, required: true, unique: true, index: true },
    pinHash: { type: String, required: true },
    tipo: { type: String, enum: ['negocio', 'autonomo'], required: true },
    categoria: { type: String, enum: CATEGORIES, required: true },
    descricao: { type: String, default: '', trim: true, maxlength: 300 },
    bairro: { type: String, default: 'Sideral/Coqueiro', trim: true, maxlength: 80 },
    rua: { type: String, trim: true, maxlength: 120 },
    logoUrl: { type: String, trim: true },
    instagram: { type: String, trim: true, maxlength: 100 },
    dondoccaUrl: { type: String, trim: true, maxlength: 250 },
    horarioAbre: { type: String, trim: true, maxlength: 5 },
    horarioFecha: { type: String, trim: true, maxlength: 5 },
    plan: { type: String, enum: ['free', 'plus'], default: 'free' },
    referredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    referralRewarded: { type: Boolean, default: false },
    referralCredits7d: { type: Number, default: 0 },
    status: { type: String, enum: ['ativo', 'suspenso', 'excluido'], default: 'ativo' },
    notaMedia: { type: Number, default: 0 },
    totalAvaliacoes: { type: Number, default: 0 },
    consentimentoLGPD: {
      aceito: { type: Boolean, required: true },
      em: { type: Date, required: true },
    },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    deletedAt: { type: Date },
    purgeAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>('User', userSchema);
