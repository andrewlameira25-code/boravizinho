'use client';

import { useEffect, useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { apiFetch, type PostItem } from '@/lib/api';
import { CategoryChips } from '@/components/CategoryChips';
import { PostCard } from '@/components/PostCard';
import { EmptyState } from '@/components/EmptyState';

export default function HomePage() {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [categoria, setCategoria] = useState('');
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
  }, [categoria, query, page]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <section className="bg-brand-green text-white rounded-card p-6 sm:p-8 shadow-card">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-badge bg-white/15 text-xs font-semibold">
          <MapPin className="w-3.5 h-3.5 text-brand-yellow" />
          Sideral / Coqueiro • Belém-PA
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold leading-tight">
          O bairro inteiro numa vitrine
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-white/90 max-w-xl">
          Produtos, serviços e ofertas dos seus vizinhos. Achou o que precisa? Chama direto no WhatsApp.
        </p>

        <form onSubmit={handleSearch} className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <label htmlFor="feed-search" className="sr-only">
              Buscar produto ou serviço
            </label>
            <input
              id="feed-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar marmita, manicure, eletricista, pão..."
              className="w-full min-h-[46px] pl-10 pr-4 rounded-btn bg-white text-ink text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
            />
          </div>
          <button
            type="submit"
            className="min-h-[46px] px-5 rounded-btn bg-brand-orange text-white font-bold text-sm hover:opacity-95 shrink-0"
          >
            Buscar
          </button>
        </form>
      </section>

      <CategoryChips
        selected={categoria}
        onSelect={(cat) => {
          setPage(1);
          setCategoria(cat);
        }}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-card p-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-card h-72 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <EmptyState query={query} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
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
                onClick={() => setPage((p) => p + 1)}
                className="min-h-[44px] px-4 rounded-btn bg-white border border-gray-200 text-sm font-semibold disabled:opacity-40"
              >
                Próxima
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
