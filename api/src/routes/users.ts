import { Router } from 'express';
import { User, type IUser } from '../models/User.js';
import { Post } from '../models/Post.js';
import { Avaliacao } from '../models/Avaliacao.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { requireAuth, type AuthRequest } from '../middlewares/auth.js';
import { saveSquareAvatarWebP, uploadMemory } from '../middlewares/upload.js';
import { reviewSchema, updateMeSchema } from '../schemas/index.js';
import { sendError } from '../utils/errors.js';

export const usersRouter = Router();

function serializeSafeUser(user: IUser) {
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
    horarioAbre: user.horarioAbre,
    horarioFecha: user.horarioFecha,
    plan: user.plan,
    referralCredits7d: user.referralCredits7d,
    notaMedia: user.notaMedia,
    totalAvaliacoes: user.totalAvaliacoes,
    createdAt: user.createdAt,
  };
}

usersRouter.get('/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({ user: serializeSafeUser(req.user!) });
});

usersRouter.get('/me/posts', requireAuth, async (req: AuthRequest, res) => {
  const posts = await Post.find({
    userId: req.user!._id,
    status: { $ne: 'removido' },
  })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ items: posts });
});

// Exportação LGPD (RF14)
usersRouter.get('/me/export', requireAuth, async (req: AuthRequest, res) => {
  const [posts, reviewsGiven, reviewsReceived] = await Promise.all([
    Post.find({ userId: req.user!._id }).lean(),
    Avaliacao.find({ autorId: req.user!._id }).lean(),
    Avaliacao.find({ alvoId: req.user!._id }).lean(),
  ]);

  const { pinHash: _ignored, ...safeUser } = req.user!.toObject();
  res.json({
    exportedAt: new Date().toISOString(),
    user: safeUser,
    posts,
    reviewsGiven,
    reviewsReceived,
  });
});

usersRouter.patch('/me', requireAuth, async (req: AuthRequest, res) => {
  const parsed = updateMeSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const user = req.user!;
  Object.assign(user, parsed.data);
  await user.save();

  res.json({ user: serializeSafeUser(user) });
});

usersRouter.post(
  '/me/avatar',
  requireAuth,
  uploadMemory.single('avatar'),
  async (req: AuthRequest, res) => {
    const file = req.file;
    if (!file) {
      sendError(res, 422, 'NO_FILE', 'Envie uma foto para o perfil.');
      return;
    }

    try {
      const logoUrl = await saveSquareAvatarWebP(file.buffer);
      const user = req.user!;
      user.logoUrl = logoUrl;
      await user.save();

      res.status(201).json({ logoUrl, user: serializeSafeUser(user) });
    } catch (err) {
      process.stderr.write(
        `[AVATAR_ERROR] userId=${String(req.user?._id ?? 'unknown')} err=${err instanceof Error ? err.message : String(err)}\n`,
      );
      sendError(
        res,
        422,
        'UNSUPPORTED_IMAGE',
        'Não foi possível processar a foto de perfil. Use JPG, PNG ou WebP.',
      );
    }
  },
);

usersRouter.post('/me/use-referral-credit', requireAuth, async (req: AuthRequest, res) => {
  const user = req.user!;
  if ((user.referralCredits7d ?? 0) < 1) {
    sendError(res, 400, 'NO_CREDITS', 'Você não possui créditos de destaque disponíveis.');
    return;
  }

  const postId = typeof req.body?.postId === 'string' ? req.body.postId : '';
  const post = await Post.findOne({ _id: postId, userId: user._id, status: 'ativo' });
  if (!post) {
    sendError(res, 404, 'NOT_FOUND', 'Selecione um anúncio ativo seu.');
    return;
  }

  const featuredUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  post.isFeatured = true;
  post.featuredUntil = featuredUntil;
  user.referralCredits7d -= 1;

  await Promise.all([post.save(), user.save()]);
  res.json({ post, referralCredits7d: user.referralCredits7d });
});

// Soft delete LGPD 30 dias (RF14)
usersRouter.delete('/me', requireAuth, async (req: AuthRequest, res) => {
  const user = req.user!;
  user.status = 'excluido';
  user.deletedAt = new Date();
  user.purgeAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await user.save();

  await Promise.all([
    Post.updateMany({ userId: user._id }, { $set: { status: 'pausado' } }),
    PushSubscription.deleteMany({ userId: user._id }),
  ]);
  res.json({ ok: true, message: 'Conta marcada para exclusão definitiva em 30 dias.' });
});

usersRouter.get('/:slug', async (req, res) => {
  const slug = req.params.slug;
  const user = await User.findOne({ slug, status: 'ativo' })
    .select('nome slug whatsapp tipo categoria descricao bairro rua logoUrl instagram dondoccaUrl horarioAbre horarioFecha notaMedia totalAvaliacoes createdAt')
    .lean();

  if (!user) {
    const renamed = await User.findOne({ previousSlugs: slug, status: 'ativo' }).select('slug').lean();
    if (renamed) {
      res.status(301).json({ redirectSlug: renamed.slug });
      return;
    }
    sendError(res, 404, 'NOT_FOUND', 'Perfil não encontrado.');
    return;
  }

  const [posts, reviews] = await Promise.all([
    Post.find({
      userId: user._id,
      status: 'ativo',
      expiraEm: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .lean(),
    Avaliacao.find({ alvoId: user._id })
      .populate('autorId', 'nome slug')
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
  ]);

  res.json({ user, posts, reviews });
});

usersRouter.post('/:slug/reviews', requireAuth, async (req: AuthRequest, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 422, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Dados inválidos.');
    return;
  }

  const target = await User.findOne({ slug: req.params.slug, status: 'ativo' });
  if (!target) {
    sendError(res, 404, 'NOT_FOUND', 'Perfil não encontrado.');
    return;
  }

  if (String(target._id) === String(req.user!._id)) {
    sendError(res, 403, 'SELF_REVIEW', 'Você não pode avaliar o próprio perfil.');
    return;
  }

  const exists = await Avaliacao.exists({ autorId: req.user!._id, alvoId: target._id });
  if (exists) {
    sendError(res, 409, 'REVIEW_EXISTS', 'Você já avaliou este vizinho.');
    return;
  }

  const review = await Avaliacao.create({
    autorId: req.user!._id,
    alvoId: target._id,
    nota: parsed.data.nota,
    comentario: parsed.data.comentario,
  });

  const stats = await Avaliacao.aggregate([
    { $match: { alvoId: target._id } },
    { $group: { _id: '$alvoId', media: { $avg: '$nota' }, total: { $sum: 1 } } },
  ]);

  target.notaMedia = Number((stats[0]?.media ?? parsed.data.nota).toFixed(1));
  target.totalAvaliacoes = stats[0]?.total ?? 1;
  await target.save();

  res.status(201).json({
    review,
    notaMedia: target.notaMedia,
    totalAvaliacoes: target.totalAvaliacoes,
  });
});
