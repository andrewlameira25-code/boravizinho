import bcrypt from 'bcryptjs';
import { Router, type Request } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { z } from 'zod';
import { env } from '../config/env.js';
import { CATEGORIES, POST_TYPES, PRICE_TYPES } from '../constants/categories.js';
import { requireAdmin } from '../middlewares/auth.js';
import { publicWriteLimiter } from '../middlewares/rateLimit.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { Avaliacao } from '../models/Avaliacao.js';
import { Denuncia } from '../models/Denuncia.js';
import { GuestSession } from '../models/GuestSession.js';
import { Metric } from '../models/Metric.js';
import { Post } from '../models/Post.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { User } from '../models/User.js';
import { runWindowDraw, sendBroadcastPush, type PushWindow } from '../services/pushService.js';
import { sendError } from '../utils/errors.js';
import { getClientIp, hashIp } from '../utils/hash.js';
import { normalizeWhatsApp } from '../utils/whatsapp.js';

export const adminRouter = Router();

adminRouter.use(publicWriteLimiter, requireAdmin);

async function logAudit(
  req: Request,
  action: string,
  targetType: 'user' | 'post' | 'review' | 'push' | 'report',
  summary: string,
  targetId?: string,
) {
  await AdminAuditLog.create({
    action,
    targetType,
    targetId,
    summary: summary.slice(0, 300),
    ipHash: hashIp(getClientIp(req)),
  }).catch(() => {});
}

