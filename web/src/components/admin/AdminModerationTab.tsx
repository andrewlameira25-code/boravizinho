'use client';

import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiFetch, formatBelemDate } from '@/lib/api';
import { Alert } from '@/components/ui/Alert';
import type { AdminReport, AdminReview } from './types';

interface AdminModerationTabProps {
  adminToken: string;
}

export function AdminModerationTab({ adminToken }: AdminModerationTabProps) {
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAll = useCallback(async () => {
    const [rep, rev] = await Promise.all([
      apiFetch<{ items: AdminReport[] }>('/admin/reports', { adminToken }),
      apiFetch<{ items: AdminReview[] }>('/admin/reviews', { adminToken }),
    ]);
    setReports(rep.items);
    setReviews(rev.items);
  }, [adminToken]);

  useEffect(() => {
    loadAll().catch(() => {});
  }, [loadAll]);

  async function moderatePost(postId: string, action: 'remover' | 'restaurar') {
    if (busy) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/posts/${postId}`, {
        method: 'PATCH',
        adminToken,
        body: JSON.stringify({ action }),
      });
      setMsg({ type: 'success', text: `Anúncio ${action === 'remover' ? 'removido' : 'restaurado'}.` });
      await loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro.' });
    } finally {
      setBusy(false);
    }
  }

  async function deleteReview(id: string) {
    if (busy) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/reviews/${id}`, { method: 'DELETE', adminToken });
      setMsg({ type: 'success', text: 'Avaliação removida e média recalculada.' });
      await loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {msg && <Alert variant={msg.type}>{msg.text}</Alert>}

      <section className="space-y-3">
        <h3 className="text-lg font-bold text-ink">Denúncias abertas ({reports.length})</h3>
        {reports.length === 0 ? (
          <p className="text-sm text-gray-500 bg-white p-4 rounded-card border">
            Nenhuma denúncia aberta no momento.
          </p>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div key={rep._id} className="bg-white rounded-card p-4 border shadow-card space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-red-600 uppercase">{rep.motivo}</span>
                  <span className="text-gray-500">Status post: {rep.postId?.status ?? '-'}</span>
                </div>
                <p className="font-semibold text-ink">{rep.postId?.titulo}</p>
                {rep.detalhe && <p className="text-sm text-gray-600">{rep.detalhe}</p>}
                <div className="flex gap-2 pt-1">
                  {rep.postId && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => moderatePost(rep.postId!._id, 'remover')}
                        className="min-h-[38px] px-3 rounded-btn bg-red-600 text-white text-xs font-semibold"
                      >
                        Remover anúncio
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => moderatePost(rep.postId!._id, 'restaurar')}
                        className="min-h-[38px] px-3 rounded-btn bg-brand-green text-white text-xs font-semibold"
                      >
                        Restaurar anúncio
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-bold text-ink">Avaliações recentes ({reviews.length})</h3>
        {reviews.length === 0 ? (
          <p className="text-sm text-gray-500 bg-white p-4 rounded-card border">
            Nenhuma avaliação registrada ainda.
          </p>
        ) : (
          <div className="space-y-2">
            {reviews.map((rev) => (
              <div key={rev._id} className="bg-white rounded-card p-4 border flex items-center justify-between gap-3">
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-ink">
                    {rev.autorId?.nome ?? 'Vizinho'} → {rev.alvoId?.nome ?? 'Negócio'} (★ {rev.nota})
                  </p>
                  {rev.comentario && <p className="text-xs text-gray-600">{rev.comentario}</p>}
                  <p className="text-[11px] text-gray-400">{formatBelemDate(rev.createdAt)}</p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteReview(rev._id)}
                  className="min-h-[38px] px-3 rounded-btn border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
