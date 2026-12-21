'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, MapPin, Sparkles } from 'lucide-react';
import { formatPrice, type PostItem, type UserSummary } from '@/lib/api';
import { getCategoryMeta } from '@/lib/categories';
import { SafeImage } from './ui/SafeImage';

interface FeaturedCarouselProps {
  posts: PostItem[];
}

export function FeaturedCarousel({ posts }: FeaturedCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const featured = posts.filter((p) => p.isFeatured);
  const offers = posts.filter((p) => !p.isFeatured && (p.tipo === 'oferta' || p.isFlashOffer));
  const combined = [...featured, ...offers];
  const rest = posts.filter((p) => !p.isFeatured && p.tipo !== 'oferta' && !p.isFlashOffer);
  const finalItems =
    combined.length >= 6
      ? combined.slice(0, 10)
      : [...combined, ...rest].slice(0, 6);

  if (finalItems.length === 0) return null;

  const sectionTitle = featured.length > 0 ? 'Destaques do bairro' : 'Vitrine em destaque';

  function scrollByCard(direction: 'prev' | 'next') {
    if (!trackRef.current) return;
    const offset = direction === 'next' ? 280 : -280;
    trackRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  }

  return (
    <section aria-label={sectionTitle} className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
          <h2 className="text-base sm:text-lg font-bold text-ink">{sectionTitle}</h2>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByCard('prev')}
            aria-label="Ver destaques anteriores"
            className="min-h-[36px] min-w-[36px] rounded-full bg-white border border-gray-200 flex items-center justify-center text-ink hover:border-brand-green"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard('next')}
            aria-label="Ver próximos destaques"
            className="min-h-[36px] min-w-[36px] rounded-full bg-white border border-gray-200 flex items-center justify-center text-ink hover:border-brand-green"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar"
      >
        {finalItems.map((post) => {
          const cat = getCategoryMeta(post.categoria);
          const seller = typeof post.userId === 'object' ? (post.userId as UserSummary) : null;

          return (
            <Link
              key={post._id}
              href={`/p/${post._id}`}
              className="snap-start shrink-0 w-[68%] sm:w-64 bg-white rounded-card shadow-card border border-gray-100 overflow-hidden flex flex-col hover:border-brand-green/50 transition-colors"
            >
              <div className="relative h-32 bg-surface overflow-hidden">
                <SafeImage
                  src={post.fotos?.[0]}
                  alt={post.titulo}
                  fallbackLabel={cat.label}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-badge bg-brand-yellow text-ink text-[11px] font-bold">
                  {post.isFeatured
                    ? 'Destaque'
                    : post.isFlashOffer || post.tipo === 'oferta'
                      ? 'Oferta'
                      : cat.label}
                </span>
              </div>

              <div className="p-3 flex flex-col flex-1 gap-1.5 min-w-0">
                <h3 className="font-semibold text-sm text-ink line-clamp-1 break-words">
                  {post.titulo}
                </h3>
                <p className="font-display font-bold text-base text-brand-green">
                  {formatPrice(post.preco, post.precoTipo)}
                </p>
                {seller && (
                  <p className="text-xs text-gray-500 inline-flex items-center gap-1 truncate mt-auto">
                    <MapPin className="w-3 h-3 text-brand-orange shrink-0" aria-hidden="true" />
                    <span className="truncate">{seller.nome}</span>
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