// 1. Dashboard Overview & KPIs
adminRouter.get('/overview', async (_req, res) => {
  const [
    usersActive,
    usersSuspended,
    usersDeleted,
    usersPlus,
    postsActive,
    postsPaused,
    postsReview,
    postsRemoved,
    postsFeatured,
    postAgg,
    pushSubscribers,
    guestTotal,
    guestConverted,
    guestCats,
    topPosts,
    topUsers,
    metrics,
  ] = await Promise.all([
    User.countDocuments({ status: 'ativo' }),
    User.countDocuments({ status: 'suspenso' }),
    User.countDocuments({ status: 'excluido' }),
    User.countDocuments({ status: 'ativo', plan: 'plus' }),
    Post.countDocuments({ status: 'ativo' }),
    Post.countDocuments({ status: 'pausado' }),
    Post.countDocuments({ status: 'em-analise' }),
    Post.countDocuments({ status: 'removido' }),
    Post.countDocuments({ status: 'ativo', isFeatured: true }),
    Post.aggregate([
      { $group: { _id: null, views: { $sum: '$views' }, clicks: { $sum: '$clicksWhatsApp' } } },
    ]),
    PushSubscription.countDocuments(),
    GuestSession.countDocuments(),
    GuestSession.countDocuments({ convertedUserId: { $exists: true, $ne: null } }),
    GuestSession.aggregate([
      { $unwind: '$categoriasInteresse' },
      { $group: { _id: '$categoriasInteresse', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Post.find({ status: { $ne: 'removido' } })
      .populate('userId', 'nome slug')
      .sort({ clicksWhatsApp: -1, views: -1 })
      .limit(10)
      .lean(),
    User.find({ status: 'ativo' })
      .select('nome slug whatsapp categoria notaMedia totalAvaliacoes plan')
      .sort({ notaMedia: -1, totalAvaliacoes: -1 })
      .limit(10)
      .lean(),
    Metric.find().sort({ dia: -1 }).limit(30).lean(),
  ]);

  const totalViews = postAgg[0]?.views ?? 0;
  const totalClicks = postAgg[0]?.clicks ?? 0;

  res.json({
    kpis: {
      users: { active: usersActive, suspended: usersSuspended, deleted: usersDeleted, plus: usersPlus },
      posts: {
        active: postsActive,
        paused: postsPaused,
        inReview: postsReview,
        removed: postsRemoved,
        featured: postsFeatured,
      },
      engagement: {
        totalViews,
        totalClicks,
        conversionRate: totalViews > 0 ? Number(((totalClicks / totalViews) * 100).toFixed(1)) : 0,
      },
      audience: {
        pushSubscribers,
        guestTotal,
        guestConverted,
        topGuestCategories: guestCats,
      },
    },
    topPosts,
    topUsers,
    metrics,
  });
});

adminRouter.get('/metrics', async (_req, res) => {
  const [metrics, pushSubscribers] = await Promise.all([
    Metric.find().sort({ dia: -1 }).limit(30).lean(),
    PushSubscription.countDocuments(),
  ]);
  res.json({ items: metrics, pushSubscribers });
});

adminRouter.get('/metrics/export', async (_req, res) => {
  const metrics = await Metric.find().sort({ dia: -1 }).limit(90).lean();
  const lines = ['dia,cadastros,postsCriados,views,clicks'];
  for (const m of metrics) {
    lines.push(`${m.dia},${m.cadastros},${m.postsCriados},${m.views},${m.clicks}`);
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="boravizinho-metricas.csv"');
  res.send(lines.join('\n'));
});

// 2. Gestão de Usuários
adminRouter.get('/users', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const plan = typeof req.query.plan === 'string' ? req.query.plan : '';
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const limit = 25;

  const filter: Record<string, unknown> = {};
  if (status && ['ativo', 'suspenso', 'excluido'].includes(status)) filter.status = status;
  if (plan && ['free', 'plus'].includes(plan)) filter.plan = plan;
  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { nome: { $regex: escaped, $options: 'i' } },
      { whatsapp: { $regex: escaped, $options: 'i' } },
      { slug: { $regex: escaped, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select('-pinHash')
      .populate('referredBy', 'nome slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  res.json({ items, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) });
});

adminRouter.patch('/users/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Usuário não encontrado.');
    return;
  }

  const schema = z.object({
    nome: z.string().trim().min(2).max(80).optional(),
    whatsapp: z.string().trim().min(8).optional(),
    tipo: z.enum(['negocio', 'autonomo']).optional(),
    categoria: z.enum(CATEGORIES).optional(),
    descricao: z.string().trim().max(300).optional(),
    bairro: z.string().trim().max(80).optional(),
    rua: z.string().trim().max(120).optional(),
    instagram: z.string().trim().max(100).optional(),
    dondoccaUrl: z.string().trim().max(250).optional(),
    horarioAbre: z.string().trim().max(5).optional(),
    horarioFecha: z.string().trim().max(5).optional(),
    status: z.enum(['ativo', 'suspenso', 'excluido']).optional(),
    plan: z.enum(['free', 'plus']).optional(),
    referralCredits7d: z.coerce.number().int().min(0).max(100).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.whatsapp) {
    const normalized = normalizeWhatsApp(parsed.data.whatsapp);
    if (!normalized) {
      sendError(res, 422, 'INVALID_WHATSAPP', 'WhatsApp inválido.');
      return;
    }
    updateData.whatsapp = normalized;
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true },
  ).select('-pinHash');

  if (!user) {
    sendError(res, 404, 'NOT_FOUND', 'Usuário não encontrado.');
    return;
  }

  if (parsed.data.status === 'suspenso') {
    await Post.updateMany({ userId: user._id, status: 'ativo' }, { $set: { status: 'pausado' } });
  }

  await logAudit(
    req,
    'UPDATE_USER',
    'user',
    `Atualizou usuário ${user.nome} (${Object.keys(parsed.data).join(', ')})`,
    String(user._id),
  );

  res.json({ user });
});

adminRouter.post('/users/:id/reset-pin', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Usuário não encontrado.');
    return;
  }
  const schema = z.object({
    pin: z.string().regex(/^\d{4}$/, 'PIN deve ter 4 dígitos numéricos.'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'PIN inválido.');
    return;
  }

  const pinHash = await bcrypt.hash(parsed.data.pin, 10);
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { pinHash, loginAttempts: 0 }, $unset: { lockUntil: 1 } },
    { new: true },
  ).select('-pinHash');

  if (!user) {
    sendError(res, 404, 'NOT_FOUND', 'Usuário não encontrado.');
    return;
  }

  await logAudit(req, 'RESET_PIN', 'user', `Resetou PIN de ${user.nome}`, String(user._id));
  res.json({ ok: true, user });
});

adminRouter.post('/users/:id/impersonate', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Usuário não encontrado.');
    return;
  }
  const user = await User.findById(req.params.id).select('-pinHash');
  if (!user || user.status === 'excluido') {
    sendError(res, 404, 'NOT_FOUND', 'Usuário indisponível.');
    return;
  }

  const token = jwt.sign({ sub: String(user._id), impersonatedByAdmin: true }, env.jwtSecret, {
    expiresIn: '1h',
  });
  await logAudit(req, 'IMPERSONATE_USER', 'user', `Acessou painel de ${user.nome}`, String(user._id));
  res.json({ token, user });
});

