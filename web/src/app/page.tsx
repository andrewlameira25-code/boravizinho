'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, MapPin, RefreshCw } from 'lucide-react';
import { apiFetch, type PostItem } from '@/lib/api';
import { CategoryChips } from '@/components/CategoryChips';
import { PostCard } from '@/components/PostCard';
import { EmptyState } from '@/components/EmptyState';
import { FeaturedCarousel } from '@/components/FeaturedCarousel';
import { Alert } from '@/components/ui/Alert';
import { getOrCreateGuestId } from '@/lib/pushClient';

function FeedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categoria = searchParams.get('categoria') ?? '';
  const query = searchParams.get('q') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const [searchInput, setSearchInput] = useState(query);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const updateUrl = useCallback(
    (next: { categoria?: string; q?: string; page?: number }) => {
      const params = new URLSearchParams();
      const catVal = next.categoria !== undefined ? next.categoria : categoria;
      const qVal = next.q !== undefined ? next.q : query;
      const pVal = next.page !== undefined ? next.page : page;

      if (catVal) params.set('categoria', catVal);
      if (qVal) params.set('q', qVal);
      if (pVal > 1) params.set('page', String(pVal));

      const qs = params.toString();
      router.push(qs ? `/?${qs}` : '/');
    },
    [categoria, query, page, router],
  );

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (categoria) params.set('categoria', categoria);
        if (query) params.set('q', query);
        params.set('page', String(page));

        const data = await apiFetch<{
          items: PostItem[];
          totalPages: number;
        }>(`/posts?${params.toString()}`);

        if (active) {
          setPosts(data.items);
          setTotalPages(data.totalPages);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar o feed.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [categoria, query, page, retryTick]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    updateUrl({ q: searchInput.trim(), page: 1 });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 sm:py-6 space-y-5">
      <section className="bg-brand-green text-white rounded-card p-5 sm:p-7 shadow-card">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-badge bg-white/15 text-xs font-semibold">
          <MapPin className="w-3.5 h-3.5 text-brand-yellow" aria-hidden="true" />
          Sideral / Coqueiro • Belém-PA
        </span>
        <h1 className="mt-2.5 text-xl sm:text-3xl font-bold leading-tight">
          O bairro inteiro numa vitrine
        </h1>
        <p className="mt-1 text-sm sm:text-base text-white/90 max-w-xl">
          Produtos e serviços dos seus vizinhos. Achou o que precisa? Chama direto no WhatsApp.
        </p>

        <form onSubmit={handleSearch} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label htmlFor="feed-search" className="sr-only">
              Buscar produto ou serviço
            </label>
            <input
              id="feed-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar marmita, manicure, eletricista..."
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
      </section>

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
      />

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
          {page === 1 && !query && <FeaturedCarousel posts={posts} />}

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>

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
