'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { apiFetch, getToken } from '@/lib/api';

interface ReviewFormProps {
  slug: string;
  onSuccess?: () => void;
}

export function ReviewForm({ slug }: ReviewFormProps) {
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const token = getToken();

  if (!token) {
    return (
      <p className="text-sm text-gray-500">
        Quer avaliar este vizinho?{' '}
        <Link href="/entrar" className="text-brand-green font-semibold hover:underline">
          Entre na sua conta
        </Link>
        .
      </p>
    );
  }

  if (done) {
    return (
      <p className="text-sm text-brand-green font-semibold">
        Avaliação enviada! Recarregue a página para ver atualizada.
      </p>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch(`/users/${slug}/reviews`, {
        method: 'POST',
        token,
        body: JSON.stringify({ nota, comentario }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar avaliação.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 bg-surface p-4 rounded-card">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-ink">Sua nota:</span>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setNota(value)}
            className="min-h-[44px] min-w-[36px] flex items-center justify-center"
            aria-label={`Dar ${value} estrelas`}
          >
            <Star
              className={`w-6 h-6 ${
                value <= nota ? 'fill-brand-yellow text-brand-yellow' : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="review-comment" className="sr-only">
          Comentário (opcional)
        </label>
        <textarea
          id="review-comment"
          rows={2}
          maxLength={200}
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          placeholder="Conte como foi seu atendimento (opcional, até 200 caracteres)..."
          className="w-full p-3 rounded-btn border border-gray-300 text-sm text-ink bg-white"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="min-h-[44px] px-5 rounded-btn bg-brand-green text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
      >
        {loading ? 'Enviando...' : 'Publicar avaliação'}
      </button>
    </form>
  );
}
