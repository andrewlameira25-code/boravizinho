'use client';

import { useState } from 'react';
import { Bell, ShieldAlert } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Alert } from '@/components/ui/Alert';
import { FieldLabel, InputField, TextareaField } from '@/components/ui/FormControls';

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
  const [pushSubscribers, setPushSubscribers] = useState(0);
  const [pushFeedback, setPushFeedback] = useState<string | null>(null);
  const [pushTitle, setPushTitle] = useState('');
  const [pushBody, setPushBody] = useState('');
  const [pushUrl, setPushUrl] = useState('/');
  const [loading, setLoading] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadData(adminToken: string) {
    setLoading(true);
    setError(null);
    try {
      const [repData, metData] = await Promise.all([
        apiFetch<{ items: ReportItem[] }>('/admin/reports', { adminToken }),
        apiFetch<{ items: MetricRow[]; pushSubscribers?: number }>('/admin/metrics', { adminToken }),
      ]);
      setReports(repData.items);
      setMetrics(metData.items);
      setPushSubscribers(metData.pushSubscribers ?? 0);
      setAuthenticated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Token inválido.');
    } finally {
      setLoading(false);
    }
  }

  async function moderatePost(postId: string, action: 'remover' | 'restaurar') {
    const key = `post:${postId}:${action}`;
    if (busyKey) return;
    setBusyKey(key);
    setError(null);
    try {
      await apiFetch(`/admin/posts/${postId}`, {
        method: 'PATCH',
        adminToken: token,
        body: JSON.stringify({ action }),
      });
      await loadData(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao moderar anúncio.');
    } finally {
      setBusyKey(null);
    }
  }

  async function moderateUser(userId: string, status: 'ativo' | 'suspenso') {
    const key = `user:${userId}`;
    if (busyKey) return;
    setBusyKey(key);
    setError(null);
    try {
      await apiFetch(`/admin/users/${userId}`, {
        method: 'PATCH',
        adminToken: token,
        body: JSON.stringify({ status }),
      });
      await loadData(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar usuário.');
    } finally {
      setBusyKey(null);
    }
  }

  async function triggerWindow(windowName?: 'manha' | 'almoco' | 'noite') {
    if (busyKey) return;
    setBusyKey('push:window');
    setPushFeedback(null);
    setError(null);
    try {
      const res = await apiFetch<{ windowKey: string; sent: number; skipped: number; removed: number }>(
        '/admin/push/run-window',
        {
          method: 'POST',
          adminToken: token,
          body: JSON.stringify(windowName ? { window: windowName } : {}),
        },
      );
      setPushFeedback(
        `Janela ${res.windowKey}: ${res.sent} enviados, ${res.skipped} pulados, ${res.removed} expirados removidos.`,
      );
      await loadData(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao disparar janela.');
    } finally {
      setBusyKey(null);
    }
  }

  async function sendBroadcast(e: React.FormEvent) {
    e.preventDefault();
    if (busyKey) return;
    setBusyKey('push:broadcast');
    setPushFeedback(null);
    setError(null);
    try {
      const res = await apiFetch<{ sent: number; removed: number }>('/admin/push/broadcast', {
        method: 'POST',
        adminToken: token,
        body: JSON.stringify({ title: pushTitle, body: pushBody, url: pushUrl || '/' }),
      });
      setPushFeedback(`Comunicado enviado para ${res.sent} dispositivos (${res.removed} removidos).`);
      setPushTitle('');
      setPushBody('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar comunicado.');
    } finally {
      setBusyKey(null);
    }
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!loading) loadData(token);
          }}
          className="bg-white rounded-card shadow-card p-6 space-y-4 border border-gray-100"
        >
          <div className="flex items-center gap-2 text-brand-green font-bold text-lg">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            Moderação Bora Vizinho
          </div>
          <div>
            <FieldLabel htmlFor="admin-token">Token de administrador</FieldLabel>
            <InputField
              id="admin-token"
              type="password"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>
          {error && <Alert variant="error">{error}</Alert>}
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] rounded-btn bg-brand-green text-white font-bold text-sm disabled:opacity-60"
          >
            {loading ? 'Validando...' : 'Entrar na moderação'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
      <h1 className="text-2xl font-bold text-ink">Painel de Moderação</h1>

      {error && <Alert variant="error">{error}</Alert>}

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
                <p className="font-semibold text-ink break-words">{rep.postId?.titulo}</p>
                {rep.detalhe && <p className="text-sm text-gray-600 break-words">{rep.detalhe}</p>}
                <p className="text-xs text-gray-500">
                  Vendedor: {rep.postId?.userId?.nome} ({rep.postId?.userId?.whatsapp})
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {rep.postId && (
                    <>
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() => moderatePost(rep.postId!._id, 'remover')}
                        className="min-h-[44px] px-3 rounded-btn bg-red-600 text-white text-xs font-semibold disabled:opacity-50"
                      >
                        Remover anúncio
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() => moderatePost(rep.postId!._id, 'restaurar')}
                        className="min-h-[44px] px-3 rounded-btn bg-brand-green text-white text-xs font-semibold disabled:opacity-50"
                      >
                        Restaurar anúncio
                      </button>
                    </>
                  )}
                  {rep.postId?.userId && (
                    <button
                      type="button"
                      disabled={Boolean(busyKey)}
                      onClick={() =>
                        moderateUser(
                          rep.postId!.userId!._id,
                          rep.postId!.userId!.status === 'suspenso' ? 'ativo' : 'suspenso',
                        )
                      }
                      className="min-h-[44px] px-3 rounded-btn border border-gray-300 text-xs font-semibold disabled:opacity-50"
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

      <section className="bg-white rounded-card p-5 border shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink inline-flex items-center gap-2">
            <Bell className="w-5 h-5 text-brand-orange" aria-hidden="true" />
            Notificações Push ({pushSubscribers} inscritos)
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() => triggerWindow('manha')}
              className="min-h-[38px] px-3 rounded-btn border border-gray-300 text-xs font-semibold disabled:opacity-50"
            >
              Sortear Manhã (09h)
            </button>
            <button
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() => triggerWindow('almoco')}
              className="min-h-[38px] px-3 rounded-btn border border-gray-300 text-xs font-semibold disabled:opacity-50"
            >
              Sortear Almoço (12h)
            </button>
            <button
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() => triggerWindow('noite')}
              className="min-h-[38px] px-3 rounded-btn border border-gray-300 text-xs font-semibold disabled:opacity-50"
            >
              Sortear Noite (18h30)
            </button>
          </div>
        </div>

        {pushFeedback && <Alert variant="success">{pushFeedback}</Alert>}

        <form onSubmit={sendBroadcast} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t">
          <div>
            <FieldLabel htmlFor="push-title">Título do aviso</FieldLabel>
            <InputField
              id="push-title"
              required
              maxLength={60}
              value={pushTitle}
              onChange={(e) => setPushTitle(e.target.value)}
              placeholder="Ex.: Novidade no Sideral!"
            />
          </div>
          <div>
            <FieldLabel htmlFor="push-url">Link de destino</FieldLabel>
            <InputField
              id="push-url"
              maxLength={200}
              value={pushUrl}
              onChange={(e) => setPushUrl(e.target.value)}
              placeholder="/"
            />
          </div>
          <div className="sm:col-span-3">
            <FieldLabel htmlFor="push-body">Mensagem</FieldLabel>
            <TextareaField
              id="push-body"
              rows={2}
              required
              maxLength={160}
              value={pushBody}
              onChange={(e) => setPushBody(e.target.value)}
              placeholder="Texto curto que aparece na notificação do celular..."
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={Boolean(busyKey)}
              className="min-h-[44px] px-5 rounded-btn bg-brand-orange text-white text-sm font-bold disabled:opacity-50"
            >
              Enviar comunicado para todos
            </button>
          </div>
        </form>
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
