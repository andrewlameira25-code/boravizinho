import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User, type IUser } from '../models/User.js';
import { sendError } from '../utils/errors.js';

export interface AuthRequest extends Request {
  user?: IUser;
}

export function signUserToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: '7d' });
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    sendError(res, 401, 'UNAUTHORIZED', 'Entre na sua conta para continuar.');
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.jwtSecret) as { sub: string };
    const user = await User.findById(payload.sub);
    if (!user || user.status === 'excluido') {
      sendError(res, 401, 'UNAUTHORIZED', 'Sessão inválida. Entre novamente.');
      return;
    }
    if (user.status === 'suspenso') {
      sendError(res, 403, 'USER_SUSPENDED', 'Sua conta está suspensa pela moderação.');
      return;
    }
    req.user = user;
    next();
  } catch {
    sendError(res, 401, 'INVALID_TOKEN', 'Sua sessão expirou. Entre novamente.');
  }
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const raw = req.headers['x-admin-token'] || req.headers.authorization?.replace(/^Bearer\s+/i, '');
  const token = typeof raw === 'string' ? raw : '';
  if (!token || !safeEqual(token, env.adminToken)) {
    sendError(res, 403, 'ADMIN_FORBIDDEN', 'Acesso restrito à moderação.');
    return;
  }
  next();
}
