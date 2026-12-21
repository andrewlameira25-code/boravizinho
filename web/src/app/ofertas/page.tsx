'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Flame, RefreshCw } from 'lucide-react';
import { API_URL, apiFetch, type PostItem } from '@/lib/api';
import { PostCard } from '@/components/PostCard';
import { EmptyState } from '@/components/EmptyState';
import { Alert } from '@/components/ui/Alert';

export default function OfertasPage() {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const loadOffers = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const data = await apiFetch<{ items: PostItem[] }>('/posts?ofertas=true');
      setPosts(data.items);
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar ofertas.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOffers(false);
  }, [loadOffers, retryTick]);

  useEffect(() => {
    const es = new EventSource(`${API_URL}/posts/stream`);
    const onFeedUpdated = () => {
      loadOffers(true);
    };
    es.addEventListener('feed_updated', onFeedUpdated);

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        loadOffers(true);
      }
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadOffers(true);
      }
    }, 45_000);

    return () => {
      es.removeEventListener('feed_updated', onFeedUpdated);
      es.close();
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      clearInterval(interval);
    };
  }, [loadOffers]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <section className="bg-brand-orange text-white rounded-card p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-badge bg-white/20 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 text-brand-yellow" aria-hidden="true" />
            Sideral e Coqueiro
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold">Ofertas e Promoções Relâmpago</h1>
          <p className="text-sm text-white/90">
            Aproveite descontos de hoje nos comércios do bairro e feche direto no WhatsApp.
          </p>
        </div>

        <Link
          href="/anunciar"
          className="min-h-[44px] px-5 rounded-btn bg-white text-brand-orange font-bold text-sm inline-flex items-center justify-center shrink-0 hover:bg-orange-50"
        >
          Criar oferta grátis (1/mês)
        </Link>
      </section>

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
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-card h-64 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : posts.length === 0 && !error ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
