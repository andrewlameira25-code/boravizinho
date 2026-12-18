import { Router } from 'express';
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

export const postsRouter = Router();

// Cache simples em memória para rate-limit de views por IP+post/dia (RF08)
const viewCache = new Map<string, string>();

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

  if (ate25) {
    filter.preco = { $lte: 25 };
    filter.precoTipo = { $ne: 'a-combinar' };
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

  const [posts, total, totalNegocios] = await Promise.all([
    Post.find(filter)
      .populate(
        'userId',
        'nome slug bairro whatsapp logoUrl notaMedia totalAvaliacoes status horarioAbre horarioFecha',
      )
      .sort({ isFeatured: -1, createdAt: -1 })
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

  const seller = post.userId as unknown as { status?: string };
  if (seller?.status && seller.status !== 'ativo') {
    sendError(res, 404, 'NOT_FOUND', 'Anúncio indisponível.');
    return;
  }

  res.json({ post });
});

postsRouter.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const user = req.user!;
  if (parsed.data.isFlashOffer) {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const usedThisMonth = await Post.countDocuments({
      userId: user._id,
      isFlashOffer: true,
      createdAt: { $gte: startOfMonth },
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

  if (parsed.data.titulo !== undefined) post.titulo = parsed.data.titulo;
  if (parsed.data.descricao !== undefined) post.descricao = parsed.data.descricao;
  if (parsed.data.categoria !== undefined) post.categoria = parsed.data.categoria;
  if (parsed.data.preco !== undefined) post.preco = parsed.data.preco ?? undefined;
  if (parsed.data.precoTipo !== undefined) post.precoTipo = parsed.data.precoTipo;
  if (parsed.data.fotos !== undefined) post.fotos = parsed.data.fotos;
  if (parsed.data.entregaBairro !== undefined) post.entregaBairro = parsed.data.entregaBairro;
  if (parsed.data.retiradaRapida !== undefined) post.retiradaRapida = parsed.data.retiradaRapida;
  if (parsed.data.status !== undefined) post.status = parsed.data.status;

  if (parsed.data.renovar) {
    post.status = 'ativo';
    post.expiraEm = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    post.renovadoEm = new Date();
  }

  await post.save();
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

  res.status(201).json({ ok: true, status: post.status });
});
