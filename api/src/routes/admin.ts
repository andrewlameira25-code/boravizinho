import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../middlewares/auth.js';
import { publicWriteLimiter } from '../middlewares/rateLimit.js';
import { Denuncia } from '../models/Denuncia.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { Metric } from '../models/Metric.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { runWindowDraw, sendBroadcastPush, type PushWindow } from '../services/pushService.js';
import { sendError } from '../utils/errors.js';

export const adminRouter = Router();

adminRouter.use(publicWriteLimiter, requireAdmin);

adminRouter.get('/reports', async (_req, res) => {
  const reports = await Denuncia.find({ status: 'aberta' })
    .populate({
      path: 'postId',
      select: 'titulo status userId categoria createdAt',
      populate: { path: 'userId', select: 'nome slug whatsapp status' },
    })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ items: reports });
});

adminRouter.patch('/posts/:id', async (req, res) => {
  const schema = z.object({
    action: z.enum(['remover', 'restaurar']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', 'Ação inválida.');
    return;
  }

  const post = await Post.findById(req.params.id);
  if (!post) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  post.status = parsed.data.action === 'remover' ? 'removido' : 'ativo';
  await post.save();
  await Denuncia.updateMany({ postId: post._id }, { $set: { status: 'resolvida' } });

  res.json({ post });
});

adminRouter.patch('/users/:id', async (req, res) => {
  const schema = z.object({
    status: z.enum(['ativo', 'suspenso']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', 'Status inválido.');
    return;
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { status: parsed.data.status } },
    { new: true },
  ).select('-pinHash');

  if (!user) {
    sendError(res, 404, 'NOT_FOUND', 'Usuário não encontrado.');
    return;
  }

  res.json({ user });
});

adminRouter.get('/metrics', async (_req, res) => {
  const [metrics, pushSubscribers] = await Promise.all([
    Metric.find().sort({ dia: -1 }).limit(30).lean(),
    PushSubscription.countDocuments(),
  ]);
  res.json({ items: metrics, pushSubscribers });
});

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
  res.json(summary);
});
