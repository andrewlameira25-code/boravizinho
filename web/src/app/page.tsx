'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Clock, Flame, MapPin, RefreshCw, Search, ShieldCheck, Sparkles, Star, Tag, X } from 'lucide-react';
import {
  API_URL,
  apiFetch,
  clearPendingReview,
  formatPrice,
  getPendingReview,
  getRecentPosts,
  type PendingReview,
  type PostItem,
  type RecentPostSummary,
} from '@/lib/api';
import { CategoryChips, type AdvancedFilters } from '@/components/CategoryChips';
import { PostCard } from '@/components/PostCard';
import { EmptyState } from '@/components/EmptyState';
import { FeaturedCarousel } from '@/components/FeaturedCarousel';
import { Alert } from '@/components/ui/Alert';
import { SafeImage } from '@/components/ui/SafeImage';
import { getOrCreateGuestId } from '@/lib/pushClient';

function FeedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categoria = searchParams.get('categoria') ?? '';
  const query = searchParams.get('q') ?? '';
  const aberto = searchParams.get('aberto') === 'true';
  const ate25 = searchParams.get('ate25') === 'true';
  const minPreco = searchParams.get('minPreco') ?? '';
  const maxPreco = searchParams.get('maxPreco') ?? '';
  const sort = (searchParams.get('sort') === 'menor-preco' ? 'menor-preco' : 'recentes') as
    | 'recentes'
    | 'menor-preco';
  const domicilio = searchParams.get('domicilio') === 'true';
  const entrega = searchParams.get('entrega') === 'true';
  const retirada = searchParams.get('retirada') === 'true';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const [searchInput, setSearchInput] = useState(query);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalNegocios, setTotalNegocios] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [recentPosts, setRecentPosts] = useState<RecentPostSummary[]>([]);
  const [pendingReview, setPendingReview] = useState<PendingReview | null>(null);
  const [hasPendingUpdates, setHasPendingUpdates] = useState(false);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  useEffect(() => {
    setRecentPosts(getRecentPosts());
    setPendingReview(getPendingReview());
  }, []);

  const updateUrl = useCallback(
    (next: {
      categoria?: string;
      q?: string;
      aberto?: boolean;
      ate25?: boolean;
      minPreco?: string;
      maxPreco?: string;
      sort?: 'recentes' | 'menor-preco';
      domicilio?: boolean;
      entrega?: boolean;
      retirada?: boolean;
      page?: number;
    }) => {
      const params = new URLSearchParams();
      const catVal = next.categoria !== undefined ? next.categoria : categoria;
      const qVal = next.q !== undefined ? next.q : query;
      const abertoVal = next.aberto !== undefined ? next.aberto : aberto;
      const ate25Val = next.ate25 !== undefined ? next.ate25 : ate25;
      const minVal = next.minPreco !== undefined ? next.minPreco : minPreco;
      const maxVal = next.maxPreco !== undefined ? next.maxPreco : maxPreco;
      const sortVal = next.sort !== undefined ? next.sort : sort;
      const domVal = next.domicilio !== undefined ? next.domicilio : domicilio;
      const entVal = next.entrega !== undefined ? next.entrega : entrega;
      const retVal = next.retirada !== undefined ? next.retirada : retirada;
      const pVal = next.page !== undefined ? next.page : page;

      if (catVal) params.set('categoria', catVal);
      if (qVal) params.set('q', qVal);
      if (abertoVal) params.set('aberto', 'true');
      if (ate25Val) params.set('ate25', 'true');
      if (minVal) params.set('minPreco', minVal);
      if (maxVal) params.set('maxPreco', maxVal);
      if (sortVal === 'menor-preco') params.set('sort', 'menor-preco');
      if (domVal) params.set('domicilio', 'true');
      if (entVal) params.set('entrega', 'true');
      if (retVal) params.set('retirada', 'true');
      if (pVal > 1) params.set('page', String(pVal));

      const qs = params.toString();
      router.push(qs ? `/?${qs}` : '/');
    },
    [
      categoria,
      query,
      aberto,
      ate25,
      minPreco,
      maxPreco,
      sort,
      domicilio,
      entrega,
      retirada,
      page,
      router,
    ],
  );

  const loadPosts = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const params = new URLSearchParams();
        if (categoria) params.set('categoria', categoria);
        if (query) params.set('q', query);
        if (aberto) params.set('aberto', 'true');
        if (ate25) params.set('ate25', 'true');
        if (minPreco) params.set('minPreco', minPreco);
        if (maxPreco) params.set('maxPreco', maxPreco);
        if (sort === 'menor-preco') params.set('sort', 'menor-preco');
        if (domicilio) params.set('domicilio', 'true');
        if (entrega) params.set('entrega', 'true');
        if (retirada) params.set('retirada', 'true');
        params.set('page', String(page));

        const data = await apiFetch<{
          items: PostItem[];
          totalPages: number;
          totalNegocios?: number;
        }>(`/posts?${params.toString()}`);

        setPosts(data.items);
        setTotalPages(data.totalPages);
        if (typeof data.totalNegocios === 'number') {
          setTotalNegocios(data.totalNegocios);
        }
        setHasPendingUpdates(false);
      } catch (err) {
        if (!silent) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar o mercado.');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [categoria, query, aberto, ate25, minPreco, maxPreco, sort, domicilio, entrega, retirada, page],
  );

  useEffect(() => {
    loadPosts(false);
  }, [loadPosts, retryTick]);

  useEffect(() => {
    const handleLiveSignal = () => {
      if (typeof window !== 'undefined' && window.scrollY < 180 && page === 1) {
        loadPosts(true);
      } else {
        setHasPendingUpdates(true);
      }
    };

    const es = new EventSource(`${API_URL}/posts/stream`);
    es.addEventListener('feed_updated', handleLiveSignal);

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        loadPosts(true);
      }
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadPosts(true);
      }
    }, 45_000);

    return () => {
      es.removeEventListener('feed_updated', handleLiveSignal);
      es.close();
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      clearInterval(interval);
    };
  }, [loadPosts, page]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    updateUrl({ q: searchInput.trim(), page: 1 });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 sm:py-6 space-y-5">
      {hasPendingUpdates && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={() => {
              setHasPendingUpdates(false);
              loadPosts(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[40px] px-4 rounded-badge bg-brand-green text-white text-xs font-bold shadow-lg inline-flex items-center gap-1.5 hover:opacity-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-yellow" aria-hidden="true" />
            Novos anúncios no bairro • Ver agora
          </button>
        </div>
      )}
      <section className="bg-brand-green text-white rounded-card p-5 sm:p-7 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-badge bg-white/15 text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5 text-brand-yellow" aria-hidden="true" />
            Sideral / Coqueiro • Belém-PA
          </span>
          {totalNegocios > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-badge bg-brand-yellow text-ink text-xs font-bold">
              {totalNegocios} negócios do Sideral já vendem aqui
            </span>
          )}
        </div>

        <h1 className="mt-2.5 text-xl sm:text-3xl font-bold leading-tight">
          O maior mercado de vendas do Sideral e Coqueiro
        </h1>
        <p className="mt-1 text-sm sm:text-base text-white/95 max-w-2xl">
          Compre direto de quem faz perto de você — comida, serviços e achados do bairro.
        </p>

        <form onSubmit={handleSearch} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label htmlFor="feed-search" className="sr-only">
              O que você precisa hoje?
            </label>
            <input
              id="feed-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="O que você precisa hoje?"
              className="w-full min-h-[46px] pl-10 pr-4 rounded-btn bg-white text-ink text-sm placeholder:text-gray-400"
            />
          </div>
          <button
            type="submit"
            className="min-h-[46px] px-4 sm:px-5 rounded-btn bg-brand-orange text-white font-bold text-sm hover:opacity-95 shrink-0"
          >
            Buscar
          </button>
        </form>

        <p className="mt-3 text-xs text-white/85 inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-brand-yellow shrink-0" aria-hidden="true" />
          Negócios locais verificados pela vizinhança • Pertinho de você
        </p>
      </section>

      {pendingReview && (
        <div className="bg-white rounded-card border border-brand-yellow p-3.5 flex items-center justify-between gap-3 shadow-card">
          <div className="flex items-center gap-2.5 text-sm text-ink">
            <Star className="w-5 h-5 fill-brand-yellow text-brand-yellow shrink-0" aria-hidden="true" />
            <span>
              Conversou com <strong>{pendingReview.sellerName}</strong>? Deixe sua avaliação para ajudar os vizinhos!
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href={`/n/${pendingReview.slug}`}
              onClick={() => {
                clearPendingReview();
                setPendingReview(null);
              }}
              className="min-h-[36px] px-3 rounded-btn bg-brand-green text-white text-xs font-bold inline-flex items-center"
            >
              Avaliar
            </Link>
            <button
              type="button"
              aria-label="Dispensar lembrete"
              onClick={() => {
                clearPendingReview();
                setPendingReview(null);
              }}
              className="p-1.5 text-gray-400 hover:text-ink"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <CategoryChips
          selected={categoria}
          onSelect={(cat) => {
            if (cat) {
              apiFetch('/guest/heartbeat', {
                method: 'POST',
                body: JSON.stringify({ guestId: getOrCreateGuestId(), categoria: cat }),
              }).catch(() => {});
            }
            updateUrl({ categoria: cat, page: 1 });
          }}
          filters={{
            minPreco,
            maxPreco,
            sort,
            domicilio,
            entrega,
            retirada,
            aberto,
          }}
          onApplyFilters={(nextFilters: AdvancedFilters) => {
            updateUrl({
              minPreco: nextFilters.minPreco,
              maxPreco: nextFilters.maxPreco,
              sort: nextFilters.sort,
              domicilio: nextFilters.domicilio,
              entrega: nextFilters.entrega,
              retirada: nextFilters.retirada,
              aberto: nextFilters.aberto,
              page: 1,
            });
          }}
          onResetFilters={() => {
            updateUrl({
              categoria: '',
              minPreco: '',
              maxPreco: '',
              sort: 'recentes',
              domicilio: false,
              entrega: false,
              retirada: false,
              aberto: false,
              ate25: false,
              page: 1,
            });
          }}
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={ate25}
            onClick={() => updateUrl({ ate25: !ate25, page: 1 })}
            className={`min-h-[38px] px-3 rounded-badge text-xs font-semibold border inline-flex items-center gap-1.5 ${
              ate25
                ? 'bg-brand-orange text-white border-brand-orange'
                : 'bg-white text-ink border-gray-200 hover:border-brand-orange'
            }`}
          >
            <Tag className="w-3.5 h-3.5" aria-hidden="true" />
            Achados até R$ 25
          </button>

          <button
            type="button"
            aria-pressed={aberto}
            onClick={() => updateUrl({ aberto: !aberto, page: 1 })}
            className={`min-h-[38px] px-3 rounded-badge text-xs font-semibold border inline-flex items-center gap-1.5 ${
              aberto
                ? 'bg-brand-green text-white border-brand-green'
                : 'bg-white text-ink border-gray-200 hover:border-brand-green'
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            Comércio aberto agora
          </button>

          <Link
            href="/ofertas"
            className="min-h-[38px] px-3 rounded-badge text-xs font-bold bg-brand-yellow text-ink inline-flex items-center gap-1.5 hover:opacity-90"
          >
            <Flame className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
            Ofertas relâmpago
          </Link>
        </div>
      </div>

      {error && (
        <Alert
          variant="error"
          action={
            <button
              type="button"
              onClick={() => setRetryTick((t) => t + 1)}
              className="min-h-[36px] px-3 rounded-btn bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Tentar novamente
            </button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4" aria-busy="true">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-card h-64 sm:h-72 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : posts.length === 0 && !error ? (
        <EmptyState query={query} />
      ) : (
        <>
          {page === 1 && !query && !ate25 && !aberto && <FeaturedCarousel posts={posts} />}

          <section aria-label="Novidades do bairro" className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-ink">
              {ate25 ? 'Achados de hoje até R$ 25' : aberto ? 'Comércio aberto agora' : 'Novidades da semana no bairro'}
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          </section>

          {totalPages > 1 && (
            <nav aria-label="Paginação" className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateUrl({ page: page - 1 })}
                className="min-h-[44px] px-4 rounded-btn bg-white border border-gray-200 text-sm font-semibold disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="text-sm font-medium text-ink">
                Página {page} de {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => updateUrl({ page: page + 1 })}
                className="min-h-[44px] px-4 rounded-btn bg-white border border-gray-200 text-sm font-semibold disabled:opacity-40"
              >
                Próxima
              </button>
            </nav>
          )}
        </>
      )}

      {recentPosts.length > 0 && (
        <section aria-label="Vistos recentemente" className="pt-4 border-t border-gray-200 space-y-3">
          <h2 className="text-base font-bold text-ink">Vistos recentemente</h2>
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {recentPosts.map((rp) => (
              <Link
                key={rp._id}
                href={`/p/${rp._id}`}
                className="shrink-0 w-40 bg-white rounded-card border border-gray-100 shadow-card overflow-hidden hover:border-brand-green/50"
              >
                <div className="h-24 bg-surface">
                  <SafeImage src={rp.foto} alt={rp.titulo} className="w-full h-full object-cover" />
                </div>
                <div className="p-2.5 space-y-1">
                  <p className="text-xs font-semibold text-ink line-clamp-1 break-words">{rp.titulo}</p>
                  <p className="text-xs font-display font-bold text-brand-green">
                    {formatPrice(rp.preco, rp.precoTipo)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="h-44 rounded-card bg-gray-200 animate-pulse" />
        </div>
      }
    >
      <FeedContent />
    </Suspense>
  );
}
