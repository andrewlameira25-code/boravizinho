'use client';

import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface ReportItem {
  _id: string;
  motivo: string;
  detalhe?: string;
  createdAt: string;
  postId?: {
    _id: string;
    titulo: string;
    status: string;
    userId?: {
      _id: string;
      nome: string;
      whatsapp: string;
      status: string;
    };
  };
}

interface MetricRow {
  dia: string;
  postsCriados: number;
  cadastros: number;
  views: number;
  clicks: number;
}

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [metrics, setMetrics] = useState<MetricRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function loadData(adminToken: string) {
    setError(null);
    try {
      const [repData, metData] = await Promise.all([
        apiFetch<{ items: ReportItem[] }>('/admin/reports', { adminToken }),
        apiFetch<{ items: MetricRow[] }>('/admin/metrics', { adminToken }),
      ]);
      setReports(repData.items);
      setMetrics(metData.items);
      setAuthenticated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Token inválido.');
    }
  }

  async function moderatePost(postId: string, action: 'remover' | 'restaurar') {
    await apiFetch(`/admin/posts/${postId}`, {
      method: 'PATCH',
      adminToken: token,
      body: JSON.stringify({ action }),
    });
    await loadData(token);
  }

  async function moderateUser(userId: string, status: 'ativo' | 'suspenso') {
    await apiFetch(`/admin/users/${userId}`, {
      method: 'PATCH',
      adminToken: token,
      body: JSON.stringify({ status }),
    });
    await loadData(token);
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData(token);
          }}
          className="bg-white rounded-card shadow-card p-6 space-y-4 border border-gray-100"
        >
          <div className="flex items-center gap-2 text-brand-green font-bold text-lg">
            <ShieldAlert className="w-5 h-5" />
            Moderação Bora Vizinho
          </div>
          <div>
            <label htmlFor="admin-token" className="block text-sm font-semibold text-ink mb-1">
              Token de administrador
            </label>
            <input
              id="admin-token"
              type="password"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-btn bg-brand-green text-white font-bold text-sm"
          >
            Entrar na moderação
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
      <h1 className="text-2xl font-bold text-ink">Painel de Moderação</h1>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-ink">Denúncias abertas ({reports.length})</h2>
        {reports.length === 0 ? (
          <p className="text-sm text-gray-500 bg-white p-4 rounded-card border">
            Nenhuma denúncia aberta no momento.
          </p>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div key={rep._id} className="bg-white rounded-card p-4 border shadow-card space-y-2">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-bold text-red-600 uppercase">{rep.motivo}</span>
                  <span className="text-xs text-gray-500">
                    Status post: {rep.postId?.status ?? '-'}
                  </span>
                </div>
                <p className="font-semibold text-ink">{rep.postId?.titulo}</p>
                {rep.detalhe && <p className="text-sm text-gray-600">{rep.detalhe}</p>}
                <p className="text-xs text-gray-500">
                  Vendedor: {rep.postId?.userId?.nome} ({rep.postId?.userId?.whatsapp})
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {rep.postId && (
                    <>
                      <button
                        type="button"
                        onClick={() => moderatePost(rep.postId!._id, 'remover')}
                        className="min-h-[44px] px-3 rounded-btn bg-red-600 text-white text-xs font-semibold"
                      >
                        Remover anúncio
                      </button>
                      <button
                        type="button"
                        onClick={() => moderatePost(rep.postId!._id, 'restaurar')}
                        className="min-h-[44px] px-3 rounded-btn bg-brand-green text-white text-xs font-semibold"
                      >
                        Restaurar anúncio
                      </button>
                    </>
                  )}
                  {rep.postId?.userId && (
                    <button
                      type="button"
                      onClick={() =>
                        moderateUser(
                          rep.postId!.userId!._id,
                          rep.postId!.userId!.status === 'suspenso' ? 'ativo' : 'suspenso',
                        )
                      }
                      className="min-h-[44px] px-3 rounded-btn border border-gray-300 text-xs font-semibold"
                    >
                      {rep.postId.userId.status === 'suspenso'
                        ? 'Reativar usuário'
                        : 'Suspender usuário'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-ink">Métricas diárias (últimos 30 dias)</h2>
        <div className="bg-white rounded-card border overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface text-xs uppercase text-gray-500">
              <tr>
                <th className="p-3">Dia</th>
                <th className="p-3">Cadastros</th>
                <th className="p-3">Posts</th>
                <th className="p-3">Views</th>
                <th className="p-3">Cliques WA</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((m) => (
                <tr key={m.dia} className="border-t">
                  <td className="p-3 font-medium">{m.dia}</td>
                  <td className="p-3">{m.cadastros}</td>
                  <td className="p-3">{m.postsCriados}</td>
                  <td className="p-3">{m.views}</td>
                  <td className="p-3 font-semibold text-brand-orange">{m.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
