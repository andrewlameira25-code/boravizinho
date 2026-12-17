import { createRequire } from 'node:module';
import { env } from '../config/env.js';

const require = createRequire(import.meta.url);
const webpush = require('web-push') as typeof import('web-push');
import { Post, type IPost } from '../models/Post.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { getBelemDateString } from '../utils/metrics.js';

export type PushWindow = 'manha' | 'almoco' | 'noite';

let vapidConfigured = false;

function ensureVapid(): boolean {
  if (vapidConfigured) return true;
  if (!env.vapidPublicKey || !env.vapidPrivateKey) {
    return false;
  }
  webpush.setVapidDetails(env.vapidSubject, env.vapidPublicKey, env.vapidPrivateKey);
  vapidConfigured = true;
  return true;
}

function getCurrentBelemWindow(): PushWindow {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Belem',
      hour: '2-digit',
      hour12: false,
    }).format(new Date()),
  );
  if (hour < 11) return 'manha';
  if (hour < 16) return 'almoco';
  return 'noite';
}

function formatPriceLabel(post: IPost): string {
  if (post.precoTipo === 'a-combinar' || post.preco === undefined) {
    return 'A combinar';
  }
  const formatted = post.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  return post.precoTipo === 'a-partir-de' ? `A partir de ${formatted}` : formatted;
}

function pickRandomPost(candidates: IPost[], lastPostId?: string): IPost | null {
  if (!candidates.length) return null;
  const filtered =
    lastPostId && candidates.length > 1
      ? candidates.filter((p) => String(p._id) !== lastPostId)
      : candidates;

  const pool = filtered.length > 0 ? filtered : candidates;
  const priorityPool = pool.filter((p) => p.isFeatured || p.tipo === 'oferta');
  const finalPool = priorityPool.length > 0 ? priorityPool : pool;

  const idx = Math.floor(Math.random() * finalPool.length);
  return finalPool[idx] ?? null;
}

async function sendSinglePush(
  sub: { _id: unknown; endpoint: string; keys: { p256dh: string; auth: string } },
  payload: { title: string; body: string; url: string; icon?: string },
): Promise<'sent' | 'expired' | 'failed'> {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: sub.keys },
      JSON.stringify(payload),
    );
    return 'sent';
  } catch (err: unknown) {
    const statusCode = (err as { statusCode?: number })?.statusCode;
    if (statusCode === 404 || statusCode === 410) {
      await PushSubscription.deleteOne({ _id: sub._id }).catch(() => {});
      return 'expired';
    }
    return 'failed';
  }
}

export async function runWindowDraw(
  explicitWindow?: PushWindow,
): Promise<{ windowKey: string; sent: number; skipped: number; removed: number }> {
  if (!ensureVapid()) {
    throw new Error('Chaves VAPID não configuradas na API.');
  }

  const win = explicitWindow ?? getCurrentBelemWindow();
  const windowKey = `${getBelemDateString()}:${win}`;
  const now = new Date();

  const [subs, activePosts] = await Promise.all([
    PushSubscription.find({ lastWindowKey: { $ne: windowKey } }).lean(),
    Post.find({ status: 'ativo', expiraEm: { $gt: now } })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(200)
      .lean(),
  ]);

  let sent = 0;
  let skipped = 0;
  let removed = 0;

  // Envia em lotes de 20 para não sobrecarregar memória no Render Free
  const chunkSize = 20;
  for (let i = 0; i < subs.length; i += chunkSize) {
    const chunk = subs.slice(i, i + chunkSize);
    await Promise.allSettled(
      chunk.map(async (sub) => {
        const matchingPosts =
          sub.categorias.length > 0
            ? activePosts.filter((p) => sub.categorias.includes(p.categoria))
            : activePosts;

        const chosen = pickRandomPost(
          matchingPosts as unknown as IPost[],
          sub.lastPostId ? String(sub.lastPostId) : undefined,
        );

        if (!chosen) {
          skipped += 1;
          return;
        }

        const price = formatPriceLabel(chosen);
        const result = await sendSinglePush(sub, {
          title: chosen.isFeatured ? 'Destaque do Bora Vizinho' : 'Oferta no Sideral/Coqueiro',
          body: `${chosen.titulo} • ${price}`,
          url: `/p/${String(chosen._id)}`,
          icon: chosen.fotos?.[0],
        });

        if (result === 'sent') {
          sent += 1;
          await PushSubscription.updateOne(
            { _id: sub._id },
            { $set: { lastWindowKey: windowKey, lastPostId: chosen._id } },
          );
        } else if (result === 'expired') {
          removed += 1;
        } else {
          skipped += 1;
        }
      }),
    );
  }

  return { windowKey, sent, skipped, removed };
}

export async function sendBroadcastPush(
  title: string,
  body: string,
  url = '/',
): Promise<{ sent: number; removed: number }> {
  if (!ensureVapid()) {
    throw new Error('Chaves VAPID não configuradas na API.');
  }

  const subs = await PushSubscription.find().lean();
  let sent = 0;
  let removed = 0;

  const chunkSize = 20;
  for (let i = 0; i < subs.length; i += chunkSize) {
    const chunk = subs.slice(i, i + chunkSize);
    await Promise.allSettled(
      chunk.map(async (sub) => {
        const result = await sendSinglePush(sub, { title, body, url });
        if (result === 'sent') sent += 1;
        if (result === 'expired') removed += 1;
      }),
    );
  }

  return { sent, removed };
}
