import crypto from 'node:crypto';
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { CATEGORIES } from '../constants/categories.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { publicWriteLimiter } from '../middlewares/rateLimit.js';
import { runWindowDraw, type PushWindow } from '../services/pushService.js';
import { sendError } from '../utils/errors.js';

export const pushRouter = Router();

const subscribeSchema = z.object({
  endpoint: z.string().url().max(600),
  keys: z.object({
    p256dh: z.string().min(10).max(300),
    auth: z.string().min(5).max(150),
  }),
  categorias: z.array(z.enum(CATEGORIES)).max(8).optional().default([]),
});

function extractOptionalUserId(authHeader?: string): string | undefined {
  if (!authHeader?.startsWith('Bearer ')) return undefined;
  try {
    const payload = jwt.verify(authHeader.slice(7), env.jwtSecret) as { sub: string };
    return payload.sub;
  } catch {
    return undefined;
  }
}

pushRouter.post('/subscribe', publicWriteLimiter, async (req, res) => {
  const parsed = subscribeSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', 'Inscrição de notificação inválida.');
    return;
  }

  const userId = extractOptionalUserId(req.headers.authorization);
  const userAgent = typeof req.headers['user-agent'] === 'string'
    ? req.headers['user-agent'].slice(0, 250)
    : undefined;

  await PushSubscription.updateOne(
    { endpoint: parsed.data.endpoint },
    {
      $set: {
        keys: parsed.data.keys,
        categorias: parsed.data.categorias,
        userAgent,
        ...(userId ? { userId } : {}),
      },
    },
    { upsert: true },
  );

  res.status(201).json({ ok: true });
});

pushRouter.delete('/unsubscribe', publicWriteLimiter, async (req, res) => {
  const schema = z.object({ endpoint: z.string().url().max(600) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', 'Endpoint inválido.');
    return;
  }

  await PushSubscription.deleteOne({ endpoint: parsed.data.endpoint });
  res.json({ ok: true });
});

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

pushRouter.post('/run-window', async (req, res) => {
  const raw = req.headers['x-cron-secret'] || req.headers['x-admin-token'] || req.headers.authorization?.replace(/^Bearer\s+/i, '');
  const token = typeof raw === 'string' ? raw : '';

  if (!token || (!safeEqual(token, env.cronSecret) && !safeEqual(token, env.adminToken))) {
    sendError(res, 403, 'FORBIDDEN', 'Token de agendamento inválido.');
    return;
  }

  const win = typeof req.query.window === 'string' ? req.query.window : undefined;
  const validWin = win === 'manha' || win === 'almoco' || win === 'noite' ? (win as PushWindow) : undefined;

  const summary = await runWindowDraw(validWin);
  res.json(summary);
});
