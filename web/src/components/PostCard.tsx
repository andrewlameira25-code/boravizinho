import Link from 'next/link';
import { MapPin, Sparkles } from 'lucide-react';
import { formatBelemDate, formatPrice, type PostItem, type UserSummary } from '@/lib/api';
import { getCategoryMeta } from '@/lib/categories';
import { SafeImage } from './ui/SafeImage';

interface PostCardProps {
  post: PostItem;
}

export function PostCard({ post }: PostCardProps) {
  const cat = getCategoryMeta(post.categoria);
  const seller = typeof post.userId === 'object' ? (post.userId as UserSummary) : null;
  const cover = post.fotos?.[0];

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

          {post.tipo === 'oferta' && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-badge bg-brand-yellow text-ink text-xs font-bold inline-flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              Oferta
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

          <p className="font-display font-bold text-base sm:text-lg text-brand-green mt-auto">
            {formatPrice(post.preco, post.precoTipo)}
          </p>

          {seller && (
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2 text-xs text-gray-500 min-w-0">
              <span className="truncate font-medium text-ink">{seller.nome}</span>
              <span className="inline-flex items-center gap-1 shrink-0">
                <MapPin className="w-3 h-3 text-brand-orange" aria-hidden="true" />
                {seller.bairro || 'Sideral'}
              </span>
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}
