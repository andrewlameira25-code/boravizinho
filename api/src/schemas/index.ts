import { z } from 'zod';
import { CATEGORIES, POST_TYPES, PRICE_TYPES, REPORT_REASONS } from '../constants/categories.js';

const safeHttpUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) => v === '' || /^https?:\/\//i.test(v),
    'URL inválida. Use apenas links http:// ou https://.',
  );

const safeHttpsUrl = z
  .string()
  .trim()
  .max(250)
  .refine(
    (v) => v === '' || /^https:\/\//i.test(v),
    'Informe uma URL segura começando com https://.',
  );

export const registerSchema = z.object({
  nome: z.string().trim().min(2, 'Nome precisa ter pelo menos 2 letras.').max(80),
  whatsapp: z.string().trim().min(8, 'Informe um WhatsApp válido.'),
  tipo: z.enum(['negocio', 'autonomo']),
  categoria: z.enum(CATEGORIES),
  pin: z.string().regex(/^\d{4}$/, 'O PIN deve ter exatamente 4 dígitos numéricos.'),
  descricao: z.string().trim().max(300).optional().default(''),
  bairro: z.string().trim().max(80).optional().default('Sideral/Coqueiro'),
  rua: z.string().trim().max(120).optional(),
  instagram: z.string().trim().max(100).optional(),
  dondoccaUrl: safeHttpsUrl.optional(),
  referralSlug: z.string().trim().max(100).optional(),
  consentimentoLGPD: z.literal(true, {
    errorMap: () => ({ message: 'Você precisa aceitar os termos de privacidade (LGPD).' }),
  }),
});

export const loginSchema = z.object({
  whatsapp: z.string().trim().min(8, 'Informe seu WhatsApp.'),
  pin: z.string().regex(/^\d{4}$/, 'O PIN deve ter 4 dígitos.'),
});

export const createPostSchema = z.object({
  tipo: z.enum(POST_TYPES),
  titulo: z.string().trim().min(3, 'Título muito curto.').max(60, 'Título de até 60 caracteres.'),
  descricao: z
    .string()
    .trim()
    .min(5, 'Conte um pouco mais sobre o anúncio.')
    .max(500, 'Descrição de até 500 caracteres.'),
  categoria: z.enum(CATEGORIES),
  preco: z.coerce.number().nonnegative().optional(),
  precoTipo: z.enum(PRICE_TYPES).default('a-combinar'),
  fotos: z.array(safeHttpUrl).max(4, 'Máximo de 4 fotos.').optional().default([]),
  entregaBairro: z.boolean().optional().default(false),
  retiradaRapida: z.boolean().optional().default(false),
  atendeDomicilio: z.boolean().optional().default(false),
  isFlashOffer: z.boolean().optional().default(false),
});

export const updatePostSchema = z.object({
  tipo: z.enum(POST_TYPES).optional(),
  titulo: z.string().trim().min(3).max(60).optional(),
  descricao: z.string().trim().min(5).max(500).optional(),
  categoria: z.enum(CATEGORIES).optional(),
  preco: z.coerce.number().nonnegative().nullable().optional(),
  precoTipo: z.enum(PRICE_TYPES).optional(),
  fotos: z.array(safeHttpUrl).max(4, 'Máximo de 4 fotos.').optional(),
  entregaBairro: z.boolean().optional(),
  retiradaRapida: z.boolean().optional(),
  atendeDomicilio: z.boolean().optional(),
  isFlashOffer: z.boolean().optional(),
  status: z.enum(['ativo', 'pausado']).optional(),
  renovar: z.boolean().optional(),
});

export const reportSchema = z.object({
  motivo: z.enum(REPORT_REASONS),
  detalhe: z.string().trim().max(300).optional(),
});

export const reviewSchema = z.object({
  nota: z.coerce.number().int().min(1).max(5),
  comentario: z.string().trim().max(200).optional(),
});

export const updateMeSchema = z.object({
  nome: z.string().trim().min(2).max(80).optional(),
  tipo: z.enum(['negocio', 'autonomo']).optional(),
  categoria: z.enum(CATEGORIES).optional(),
  descricao: z.string().trim().max(300).optional(),
  bairro: z.string().trim().max(80).optional(),
  rua: z.string().trim().max(120).optional(),
  instagram: z.string().trim().max(100).optional(),
  dondoccaUrl: safeHttpsUrl.optional(),
  logoUrl: safeHttpsUrl.optional(),
  horarioAbre: z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$|^$/, 'Formato HH:MM inválido.').optional(),
  horarioFecha: z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$|^$/, 'Formato HH:MM inválido.').optional(),
});