// 3. Gestão Total de Anúncios
adminRouter.get('/posts', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const categoria = typeof req.query.categoria === 'string' ? req.query.categoria : '';
  const featured = req.query.featured === 'true';
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const limit = 25;

  const filter: Record<string, unknown> = {};
  if (status && ['ativo', 'pausado', 'em-analise', 'removido', 'expirado'].includes(status)) {
    filter.status = status;
  }
  if (categoria && (CATEGORIES as readonly string[]).includes(categoria)) {
    filter.categoria = categoria;
  }
  if (featured) filter.isFeatured = true;
  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { titulo: { $regex: escaped, $options: 'i' } },
      { descricao: { $regex: escaped, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    Post.find(filter)
      .populate('userId', 'nome slug whatsapp status')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Post.countDocuments(filter),
  ]);

  res.json({ items, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) });
});

adminRouter.post('/posts', async (req, res) => {
  const schema = z.object({
    userId: z.string().min(1),
    tipo: z.enum(POST_TYPES).default('produto'),
    titulo: z.string().trim().min(3).max(60),
    descricao: z.string().trim().min(5).max(500),
    categoria: z.enum(CATEGORIES),
    preco: z.coerce.number().nonnegative().optional(),
    precoTipo: z.enum(PRICE_TYPES).default('a-combinar'),
    fotos: z.array(z.string().url()).max(4).optional().default([]),
    entregaBairro: z.boolean().optional().default(false),
    retiradaRapida: z.boolean().optional().default(false),
    isFlashOffer: z.boolean().optional().default(false),
    featureDays: z.coerce.number().int().min(0).max(90).optional().default(0),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const seller = await User.findById(parsed.data.userId);
  if (!seller) {
    sendError(res, 404, 'NOT_FOUND', 'Vendedor não encontrado.');
    return;
  }

  const isFeatured = parsed.data.featureDays > 0;
  const featuredUntil = isFeatured
    ? new Date(Date.now() + parsed.data.featureDays * 24 * 60 * 60 * 1000)
    : undefined;

  const post = await Post.create({
    userId: seller._id,
    tipo: parsed.data.tipo,
    titulo: parsed.data.titulo,
    descricao: parsed.data.descricao,
    categoria: parsed.data.categoria,
    preco: parsed.data.preco,
    precoTipo: parsed.data.precoTipo,
    fotos: parsed.data.fotos,
    entregaBairro: parsed.data.entregaBairro,
    retiradaRapida: parsed.data.retiradaRapida,
    isFlashOffer: parsed.data.isFlashOffer,
    isFeatured,
    featuredUntil,
    status: 'ativo',
    expiraEm: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  await logAudit(
    req,
    'CONCIERGE_CREATE_POST',
    'post',
    `Criou anúncio "${post.titulo}" para ${seller.nome}`,
    String(post._id),
  );
  res.status(201).json({ post });
});

adminRouter.patch('/posts/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const schema = z.object({
    action: z.enum(['remover', 'restaurar']).optional(),
    titulo: z.string().trim().min(3).max(60).optional(),
    descricao: z.string().trim().min(5).max(500).optional(),
    categoria: z.enum(CATEGORIES).optional(),
    tipo: z.enum(POST_TYPES).optional(),
    preco: z.coerce.number().nonnegative().nullable().optional(),
    precoTipo: z.enum(PRICE_TYPES).optional(),
    fotos: z.array(z.string().url()).max(4).optional(),
    entregaBairro: z.boolean().optional(),
    retiradaRapida: z.boolean().optional(),
    isFlashOffer: z.boolean().optional(),
    status: z.enum(['ativo', 'pausado', 'em-analise', 'removido', 'expirado']).optional(),
    isFeatured: z.boolean().optional(),
    featureDays: z.coerce.number().int().min(1).max(90).optional(),
    renovar: z.boolean().optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const post = await Post.findById(req.params.id);
  if (!post) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  if (parsed.data.action === 'remover') post.status = 'removido';
  if (parsed.data.action === 'restaurar') {
    post.status = 'ativo';
    post.denunciasCount = 0;
  }
  if (parsed.data.titulo !== undefined) post.titulo = parsed.data.titulo;
  if (parsed.data.descricao !== undefined) post.descricao = parsed.data.descricao;
  if (parsed.data.categoria !== undefined) post.categoria = parsed.data.categoria;
  if (parsed.data.tipo !== undefined) post.tipo = parsed.data.tipo;
  if (parsed.data.preco !== undefined) post.preco = parsed.data.preco ?? undefined;
  if (parsed.data.precoTipo !== undefined) post.precoTipo = parsed.data.precoTipo;
  if (parsed.data.fotos !== undefined) post.fotos = parsed.data.fotos;
  if (parsed.data.entregaBairro !== undefined) post.entregaBairro = parsed.data.entregaBairro;
  if (parsed.data.retiradaRapida !== undefined) post.retiradaRapida = parsed.data.retiradaRapida;
  if (parsed.data.isFlashOffer !== undefined) post.isFlashOffer = parsed.data.isFlashOffer;
  if (parsed.data.status !== undefined) post.status = parsed.data.status;

  if (parsed.data.featureDays !== undefined) {
    post.isFeatured = true;
    post.featuredUntil = new Date(Date.now() + parsed.data.featureDays * 24 * 60 * 60 * 1000);
  } else if (parsed.data.isFeatured !== undefined) {
    post.isFeatured = parsed.data.isFeatured;
    if (!parsed.data.isFeatured) post.featuredUntil = undefined;
  }

  if (parsed.data.renovar) {
    post.status = 'ativo';
    post.expiraEm = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    post.renovadoEm = new Date();
  }

  await post.save();

  if (parsed.data.action) {
    await Denuncia.updateMany({ postId: post._id }, { $set: { status: 'resolvida' } });
  }

  await logAudit(
    req,
    'UPDATE_POST',
    'post',
    `Editou anúncio "${post.titulo}" (status=${post.status}, featured=${String(post.isFeatured)})`,
    String(post._id),
  );

  res.json({ post });
});

adminRouter.delete('/posts/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }
  await Denuncia.deleteMany({ postId: post._id });
  await logAudit(req, 'DELETE_POST', 'post', `Excluiu definitivamente "${post.titulo}"`, String(post._id));
  res.json({ ok: true });
});

// 4. Moderação: Denúncias e Avaliações
adminRouter.get('/reports', async (req, res) => {
  const status = req.query.status === 'resolvida' ? 'resolvida' : 'aberta';
  const reports = await Denuncia.find({ status })
    .populate({
      path: 'postId',
      select: 'titulo status userId categoria createdAt',
      populate: { path: 'userId', select: 'nome slug whatsapp status' },
    })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.json({ items: reports });
});

adminRouter.get('/reviews', async (_req, res) => {
  const reviews = await Avaliacao.find()
    .populate('autorId', 'nome slug')
    .populate('alvoId', 'nome slug')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ items: reviews });
});

