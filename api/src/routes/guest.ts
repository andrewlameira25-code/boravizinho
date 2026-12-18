import { Router } from 'express';
import { z } from 'zod';
import { CATEGORIES } from '../constants/categories.js';
import { GuestSession } from '../models/GuestSession.js';
import { Post } from '../models/Post.js';
import { getClientIp, hashIp } from '../utils/hash.js';
import { sendError } from '../utils/errors.js';

export const guestRouter = Router();

const heartbeatSchema = z.object({
  guestId: z.string().trim().min(8).max(80),
  categoria: z.enum(CATEGORIES).optional(),
});

guestRouter.post('/heartbeat', async (req, res) => {
  const parsed = heartbeatSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', 'Dados inválidos.');
    return;
  }

  const ipHash = hashIp(getClientIp(req));
  const update: Record<string, unknown> = {
    $set: { ipHash, lastSeenAt: new Date() },
  };
  if (parsed.data.categoria) {
    update.$addToSet = { categoriasInteresse: parsed.data.categoria };
  }

  await GuestSession.updateOne({ guestId: parsed.data.guestId }, update, { upsert: true });
  res.json({ ok: true });
});

guestRouter.get('/highlight', async (_req, res) => {
  const now = new Date();
  const posts = await Post.find({ status: 'ativo', expiraEm: { $gt: now } })
    .select('titulo preco precoTipo categoria tipo isFeatured fotos')
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(10)
    .lean();

  if (!posts.length) {
    res.json({ item: null });
    return;
  }

  const priority = posts.filter((p) => p.isFeatured || p.tipo === 'oferta');
  const pool = priority.length > 0 ? priority : posts;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  res.json({ item: chosen });
});
