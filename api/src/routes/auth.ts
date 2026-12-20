import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { GuestSession } from '../models/GuestSession.js';
import { loginSchema, registerSchema } from '../schemas/index.js';
import { normalizeWhatsApp } from '../utils/whatsapp.js';
import { toSlug } from '../utils/slug.js';
import { sendError } from '../utils/errors.js';
import { signUserToken } from '../middlewares/auth.js';
import { loginLimiter, publicWriteLimiter } from '../middlewares/rateLimit.js';
import { incrementMetric } from '../utils/metrics.js';
import { notifyAdmin } from '../utils/notifyAdmin.js';

export const authRouter = Router();

function serializeUser(user: InstanceType<typeof User>) {
  return {
    id: user._id,
    nome: user.nome,
    slug: user.slug,
    whatsapp: user.whatsapp,
    tipo: user.tipo,
    categoria: user.categoria,
    descricao: user.descricao,
    bairro: user.bairro,
    rua: user.rua,
    logoUrl: user.logoUrl,
    instagram: user.instagram,
    dondoccaUrl: user.dondoccaUrl,
    status: user.status,
    notaMedia: user.notaMedia,
    totalAvaliacoes: user.totalAvaliacoes,
    createdAt: user.createdAt,
  };
}

authRouter.post('/register', publicWriteLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const whatsapp = normalizeWhatsApp(parsed.data.whatsapp);
  if (!whatsapp) {
    sendError(res, 422, 'INVALID_WHATSAPP', 'Número de WhatsApp inválido. Use DDD + número.');
    return;
  }

  const existing = await User.findOne({ whatsapp });
  if (existing && existing.status !== 'excluido') {
    sendError(res, 409, 'WHATSAPP_EXISTS', 'Esse número já tem conta. Entra lá.');
    return;
  }

  const baseSlug = toSlug(parsed.data.nome);
  let slug = baseSlug;
  let suffix = 2;
  while (await User.exists({ $or: [{ slug }, { previousSlugs: slug }] })) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const pinHash = await bcrypt.hash(parsed.data.pin, 10);

  let referredBy = undefined;
  if (parsed.data.referralSlug) {
    const referrer = await User.findOne({ slug: parsed.data.referralSlug, status: 'ativo' }).select('_id');
    if (referrer) referredBy = referrer._id;
  }

  const user = await User.create({
    nome: parsed.data.nome,
    slug,
    whatsapp,
    pinHash,
    tipo: parsed.data.tipo,
    categoria: parsed.data.categoria,
    descricao: parsed.data.descricao,
    bairro: parsed.data.bairro || 'Sideral/Coqueiro',
    rua: parsed.data.rua,
    instagram: parsed.data.instagram,
    dondoccaUrl: parsed.data.dondoccaUrl,
    referredBy,
    consentimentoLGPD: {
      aceito: true,
      em: new Date(),
    },
  });

  await incrementMetric('cadastros').catch(() => {});
  void notifyAdmin(`🏪 Novo comércio cadastrado no Bora Vizinho: ${user.nome} (${user.categoria}).`);

  const guestId = typeof req.body?.guestId === 'string' ? req.body.guestId.trim().slice(0, 80) : '';
  if (guestId) {
    await GuestSession.updateOne(
      { guestId },
      { $set: { convertedUserId: user._id, lastSeenAt: new Date() } },
    ).catch(() => {});
  }

  const token = signUserToken(String(user._id));
  res.status(201).json({ token, user: serializeUser(user) });
});

authRouter.post('/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const whatsapp = normalizeWhatsApp(parsed.data.whatsapp);
  if (!whatsapp) {
    sendError(res, 422, 'INVALID_WHATSAPP', 'Número de WhatsApp inválido.');
    return;
  }

  const user = await User.findOne({ whatsapp });
  if (!user || user.status === 'excluido') {
    sendError(res, 401, 'INVALID_CREDENTIALS', 'WhatsApp ou PIN incorretos.');
    return;
  }

  if (user.status === 'suspenso') {
    sendError(res, 403, 'USER_SUSPENDED', 'Conta suspensa pela moderação.');
    return;
  }

  if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
    const mins = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
    sendError(
      res,
      429,
      'ACCOUNT_LOCKED',
      `Muitas tentativas erradas. Tente novamente em ${mins} min.`,
    );
    return;
  }

  const validPin = await bcrypt.compare(parsed.data.pin, user.pinHash);
  if (!validPin) {
    user.loginAttempts += 1;
    if (user.loginAttempts >= 5) {
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      user.loginAttempts = 0;
    }
    await user.save();
    sendError(res, 401, 'INVALID_CREDENTIALS', 'WhatsApp ou PIN incorretos.');
    return;
  }

  user.loginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();

  const token = signUserToken(String(user._id));
  res.json({ token, user: serializeUser(user) });
});
