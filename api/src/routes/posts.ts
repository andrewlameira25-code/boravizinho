import { Router, type Response } from 'express';
import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { Denuncia } from '../models/Denuncia.js';
import { CATEGORIES } from '../constants/categories.js';
import { createPostSchema, reportSchema, updatePostSchema } from '../schemas/index.js';
import { requireAuth, type AuthRequest } from '../middlewares/auth.js';
import { publicWriteLimiter } from '../middlewares/rateLimit.js';
import { saveCompressedWebP, uploadMemory } from '../middlewares/upload.js';
import { sendError } from '../utils/errors.js';
import { buildWhatsAppLink } from '../utils/whatsapp.js';
import { getClientIp, hashIp } from '../utils/hash.js';
import { getBelemDateString, incrementMetric } from '../utils/metrics.js';
import { notifyAdmin } from '../utils/notifyAdmin.js';

export const postsRouter = Router();

// Cache simples em memória para rate-limit de views por IP+post/dia (RF08)
const viewCache = new Map<string, string>();

// Canal SSE leve para atualização em tempo real do feed
const streamClients = new Set<Response>();
const MAX_STREAM_CLIENTS = 500;

function emitFeedUpdate(reason: string): void {
  const payload = `event: feed_updated\ndata: ${JSON.stringify({ reason, ts: Date.now() })}\n\n`;
  for (const client of streamClients) {
    try {
      client.write(payload);
    } catch {
      streamClients.delete(client);
    }
  }
}

function isSellerOpenNow(abre?: string, fecha?: string): boolean {
  if (!abre || !fecha) return false;
  const nowStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Belem',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  if (abre <= fecha) {
    return nowStr >= abre && nowStr <= fecha;
  }
  return nowStr >= abre || nowStr <= fecha;
}

postsRouter.get('/', async (req, res) => {
  const categoria = typeof req.query.categoria === 'string' ? req.query.categoria : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const ate25 = req.query.ate25 === 'true';
  const ofertas = req.query.ofertas === 'true';
  const aberto = req.query.aberto === 'true';
  const domicilio = req.query.domicilio === 'true';
  const entrega = req.query.entrega === 'true';
  const retirada = req.query.retirada === 'true';
  const minPreco = Number(req.query.minPreco);
  const maxPreco = Number(req.query.maxPreco);
  const sortParam = req.query.sort === 'menor-preco' ? 'menor-preco' : 'recentes';
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const limit = 20;

  const now = new Date();
  const filter: Record<string, unknown> = {
    status: 'ativo',
    expiraEm: { $gt: now },
  };

  if (categoria && (CATEGORIES as readonly string[]).includes(categoria)) {
    filter.categoria = categoria;
  }

  if (domicilio) filter.atendeDomicilio = true;
  if (entrega) filter.entregaBairro = true;
  if (retirada) filter.retiradaRapida = true;

  if (ate25) {
    filter.preco = { $lte: 25 };
    filter.precoTipo = { $ne: 'a-combinar' };
  } else if (!Number.isNaN(minPreco) || !Number.isNaN(maxPreco)) {
    const priceRange: Record<string, number> = {};
    if (!Number.isNaN(minPreco) && minPreco > 0) priceRange.$gte = minPreco;
    if (!Number.isNaN(maxPreco) && maxPreco > 0) priceRange.$lte = maxPreco;
    if (Object.keys(priceRange).length > 0) {
      filter.preco = priceRange;
      filter.precoTipo = { $ne: 'a-combinar' };
    }
  }

  if (ofertas) {
    filter.$and = [
      { $or: [{ tipo: 'oferta' }, { isFlashOffer: true }] },
    ];
  }

  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { titulo: { $regex: escaped, $options: 'i' } },
      { descricao: { $regex: escaped, $options: 'i' } },
    ];
  }

  const sortOrder: Record<string, 1 | -1> =
    sortParam === 'menor-preco'
      ? { preco: 1, createdAt: -1 }
      : { isFeatured: -1, createdAt: -1 };

  const [posts, total, totalNegocios] = await Promise.all([
    Post.find(filter)
      .populate(
        'userId',
        'nome slug bairro whatsapp logoUrl notaMedia totalAvaliacoes status horarioAbre horarioFecha',
      )
      .sort(sortOrder)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Post.countDocuments(filter),
    User.countDocuments({ status: 'ativo' }),
  ]);

  const activePosts = posts.filter((p) => {
    const seller = p.userId as unknown as {
      status?: string;
      horarioAbre?: string;
      horarioFecha?: string;
    };
    if (seller?.status !== 'ativo') return false;
    if (aberto && !isSellerOpenNow(seller.horarioAbre, seller.horarioFecha)) return false;
    return true;
  });

  res.json({
    items: activePosts,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    total,
    totalNegocios,
  });
});