adminRouter.delete('/reviews/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Avaliação não encontrada.');
    return;
  }
  const review = await Avaliacao.findByIdAndDelete(req.params.id);
  if (!review) {
    sendError(res, 404, 'NOT_FOUND', 'Avaliação não encontrada.');
    return;
  }

  const stats = await Avaliacao.aggregate([
    { $match: { alvoId: review.alvoId } },
    { $group: { _id: '$alvoId', media: { $avg: '$nota' }, total: { $sum: 1 } } },
  ]);

  await User.updateOne(
    { _id: review.alvoId },
    {
      $set: {
        notaMedia: stats[0] ? Number(stats[0].media.toFixed(1)) : 0,
        totalAvaliacoes: stats[0]?.total ?? 0,
      },
    },
  );

  await logAudit(req, 'DELETE_REVIEW', 'review', `Removeu avaliação ${String(review._id)}`, String(review._id));
  res.json({ ok: true });
});

// 5. Push & Auditoria
adminRouter.post('/push/run-window', async (req, res) => {
  const schema = z.object({
    window: z.enum(['manha', 'almoco', 'noite']).optional(),
  });
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', 'Janela inválida.');
    return;
  }
  const summary = await runWindowDraw(parsed.data.window as PushWindow | undefined);
  await logAudit(req, 'PUSH_WINDOW', 'push', `Disparou janela ${summary.windowKey} (${summary.sent} envios)`);
  res.json(summary);
});

adminRouter.post('/push/broadcast', async (req, res) => {
  const schema = z.object({
    title: z.string().trim().min(2).max(60),
    body: z.string().trim().min(5).max(160),
    url: z.string().trim().max(200).optional().default('/'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', 'Dados da notificação inválidos.');
    return;
  }
  const summary = await sendBroadcastPush(parsed.data.title, parsed.data.body, parsed.data.url);
  await logAudit(req, 'PUSH_BROADCAST', 'push', `Broadcast "${parsed.data.title}" (${summary.sent} envios)`);
  res.json(summary);
});

adminRouter.get('/logs', async (_req, res) => {
  const items = await AdminAuditLog.find().sort({ createdAt: -1 }).limit(50).lean();
  res.json({ items });
});
