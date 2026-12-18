import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Eye, MapPin, Share2, Truck, Zap } from 'lucide-react';
import {
  API_URL,
  buildShareWhatsAppUrl,
  formatBelemDate,
  formatPrice,
  type PostItem,
  type UserSummary,
} from '@/lib/api';
import { getCategoryMeta } from '@/lib/categories';
import { WhatsAppCTA } from '@/components/WhatsAppCTA';
import { ReportModal } from '@/components/ReportModal';
import { RatingStars } from '@/components/RatingStars';
import { SafeImage } from '@/components/ui/SafeImage';
import { PostViewTracker } from './PostViewTracker';

async function fetchPost(id: string): Promise<PostItem | null> {
  try {
    const res = await fetch(`${API_URL}/posts/${id}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.post ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await fetchPost(id);
  if (!post) {
    return { title: 'Anúncio não encontrado | Bora Vizinho' };
  }

  const price = formatPrice(post.preco, post.precoTipo);
  const fullTitle = `${post.titulo} (${price}) | Bora Vizinho`;
  const title = fullTitle.length > 60 ? `${post.titulo.slice(0, 44)} | Bora Vizinho` : fullTitle;
  const description = post.descricao.slice(0, 150);
  const ogImages = post.fotos?.[0] ? [{ url: post.fotos[0] }] : [{ url: '/og/home.jpg', width: 1200, height: 630 }];

  return {
    title,
    description,
    openGraph: {
      siteName: 'Bora Vizinho',
      title,
      description,
      images: ogImages,
      locale: 'pt_BR',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImages.map((img) => img.url),
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await fetchPost(id);
  if (!post) notFound();

  const seller = post.userId as UserSummary;
  const cat = getCategoryMeta(post.categoria);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <PostViewTracker
        postId={post._id}
        titulo={post.titulo}
        preco={post.preco}
        precoTipo={post.precoTipo}
        foto={post.fotos?.[0]}
      />

      <Link
        href="/"
        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-brand-green hover:underline"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Voltar para o feed do bairro
      </Link>

      <article className="bg-white rounded-card shadow-card border border-gray-100 overflow-hidden">
        {post.fotos?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-surface p-2">
            {post.fotos.map((url, idx) => (
              <div
                key={url}
                className={`overflow-hidden rounded-lg bg-white flex items-center justify-center ${
                  idx === 0 && post.fotos.length === 1
                    ? 'sm:col-span-2 min-h-[240px] max-h-[480px]'
                    : 'h-72 sm:h-80'
                }`}
              >
                <SafeImage
                  src={url}
                  alt={`${post.titulo} - foto ${idx + 1}`}
                  fallbackLabel={cat.label}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="w-full h-full max-h-[480px] object-contain"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="h-44">
            <SafeImage alt={post.titulo} fallbackLabel={`${cat.label} • Sideral / Coqueiro`} />
          </div>
        )}

        <div className="p-5 sm:p-6 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`px-3 py-1 rounded-badge text-xs font-semibold border ${cat.bg} ${cat.text} ${cat.border}`}>
              {cat.label} • {post.tipo}
            </span>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                Visto por {post.views} vizinhos
              </span>
              <time dateTime={post.createdAt} className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {formatBelemDate(post.createdAt)}
              </time>
            </div>
          </div>

          {(post.entregaBairro || post.retiradaRapida) && (
            <div className="flex flex-wrap gap-2">
              {post.entregaBairro && (
                <span className="px-2.5 py-1 rounded-badge bg-emerald-50 text-brand-green text-xs font-semibold inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                  Entrega no bairro
                </span>
              )}
              {post.retiradaRapida && (
                <span className="px-2.5 py-1 rounded-badge bg-orange-50 text-brand-orange text-xs font-semibold inline-flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                  Retirada rápida
                </span>
              )}
            </div>
          )}

          <h1 className="text-2xl font-bold text-ink leading-tight break-words">{post.titulo}</h1>

          <p className="font-display font-bold text-2xl text-brand-green">
            {formatPrice(post.preco, post.precoTipo)}
          </p>

          <p className="text-base text-ink whitespace-pre-line leading-relaxed break-words">
            {post.descricao}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <WhatsAppCTA
              postId={post._id}
              fallbackPhone={seller?.whatsapp}
              postTitle={post.titulo}
              sellerSlug={seller?.slug}
              sellerName={seller?.nome}
              className="flex-1"
            />
            <a
              href={buildShareWhatsAppUrl(post._id, post.titulo)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-4 rounded-btn border border-brand-green text-brand-green font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-emerald-50 shrink-0"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              Compartilhar
            </a>
          </div>

          {seller && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <Link href={`/n/${seller.slug}`} className="flex items-center gap-3 group min-w-0">
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-gray-100">
                  <SafeImage
                    src={seller.logoUrl}
                    alt={seller.nome}
                    fallbackLabel=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-ink truncate group-hover:text-brand-green transition-colors">
                    {seller.nome}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-brand-orange shrink-0" aria-hidden="true" />
                      {seller.rua ? `${seller.rua}, ` : ''}
                      {seller.bairro}
                    </span>
                    <RatingStars rating={seller.notaMedia} total={seller.totalAvaliacoes} />
                  </div>
                </div>
              </Link>

              <Link
                href={`/n/${seller.slug}`}
                className="min-h-[44px] px-4 rounded-btn border border-brand-green text-brand-green text-sm font-semibold inline-flex items-center justify-center hover:bg-emerald-50 shrink-0"
              >
                Ver perfil do vizinho
              </Link>
            </div>
          )}

          <div className="pt-2 border-t border-gray-100 flex justify-end">
            <ReportModal postId={post._id} />
          </div>
        </div>
      </article>
    </div>
  );
}