postsRouter.get('/stream', (req, res) => {
  if (streamClients.size >= MAX_STREAM_CLIENTS) {
    res.status(503).end();
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`);
  streamClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      streamClients.delete(res);
    }
  }, 25_000);

  req.on('close', () => {
    clearInterval(heartbeat);
    streamClients.delete(res);
  });
});

postsRouter.post(
  '/upload',
  requireAuth,
  uploadMemory.array('fotos', 4),
  async (req: AuthRequest, res) => {
    const files = (req.files as Express.Multer.File[]) ?? [];
    if (!files.length) {
      sendError(res, 422, 'NO_FILES', 'Envie pelo menos 1 foto.');
      return;
    }

    try {
      const urls = await Promise.all(files.map((f) => saveCompressedWebP(f.buffer)));
      res.status(201).json({ urls });
    } catch (err) {
      process.stderr.write(
        `[UPLOAD_ERROR] userId=${String(req.user?._id ?? 'unknown')} err=${err instanceof Error ? err.message : String(err)}\n`,
      );
      sendError(
        res,
        422,
        'UNSUPPORTED_IMAGE',
        'Não foi possível processar a imagem. Use foto em JPG, PNG ou WebP.',
      );
    }
  },
);

postsRouter.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const post = await Post.findById(req.params.id)
    .populate('userId', 'nome slug bairro rua whatsapp instagram dondoccaUrl notaMedia totalAvaliacoes status tipo logoUrl')
    .lean();

  if (!post || post.status === 'removido') {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const seller = post.userId as unknown as { _id?: unknown; status?: string };
  if (seller?.status && seller.status !== 'ativo') {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio indisponível.');
    return;
  }

  const moreFromSeller = seller?._id
    ? await Post.find({
        userId: seller._id,
        _id: { $ne: post._id },
        status: 'ativo',
        expiraEm: { $gt: new Date() },
      })
        .select('titulo preco precoTipo fotos categoria createdAt')
        .sort({ createdAt: -1 })
        .limit(3)
        .lean()
    : [];

  res.json({ post, moreFromSeller });
});

postsRouter.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const user = req.user!;

  // Bloqueia anúncio duplicado do mesmo vendedor nas últimas 24h
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const escapedTitle = parsed.data.titulo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const duplicate = await Post.exists({
    userId: user._id,
    status: { $ne: 'removido' },
    createdAt: { $gte: since24h },
    titulo: { $regex: `^${escapedTitle}$`, $options: 'i' },
  });
  if (duplicate) {
    sendError(
      res,
      409,
      'DUPLICATE_POST',
      'Você já publicou um anúncio com esse título hoje. Edite o existente no seu Painel.',
    );
    return;
  }

  if (parsed.data.isFlashOffer) {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const usedThisMonth = await Post.countDocuments({
      userId: user._id,
      isFlashOffer: true,
      $or: [
        { flashOfferAt: { $gte: startOfMonth } },
        { flashOfferAt: { $exists: false }, createdAt: { $gte: startOfMonth } },
      ],
    });
    const limit = user.plan === 'plus' ? 5 : 1;
    if (usedThisMonth >= limit) {
      sendError(
        res,
        403,
        'FLASH_LIMIT_REACHED',
        user.plan === 'plus'
          ? 'Você atingiu o limite de 5 promoções relâmpago neste mês.'
          : 'Você já usou sua 1 promoção relâmpago grátis do mês. O plano Plus libera até 5 por mês.',
      );
      return;
    }
  }

  const post = await Post.create({
    ...parsed.data,
    flashOfferAt: parsed.data.isFlashOffer ? new Date() : undefined,
    userId: user._id,
    status: 'ativo',
    expiraEm: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  // Programa Indique um Vizinho: ao completar 3 anúncios ativos, libera 7 dias de destaque para quem indicou
  if (user.referredBy && !user.referralRewarded) {
    const activeCount = await Post.countDocuments({ userId: user._id, status: 'ativo' });
    if (activeCount >= 3) {
      user.referralRewarded = true;
      await Promise.all([
        user.save(),
        User.updateOne({ _id: user.referredBy }, { $inc: { referralCredits7d: 1 } }),
      ]).catch(() => {});
    }
  }

  await incrementMetric('postsCriados').catch(() => {});
  emitFeedUpdate('post_created');
  res.status(201).json({ post });
});

postsRouter.patch('/:id', requireAuth, async (req: AuthRequest, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const parsed = updatePostSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const post = await Post.findById(req.params.id);
  if (!post || post.status === 'removido') {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  if (String(post.userId) !== String(req.user!._id)) {
    sendError(res, 403, 'FORBIDDEN', 'Você só pode editar seus próprios anúncios.');
    return;
  }

  if (parsed.data.tipo !== undefined) post.tipo = parsed.data.tipo;
  if (parsed.data.titulo !== undefined) post.titulo = parsed.data.titulo;
  if (parsed.data.descricao !== undefined) post.descricao = parsed.data.descricao;
  if (parsed.data.categoria !== undefined) post.categoria = parsed.data.categoria;
  if (parsed.data.preco !== undefined) {
    if (
      typeof parsed.data.preco === 'number' &&
      typeof post.preco === 'number' &&
      parsed.data.preco < post.preco
    ) {
      post.priceDroppedAt = new Date();
    }
    post.preco = parsed.data.preco ?? undefined;
  }
  if (parsed.data.precoTipo !== undefined) post.precoTipo = parsed.data.precoTipo;
  if (parsed.data.fotos !== undefined) post.fotos = parsed.data.fotos;
  if (parsed.data.entregaBairro !== undefined) post.entregaBairro = parsed.data.entregaBairro;
  if (parsed.data.retiradaRapida !== undefined) post.retiradaRapida = parsed.data.retiradaRapida;
  if (parsed.data.atendeDomicilio !== undefined) post.atendeDomicilio = parsed.data.atendeDomicilio;
  if (parsed.data.isFlashOffer !== undefined) {
    if (parsed.data.isFlashOffer && !post.isFlashOffer) {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const alreadyCountedThisMonth = Boolean(post.flashOfferAt && post.flashOfferAt >= startOfMonth);
      if (!alreadyCountedThisMonth) {
        const usedThisMonth = await Post.countDocuments({
          userId: req.user!._id,
          isFlashOffer: true,
          _id: { $ne: post._id },
          $or: [
            { flashOfferAt: { $gte: startOfMonth } },
            { flashOfferAt: { $exists: false }, createdAt: { $gte: startOfMonth } },
          ],
        });
        const limit = req.user!.plan === 'plus' ? 5 : 1;
        if (usedThisMonth >= limit) {
          sendError(
            res,
            403,
            'FLASH_LIMIT_REACHED',
            req.user!.plan === 'plus'
              ? 'Você atingiu o limite de 5 promoções relâmpago neste mês.'
              : 'Você já usou sua 1 promoção relâmpago grátis do mês. O plano Plus libera até 5 por mês.',
          );
          return;
        }
        post.flashOfferAt = new Date();
      }
    }
    post.isFlashOffer = parsed.data.isFlashOffer;
  }
  if (parsed.data.status !== undefined) post.status = parsed.data.status;

  if (parsed.data.renovar) {
    post.status = 'ativo';
    post.expiraEm = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    post.renovadoEm = new Date();
  }

  await post.save();
  emitFeedUpdate('post_updated');
  res.json({ post });
});

postsRouter.delete('/:id', requireAuth, async (req: AuthRequest, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const post = await Post.findById(req.params.id);
  if (!post) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  if (String(post.userId) !== String(req.user!._id)) {
    sendError(res, 403, 'FORBIDDEN', 'Você só pode remover seus próprios anúncios.');
    return;
  }

  post.status = 'removido';
  await post.save();
  emitFeedUpdate('post_deleted');
  res.json({ ok: true });
});

postsRouter.post('/:id/view', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const day = getBelemDateString();
  const key = `${hashIp(getClientIp(req))}:${req.params.id}`;
  if (viewCache.get(key) === day) {
    res.json({ counted: false });
    return;
  }

  if (viewCache.size > 5000) {
    for (const [k, v] of viewCache.entries()) {
      if (v !== day) viewCache.delete(k);
    }
  }

  viewCache.set(key, day);
  await Post.updateOne({ _id: req.params.id }, { $inc: { views: 1 } });
  await incrementMetric('views').catch(() => {});
  res.json({ counted: true });
});

postsRouter.post('/:id/click', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const post = await Post.findById(req.params.id);
  if (!post || post.status !== 'ativo') {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio indisponível.');
    return;
  }

  const seller = await User.findById(post.userId);
  if (!seller || seller.status !== 'ativo') {
    sendError(res, 404, 'NOT_FOUND', 'Vendedor indisponível.');
    return;
  }

  await Post.updateOne({ _id: post._id }, { $inc: { clicksWhatsApp: 1 } });
  await incrementMetric('clicks').catch(() => {});

  const waLink = buildWhatsAppLink(seller.whatsapp, post.titulo, post.tipo);
  res.json({ waLink });
});

postsRouter.post('/:id/report', publicWriteLimiter, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const post = await Post.findById(req.params.id);
  if (!post || post.status === 'removido') {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio não encontrado.');
    return;
  }

  const ipHash = hashIp(getClientIp(req));
  const alreadyReported = await Denuncia.exists({ postId: post._id, ipHash });
  if (alreadyReported) {
    sendError(res, 409, 'ALREADY_REPORTED', 'Você já denunciou este anúncio.');
    return;
  }

  await Denuncia.create({
    postId: post._id,
    motivo: parsed.data.motivo,
    detalhe: parsed.data.detalhe,
    ipHash,
  });

  const openCount = await Denuncia.countDocuments({ postId: post._id, status: 'aberta' });
  post.denunciasCount = openCount;
  if (openCount >= 3 && post.status === 'ativo') {
    post.status = 'em-analise';
  }
  await post.save();

  void notifyAdmin(
    `🚨 Nova denúncia (${parsed.data.motivo}) no anúncio "${post.titulo}". Total abertas: ${openCount}.`,
  );

  res.status(201).json({ ok: true, status: post.status });
});
