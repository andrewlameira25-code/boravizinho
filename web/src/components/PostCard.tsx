import Link from 'next/link';
import { Home, Share2, Sparkles, TrendingDown, Truck, Zap } from 'lucide-react';
import {
  buildShareWhatsAppUrl,
  formatBelemDate,
  formatPrice,
  type PostItem,
  type UserSummary,
} from '@/lib/api';
import { getCategoryMeta } from '@/lib/categories';
import { SafeImage } from './ui/SafeImage';

interface PostCardProps {
  post: PostItem;
}

export function PostCard({ post }: PostCardProps) {
  const cat = getCategoryMeta(post.categoria);
  const seller = typeof post.userId === 'object' ? (post.userId as UserSummary) : null;
  const cover = post.fotos?.[0];
  const isOffer = post.tipo === 'oferta' || post.isFlashOffer;
  const isPriceDropped = Boolean(
    post.priceDroppedAt && Date.now() - new Date(post.priceDroppedAt).getTime() <= 72 * 60 * 60 * 1000,
  );
  const fastResponder = Boolean(seller && seller.notaMedia >= 4.5 && seller.totalAvaliacoes >= 2);

  return (
    <article className="bg-white rounded-card shadow-card border border-gray-100 overflow-hidden flex flex-col hover:border-brand-green/50 transition-colors">
      <Link href={`/p/${post._id}`} className="group flex flex-col flex-1">
        <div className="relative aspect-[4/3] bg-surface overflow-hidden">
          <SafeImage
            src={cover}
            alt={post.titulo}
            fallbackLabel={cat.label}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />

          {isOffer && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-badge bg-brand-yellow text-ink text-[10px] sm:text-xs font-bold inline-flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              Oferta de hoje no bairro
            </span>
          )}

          {isPriceDropped && (
            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-badge bg-brand-green text-white text-[10px] font-bold inline-flex items-center gap-1 shadow-sm">
              <TrendingDown className="w-3 h-3 shrink-0" aria-hidden="true" />
              Baixou!
            </span>
          )}
        </div>

        <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 gap-1.5 sm:gap-2 min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <span className={`px-2 sm:px-2.5 py-0.5 rounded-badge text-[11px] sm:text-xs font-semibold border truncate ${cat.bg} ${cat.text} ${cat.border}`}>
              {cat.label}
            </span>
            <time dateTime={post.createdAt} className="text-[11px] sm:text-xs text-gray-500 shrink-0">
              {formatBelemDate(post.createdAt)}
            </time>
          </div>

          <h3 className="font-semibold text-ink text-sm sm:text-base leading-snug line-clamp-2 break-words group-hover:text-brand-green transition-colors">
            {post.titulo}
          </h3>

          {(post.entregaBairro || post.retiradaRapida || post.atendeDomicilio) && (
            <div className="flex flex-wrap gap-1">
              {post.entregaBairro && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-brand-green text-[10px] font-semibold inline-flex items-center gap-0.5">
                  <Truck className="w-2.5 h-2.5" aria-hidden="true" />
                  Entrega no bairro
                </span>
              )}
              {post.retiradaRapida && (
                <span className="px-1.5 py-0.5 rounded bg-orange-50 text-brand-orange text-[10px] font-semibold inline-flex items-center gap-0.5">
                  <Zap className="w-2.5 h-2.5" aria-hidden="true" />
                  Retirada rápida
                </span>
              )}
              {post.atendeDomicilio && (
                <span className="px-1.5 py-0.5 rounded bg-sky-50 text-brand-blue text-[10px] font-semibold inline-flex items-center gap-0.5">
                  <Home className="w-2.5 h-2.5" aria-hidden="true" />
                  Atende a domicílio
                </span>
              )}
            </div>
          )}

          <p className="font-display font-bold text-base sm:text-lg text-brand-green mt-auto">
            {formatPrice(post.preco, post.precoTipo)}
          </p>
        </div>
      </Link>

      {seller && (
        <div className="px-2.5 sm:px-3.5 pb-2.5 pt-1.5 border-t border-gray-100 flex items-center justify-between gap-1.5 text-[11px] text-gray-500 min-w-0">
          <Link href={`/n/${seller.slug}`} className="flex items-center gap-1.5 min-w-0 font-medium text-ink hover:text-brand-green">
            {seller.logoUrl && (
              <img
                src={seller.logoUrl}
                alt={seller.nome}
                className="w-5 h-5 rounded-full object-cover shrink-0 border border-gray-200"
              />
            )}
            <span className="truncate">
              {seller.nome}
              {fastResponder && ' • ⚡'}
            </span>
          </Link>
          <a
            href={buildShareWhatsAppUrl(post._id, post.titulo)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Compartilhar ${post.titulo} no WhatsApp`}
            className="p-1.5 rounded-btn text-gray-400 hover:text-brand-green hover:bg-emerald-50 shrink-0"
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </article>
  );
}
