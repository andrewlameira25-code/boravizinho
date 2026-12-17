'use client';

import { useState } from 'react';
import { Flag, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface ReportModalProps {
  postId: string;
}

const REASONS = [
  { value: 'golpe', label: 'Suspeita de golpe' },
  { value: 'spam', label: 'Spam ou anúncio repetido' },
  { value: 'conteudo-improprio', label: 'Conteúdo impróprio' },
  { value: 'outro', label: 'Outro motivo' },
] as const;

export function ReportModal({ postId }: ReportModalProps) {
  const [open, setOpen] = useState(false);
  const [motivo, setMotivo] = useState<string>('golpe');
  const [detalhe, setDetalhe] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      await apiFetch(`/posts/${postId}/report`, {
        method: 'POST',
        body: JSON.stringify({ motivo, detalhe }),
      });
      setFeedback('Denúncia registrada. Obrigado por ajudar a cuidar do bairro.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar denúncia.');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-red-600 transition-colors"
      >
        <Flag className="w-3.5 h-3.5" />
        Denunciar anúncio
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-card max-w-md w-full p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg text-ink">Denunciar anúncio</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-500"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedback ? (
              <div className="space-y-4">
                <p className="text-sm text-brand-green font-medium">{feedback}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full min-h-[44px] rounded-btn bg-brand-green text-white font-semibold"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="report-motivo" className="block text-sm font-semibold text-ink mb-1">
                    Qual o problema?
                  </label>
                  <select
                    id="report-motivo"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm text-ink bg-white"
                  >
                    {REASONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="report-detalhe" className="block text-sm font-semibold text-ink mb-1">
                    Detalhes (opcional)
                  </label>
                  <textarea
                    id="report-detalhe"
                    rows={3}
                    maxLength={300}
                    value={detalhe}
                    onChange={(e) => setDetalhe(e.target.value)}
                    placeholder="Explique rapidamente o que aconteceu..."
                    className="w-full p-3 rounded-btn border border-gray-300 text-sm text-ink"
                  />
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full min-h-[44px] rounded-btn bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-60"
                >
                  {sending ? 'Enviando...' : 'Enviar denúncia'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
