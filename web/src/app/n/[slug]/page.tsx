import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Award, Calendar, Clock, Instagram, MapPin, MessageCircle, Zap } from 'lucide-react';
import { API_URL, formatBelemDate, type PostItem, type UserSummary } from '@/lib/api';
import { getCategoryMeta } from '@/lib/categories';
import { PostCard } from '@/components/PostCard';
import { RatingStars } from '@/components/RatingStars';
import { SafeImage } from '@/components/ui/SafeImage';
import { ReviewForm } from './ReviewForm';

interface ProfileResponse {
  user: UserSummary;
  posts: PostItem[];
  reviews: Array<{
    _id: string;
    nota: number;
    comentario?: string;
    createdAt: string;
    autorId?: { nome: string; slug: string };
  }>;
  redirectSlug?: string;
}

async function fetchProfile(slug: string): Promise<ProfileResponse | null> {
  try {
    const res = await fetch(`${API_URL}/users/${slug}`, {
      cache: 'no-store',
      redirect: 'manual',
    });
    const data = await res.json().catch(() => null);
    if (res.status === 301 && data?.redirectSlug) {
      return { redirectSlug: data.redirectSlug } as ProfileResponse;
    }
    if (!res.ok || !data) return null;
    return data as ProfileResponse;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchProfile(slug);
  if (!data?.user) {
    return { title: 'Perfil não encontrado | Bora Vizinho' };
  }
  const description =
    data.user.descricao || `Confira os anúncios de ${data.user.nome} no Sideral/Coqueiro.`;
  const ogImages = data.user.logoUrl ? [{ url: data.user.logoUrl }] : [{ url: '/og/home.jpg', width: 1200, height: 630 }];
  const ogTitle = `${data.user.nome} | Bora Vizinho`.slice(0, 60);

  return {
    title: ogTitle,
    description,
    openGraph: {
      siteName: 'Bora Vizinho',
      title: ogTitle,
      description,
      images: ogImages,
      locale: 'pt_BR',
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${data.user.nome} no Bora Vizinho`,
      description,
      images: ogImages.map((img) => img.url),
    },
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await fetchProfile(slug);
  if (!data) notFound();
  if (data.redirectSlug) redirect(`/n/${data.redirectSlug}`);

  const { user, posts, reviews } = data;
  const cat = getCategoryMeta(user.categoria);
  const isQueridinho = user.notaMedia >= 4.8 && user.totalAvaliacoes >= 5;
  const fastResponder = user.notaMedia >= 4.5 && user.totalAvaliacoes >= 2;
  const waDirect = `https://wa.me/${user.whatsapp}?text=${encodeURIComponent(
    `Oi ${user.nome}! Vi seu perfil no Bora Vizinho e quero saber mais.`,
  )}`;
  const safeDondoccaUrl =
    user.dondoccaUrl && /^https:\/\//i.test(user.dondoccaUrl) ? user.dondoccaUrl : null;
  const safeInstagramUrl = user.instagram
    ? /^https:\/\//i.test(user.instagram)
      ? user.instagram
      : `https://instagram.com/${encodeURIComponent(user.instagram.replace(/^@/, ''))}`
    : null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      <section className="bg-white rounded-card shadow-card border border-gray-100 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-full shrink-0 overflow-hidden border border-gray-100">
              <SafeImage
                src={user.logoUrl}
                alt={user.nome}
                fallbackLabel=""
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-ink break-words">{user.nome}</h1>
                <span className={`px-2.5 py-0.5 rounded-badge text-xs font-semibold border ${cat.bg} ${cat.text} ${cat.border}`}>
                  {cat.label}
                </span>
                {isQueridinho && (
                  <span className="px-2.5 py-0.5 rounded-badge text-xs font-bold bg-brand-yellow text-ink inline-flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" aria-hidden="true" />
                    Queridinho do Bairro
                  </span>
                )}
                {fastResponder && (
                  <span className="px-2.5 py-0.5 rounded-badge text-xs font-semibold bg-emerald-50 text-brand-green inline-flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    Responde rápido
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1 break-words">
                  <MapPin className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                  {user.rua ? `${user.rua}, ` : ''}
                  {user.bairro}
                </span>
                {user.horarioAbre && user.horarioFecha && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                    {user.horarioAbre} às {user.horarioFecha}
                  </span>
                )}
                <RatingStars rating={user.notaMedia} total={user.totalAvaliacoes} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={waDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 rounded-btn bg-brand-orange text-white font-bold text-sm inline-flex items-center gap-2 hover:opacity-95"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              WhatsApp
            </a>

            {safeDondoccaUrl && (
              <a
                href={safeDondoccaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 rounded-btn bg-brand-blue text-white font-bold text-sm inline-flex items-center gap-2 hover:opacity-95"
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                Agendar
              </a>
            )}

            {safeInstagramUrl && (
              <a
                href={safeInstagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 rounded-btn border border-gray-200 text-ink font-semibold text-sm inline-flex items-center gap-2 hover:border-brand-green"
              >
                <Instagram className="w-4 h-4" aria-hidden="true" />
                Instagram
              </a>
            )}
          </div>
        </div>

        {user.descricao && <p className="text-ink leading-relaxed break-words">{user.descricao}</p>}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-ink">Anúncios ativos ({posts.length})</h2>
        {posts.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhum anúncio ativo no momento.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {posts.map((post) => (
              <PostCard key={post._id} post={{ ...post, userId: user }} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white rounded-card shadow-card border border-gray-100 p-6 space-y-5">
        <h2 className="text-xl font-bold text-ink">Avaliações dos vizinhos</h2>
        <ReviewForm slug={user.slug} />

        <div className="space-y-3 pt-2">
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-500">Ainda não há avaliações para este perfil.</p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="border-t border-gray-100 pt-3 space-y-1">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-ink truncate">
                    {rev.autorId?.nome || 'Vizinho'}
                  </span>
                  <time dateTime={rev.createdAt} className="text-xs text-gray-400 shrink-0">
                    {formatBelemDate(rev.createdAt)}
                  </time>
                </div>
                <RatingStars rating={rev.nota} />
                {rev.comentario && (
                  <p className="text-sm text-ink break-words">{rev.comentario}</p>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
